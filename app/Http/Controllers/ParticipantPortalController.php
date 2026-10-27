<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Participants\RedeemParticipantAccessTokenAction;
use App\Enums\RsvpStatus;
use App\Models\ActivityEnrollment;
use App\Models\EventParticipant;
use App\Models\ParticipantSession;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ParticipantPortalController extends Controller
{
    /**
     * Redeem a single-use portal magic link and establish a secure participant session.
     */
    public function redeem(Request $request, RedeemParticipantAccessTokenAction $action): RedirectResponse
    {
        $token = (string) $request->query('token', '');

        try {
            $eventParticipant = $action->execute($token);

            $sessionHash = hash('sha256', Str::random(40));
            ParticipantSession::create([
                'event_participant_id' => $eventParticipant->id,
                'session_hash' => $sessionHash,
                'expires_at' => now()->addDays(7),
            ]);

            $request->session()->put('portal_participant_id', $eventParticipant->id);
            $request->session()->put('portal_session_hash', $sessionHash);
            $request->session()->regenerate();

            return redirect()->route('portal.index')->with('success', 'Sesi portal peserta berhasil diautentikasi.');
        } catch (DomainException $e) {
            return redirect()->route('portal.index')->with('error', $e->getMessage());
        }
    }

    /**
     * View the authenticated participant portal (strictly session-based).
     */
    public function index(Request $request): Response
    {
        $participantId = $request->session()->get('portal_participant_id');
        $sessionHash = $request->session()->get('portal_session_hash');
        $guest = null;
        $enrolledActivities = [];
        $roomAssignment = null;

        if ($sessionHash) {
            $participantSession = ParticipantSession::where('session_hash', $sessionHash)->first();
            if (! $participantSession || ! $participantSession->isValid()) {
                $participantId = null;
                $request->session()->forget(['portal_participant_id', 'portal_session_hash']);
            }
        }

        if ($participantId) {
            $ep = EventParticipant::with([
                'participant',
                'event.client',
                'category',
                'pass',
            ])->find($participantId);

            if ($ep && ! ($ep->pass?->is_revoked ?? false)) {
                $guest = [
                    'id' => (string) $ep->id,
                    'name' => $ep->participant?->name ?? 'Guest Participant',
                    'email' => $ep->participant?->email,
                    'phone' => $ep->participant?->phone,
                    'organization' => $ep->participant?->organization ?? '-',
                    'category' => $ep->category?->name ?? 'Peserta',
                    'event' => $ep->event?->name ?? 'Event Operasional',
                    'client' => $ep->event?->client?->name ?? 'Perusahaan Penyelenggara',
                    'passCode' => $ep->pass?->pass_code ?? $ep->registration_number,
                    'reference' => $ep->registration_number,
                    'rsvpStatus' => $ep->rsvp_status->value ?? 'pending',
                    'attendanceStatus' => $ep->attendance_status->value ?? 'not_checked_in',
                    'isRevoked' => false,
                ];

                $enrolledActivities = ActivityEnrollment::with('activity')
                    ->where('event_participant_id', $ep->id)
                    ->get()
                    ->map(fn ($e) => [
                        'id' => (string) ($e->activity?->id ?? $e->id),
                        'title' => $e->activity?->title ?? 'Sesi Kegiatan',
                        'timeRange' => ($e->activity?->starts_at && $e->activity?->ends_at)
                            ? $e->activity->starts_at->format('H:i').' - '.$e->activity->ends_at->format('H:i').' WIB'
                            : 'Jadwal Menyusul',
                        'venue' => $e->activity?->venue ?? 'Main Stage',
                        'kind' => $e->activity?->kind ?? 'physical',
                        'status' => $e->status ?? 'assigned',
                    ])
                    ->values()
                    ->all();

                $room = $ep->roomAssignments()->with('room')->first();
                if ($room) {
                    $roomAssignment = [
                        'roomNumber' => $room->room?->room_number ?? 'TBA',
                        'propertyName' => $room->room?->hotel_name ?? 'Hotel Rekanan',
                        'checkinDate' => $room->check_in_date?->format('d M Y') ?? '-',
                        'checkoutDate' => $room->check_out_date?->format('d M Y') ?? '-',
                    ];
                }
            } else {
                $request->session()->forget('portal_participant_id');
            }
        }

        return Inertia::render('Portal/Index', [
            'guest' => $guest,
            'isAuthenticated' => $guest !== null,
            'enrolledActivities' => $enrolledActivities,
            'roomAssignment' => $roomAssignment,
        ]);
    }

    /**
     * Submit RSVP via POST action after confirmation.
     */
    public function rsvp(Request $request): RedirectResponse
    {
        $participantId = $request->session()->get('portal_participant_id');
        if (! $participantId) {
            return redirect()->route('portal.index')->with('error', 'Sesi portal tidak valid atau telah berakhir.');
        }

        $validated = $request->validate([
            'rsvp_status' => 'required|string|in:accepted,attending,declined,pending',
        ]);

        $ep = EventParticipant::findOrFail($participantId);
        $newStatus = match ($validated['rsvp_status']) {
            'accepted', 'attending' => RsvpStatus::Attending,
            'declined' => RsvpStatus::Declined,
            default => RsvpStatus::Pending,
        };

        $ep->update([
            'rsvp_status' => $newStatus,
        ]);

        if ($newStatus === RsvpStatus::Declined && $ep->roomAssignments()->exists()) {
            $ep->roomAssignments()->update([
                'notes' => 'FLAGGED_REVIEW: Participant declined RSVP; assignment preserved pending staff review.',
            ]);
        }

        $message = $newStatus === RsvpStatus::Attending
            ? 'Terima kasih, konfirmasi kehadiran Anda telah tercatat.'
            : 'Konfirmasi tidak dapat hadir telah dicatat untuk ditinjau panitia.';

        return back()->with('success', $message);
    }

    /**
     * Terminate the participant portal session.
     */
    public function logout(Request $request): RedirectResponse
    {
        $sessionHash = $request->session()->get('portal_session_hash');
        if ($sessionHash) {
            ParticipantSession::where('session_hash', $sessionHash)->update([
                'revoked_at' => now(),
            ]);
        }

        $request->session()->forget(['portal_participant_id', 'portal_session_hash']);
        $request->session()->regenerate();

        return redirect()->route('portal.index')->with('success', 'Anda telah keluar dari portal peserta.');
    }
}
