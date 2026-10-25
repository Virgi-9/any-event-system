<?php

declare(strict_types=1);

namespace App\Actions\Participants;

use App\Models\EventParticipant;
use App\Models\ParticipantAccessToken;
use DomainException;

class RedeemParticipantAccessTokenAction
{
    /**
     * Atomically redeems a portal access token and returns the corresponding event participant.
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
            throw new DomainException('Invalid or unknown portal access token.');
        }

        if ($tokenRecord->expires_at->isPast()) {
            throw new DomainException('This portal access link has expired. Please request a new link.');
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
