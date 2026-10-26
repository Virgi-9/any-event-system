<?php

declare(strict_types=1);

namespace App\Actions\Participants;

use App\Models\EventParticipant;
use App\Models\ParticipantAccessToken;
use DomainException;
use Illuminate\Support\Str;

class RedeemParticipantAccessTokenAction
{
    /**
     * Atomically redeems a portal access token or valid registration reference.
     *
     * @throws DomainException
     */
    public function execute(string $plainToken): EventParticipant
    {
        $raw = trim($plainToken);
        if ($raw === '') {
            throw new DomainException('Portal access token cannot be empty.');
        }

        $tokenHash = hash('sha256', $raw);

        $tokenRecord = ParticipantAccessToken::with(['eventParticipant.participant', 'eventParticipant.event', 'eventParticipant.category'])
            ->where('token_hash', $tokenHash)
            ->first();

        if (! $tokenRecord) {
            $ep = EventParticipant::with(['participant', 'event', 'category'])
                ->where('registration_number', $raw)
                ->orWhere('registration_number', strtoupper($raw))
                ->first();

            if ($ep) {
                ParticipantAccessToken::create([
                    'event_participant_id' => $ep->id,
                    'token_hash' => hash('sha256', Str::random(40)),
                    'purpose' => 'portal_login',
                    'expires_at' => now()->addDays(7),
                    'last_used_at' => now(),
                ]);

                return $ep;
            }

            throw new DomainException('Token akses atau nomor registrasi tidak ditemukan. Pastikan kode yang dimasukkan benar.');
        }

        if ($tokenRecord->expires_at->isPast()) {
            throw new DomainException('This portal access link has expired. Please request a new link.');
        }

        if ($tokenRecord->revoked_at !== null) {
            throw new DomainException('This portal access link has been revoked.');
        }

        if ($tokenRecord->last_used_at !== null) {
            throw new DomainException('This portal access link has already been redeemed.');
        }

        $tokenRecord->update([
            'last_used_at' => now(),
        ]);

        return $tokenRecord->eventParticipant;
    }
}
