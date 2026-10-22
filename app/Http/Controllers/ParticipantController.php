<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Participants\GenerateParticipantPassAction;
use App\Enums\ApprovalStatus;
use App\Enums\AttendanceStatus;
use App\Enums\RegistrationStatus;
use App\Enums\RsvpStatus;
use App\Models\Client;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Participant;
use App\Models\ParticipantCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:30',
            'organization' => 'nullable|string|max:255',
            'category_id' => 'nullable|exists:participant_categories,id',
        ]);

        $event = Event::findOrFail($validated['event_id']);
        $clientId = $event->client_id ?? Client::first()->id;

        $participant = Participant::firstOrCreate(
            ['client_id' => $clientId, 'email' => $validated['email']],
            ['name' => $validated['name'], 'phone' => $validated['phone'], 'organization' => $validated['organization']]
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
}
