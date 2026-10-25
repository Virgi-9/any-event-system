<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Participants\RedeemParticipantAccessTokenAction;
use App\Enums\RsvpStatus;
use App\Models\EventParticipant;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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

            $request->session()->put('portal_participant_id', $eventParticipant->id);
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
        $guest = null;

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
            } else {
                $request->session()->forget('portal_participant_id');
            }
        }

        return Inertia::render('Portal/Index', [
            'guest' => $guest,
            'isAuthenticated' => $guest !== null,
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
            'rsvp_status' => 'required|string|in:accepted,declined,pending',
        ]);

        $ep = EventParticipant::findOrFail($participantId);
        $newStatus = match ($validated['rsvp_status']) {
            'accepted' => RsvpStatus::Accepted,
            'declined' => RsvpStatus::Declined,
            default => RsvpStatus::Pending,
        };

        $ep->update([
            'rsvp_status' => $newStatus,
        ]);

        $message = $newStatus === RsvpStatus::Accepted
            ? 'Terima kasih, konfirmasi kehadiran Anda telah tercatat.'
            : 'Konfirmasi tidak dapat hadir telah dicatat untuk ditinjau panitia.';

        return back()->with('success', $message);
    }

    /**
     * Terminate the participant portal session.
     */
    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget('portal_participant_id');
        $request->session()->regenerate();

        return redirect()->route('portal.index')->with('success', 'Anda telah keluar dari portal peserta.');
    }
}
