<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Participants\GenerateParticipantPassAction;
use App\Actions\Participants\IssueParticipantAccessTokenAction;
use App\Authorization\EventAuthorization;
use App\Enums\ApprovalStatus;
use App\Enums\AttendanceStatus;
use App\Enums\RegistrationStatus;
use App\Enums\RsvpStatus;
use App\Models\Activity;
use App\Models\ActivityEnrollment;
use App\Models\Client;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Participant;
use App\Models\ParticipantCategory;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ParticipantController extends Controller
{
    public function index(Request $request): Response
    {
        $event = Event::where('status', 'live')->latest()->first()
            ?? Event::latest()->first();

        $query = EventParticipant::with(['participant', 'category', 'pass'])
            ->when($event, fn ($q) => $q->where('event_id', $event->id));

        if ($search = $request->query('search')) {
            $query->whereHas('participant', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('organization', 'like', "%{$search}%");
            });
        }

        if ($regStatus = $request->query('registration_status')) {
            $query->where('registration_status', $regStatus);
        }

        $participants = $query->latest()->get()->map(fn (EventParticipant $ep) => [
            'id' => (string) $ep->id,
            'reference' => $ep->registration_number ?? "EP-{$ep->id}",
            'name' => $ep->participant?->name ?? 'Unknown',
            'email' => $ep->participant?->email,
            'phone' => $ep->participant?->phone,
            'organization' => $ep->participant?->organization,
            'category' => $ep->category?->name ?? 'Regular',
            'registrationStatus' => $ep->registration_status instanceof \BackedEnum ? $ep->registration_status->value : (string) ($ep->registration_status ?? 'confirmed'),
            'approvalStatus' => $ep->approval_status instanceof \BackedEnum ? $ep->approval_status->value : (string) ($ep->approval_status ?? 'approved'),
            'rsvpStatus' => $ep->rsvp_status instanceof \BackedEnum ? $ep->rsvp_status->value : (string) ($ep->rsvp_status ?? 'attending'),
            'checkedIn' => $ep->attendance_status === AttendanceStatus::CheckedIn,
            'checkedInAt' => $ep->checkins()->latest('scanned_at')->first()?->scanned_at?->format('H:i T'),
            'passStatus' => ($ep->pass && ! $ep->pass->is_revoked) ? 'active' : 'revoked',
        ]);

        return Inertia::render('Participants/Index', [
            'participants' => $participants,
            'event' => $event ? [
                'id' => (string) $event->id,
                'name' => $event->name,
                'slug' => $event->slug,
            ] : null,
            'categories' => $event ? ParticipantCategory::where('event_id', $event->id)->get(['id', 'name', 'code']) : [],
        ]);
    }

    public function store(Request $request, GenerateParticipantPassAction $passAction): RedirectResponse
    {
        $validated = $request->validate([
            'event_id' => 'required|exists:events,id',
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:30',
            'organization' => 'nullable|string|max:255',
            'category_id' => 'nullable|exists:participant_categories,id',
        ]);

        $event = Event::findOrFail($validated['event_id']);
        $clientId = $event->client_id ?? Client::first()->id;

        $hasProvidedEmail = ! empty($validated['email']);
        $email = $hasProvidedEmail
            ? $validated['email']
            : Str::slug($validated['name']).'+'.substr(hash('sha256', $validated['name'].':'.time()), 0, 8).'@'.Str::slug($event->slug).'.local';

        $participant = Participant::firstOrCreate(
            ['client_id' => $clientId, 'email' => $email],
            [
                'name' => $validated['name'],
                'phone' => $validated['phone'] ?? null,
                'organization' => $validated['organization'] ?? null,
                'metadata' => ['has_provided_email' => $hasProvidedEmail],
            ]
        );

        $eventParticipant = EventParticipant::firstOrCreate(
            ['event_id' => $event->id, 'participant_id' => $participant->id],
            [
                'category_id' => $validated['category_id'] ?? null,
                'registration_status' => RegistrationStatus::Confirmed,
                'approval_status' => ApprovalStatus::Approved,
                'rsvp_status' => RsvpStatus::Attending,
                'attendance_status' => AttendanceStatus::NotCheckedIn,
                'registration_number' => 'EP-'.strtoupper(Str::random(8)),
                'registered_at' => now(),
            ]
        );

        $passAction->execute($eventParticipant);

        return back()->with('success', 'Participant registered successfully.');
    }

    /**
     * FR-R03: Issue a high-entropy portal login token for a participant.
     */
    public function issuePortalToken(
        EventParticipant $eventParticipant,
        IssueParticipantAccessTokenAction $action
    ): JsonResponse {
        $result = $action->execute($eventParticipant);

        return response()->json([
            'success' => true,
            'message' => 'Tautan login portal peserta berhasil dibuat.',
            'url' => $result['url'],
            'token' => $result['token'],
        ]);
    }

    /**
     * FR-P07: Cancel participation and safely revoke associated passes.
     */
    public function cancel(EventParticipant $eventParticipant, Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, $eventParticipant->event, 'participants.manage');

        DB::transaction(function () use ($eventParticipant) {
            $eventParticipant->update([
                'attendance_status' => AttendanceStatus::Cancelled,
                'cancelled_at' => now(),
            ]);

            if ($eventParticipant->pass) {
                $eventParticipant->pass->update([
                    'is_revoked' => true,
                    'revoked_at' => now(),
                    'revoked_reason' => 'Participation cancelled by organizer',
                ]);
            }
        });

        return back()->with('success', 'Partisipasi peserta berhasil dibatalkan dan pass telah dinonaktifkan.');
    }

    /**
     * FR-P06: Bulk assign participants to a category or activity.
     */
    public function bulkAssign(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'participant_ids' => 'required|array|min:1',
            'participant_ids.*' => 'exists:event_participants,id',
            'action' => 'required|string|in:category,activity',
            'target_id' => 'required|integer',
        ]);

        $eventIds = EventParticipant::whereIn('id', $validated['participant_ids'])
            ->distinct()
            ->pluck('event_id');

        abort_if($eventIds->count() > 1, 422, 'Semua peserta dalam operasi ini harus berasal dari event yang sama.');
        abort_if($eventIds->isEmpty(), 404, 'Peserta tidak ditemukan.');

        $eventId = (int) $eventIds->first();
        $event = Event::findOrFail($eventId);

        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, $event, 'participants.manage');

        $targetId = (int) $validated['target_id'];
        if ($validated['action'] === 'category') {
            abort_unless(
                ParticipantCategory::where('event_id', $event->id)->where('id', $targetId)->exists(),
                422,
                'Kategori tidak ditemukan pada event ini.'
            );
        } else {
            abort_unless(
                Activity::where('event_id', $event->id)->where('id', $targetId)->exists(),
                422,
                'Aktivitas tidak ditemukan pada event ini.'
            );
        }

        DB::transaction(function () use ($validated, $targetId) {
            $ids = $validated['participant_ids'];

            if ($validated['action'] === 'category') {
                EventParticipant::whereIn('id', $ids)->update([
                    'category_id' => $targetId,
                ]);
            } else {
                foreach ($ids as $epId) {
                    ActivityEnrollment::firstOrCreate([
                        'activity_id' => $targetId,
                        'event_participant_id' => $epId,
                    ], [
                        'enrolled_at' => now(),
                        'status' => 'assigned',
                    ]);
                }
            }
        });

        return back()->with('success', 'Operasi massal peserta berhasil diproses.');
    }
}
