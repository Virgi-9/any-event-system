<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\EventParticipant;
use App\Models\ParticipantAccessToken;
use App\Models\Pass;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ParticipantPortalController extends Controller
{
    public function index(Request $request): Response
    {
        $rawToken = (string) $request->query('token', '');
        $token = trim($rawToken);

        $participant = null;
        if ($token !== '') {
            $ep = null;

            // 1. Search by pass_code or token_hash
            $pass = Pass::with(['eventParticipant.participant', 'eventParticipant.event.client', 'eventParticipant.category'])
                ->where('pass_code', $token)
                ->orWhere('token_hash', $token)
                ->orWhere('pass_code', strtoupper($token))
                ->first();

            if ($pass && $pass->eventParticipant) {
                $ep = $pass->eventParticipant;
            }

            // 2. Search by registration_number (e.g. EP-L0TABKRG)
            if (! $ep) {
                $ep = EventParticipant::with(['participant', 'event.client', 'category', 'pass'])
                    ->where('registration_number', $token)
                    ->orWhere('registration_number', strtoupper($token))
                    ->first();
            }

            // 3. Search by participant access token hash
            if (! $ep) {
                $accessToken = ParticipantAccessToken::with(['eventParticipant.participant', 'eventParticipant.event.client', 'eventParticipant.category', 'eventParticipant.pass'])
                    ->where('token_hash', $token)
                    ->first();

                if ($accessToken && $accessToken->eventParticipant) {
                    $ep = $accessToken->eventParticipant;
                }
            }

            // 4. Fallback search by participant email
            if (! $ep && filter_var($token, FILTER_VALIDATE_EMAIL)) {
                $ep = EventParticipant::with(['participant', 'event.client', 'category', 'pass'])
                    ->whereHas('participant', fn ($q) => $q->where('email', $token))
                    ->latest()
                    ->first();
            }

            if ($ep) {
                $participant = [
                    'name' => $ep->participant?->name ?? 'Guest Participant',
                    'email' => $ep->participant?->email,
                    'phone' => $ep->participant?->phone,
                    'organization' => $ep->participant?->organization,
                    'category' => $ep->category?->name ?? 'Peserta',
                    'event' => $ep->event?->name ?? 'Event Operasional',
                    'client' => $ep->event?->client?->name ?? 'Perusahaan Penyelenggara',
                    'passCode' => $ep->pass?->pass_code ?? $ep->registration_number,
                    'reference' => $ep->registration_number,
                    'isRevoked' => (bool) ($ep->pass?->is_revoked ?? false),
                ];
            }
        }

        return Inertia::render('Portal/Index', [
            'guest' => $participant,
            'queriedToken' => $rawToken,
        ]);
    }
}
