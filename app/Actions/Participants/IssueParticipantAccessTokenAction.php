<?php

declare(strict_types=1);

namespace App\Actions\Participants;

use App\Models\EventParticipant;
use App\Models\ParticipantAccessToken;
use Illuminate\Support\Str;

class IssueParticipantAccessTokenAction
{
    /**
     * Issues an expiring, single-use, high-entropy portal login token.
     *
     * @return array{token: string, url: string}
     */
    public function execute(EventParticipant $eventParticipant, int $validDays = 7, string $purpose = 'portal_login'): array
    {
        $plainToken = Str::random(40);
        $tokenHash = hash('sha256', $plainToken);

        ParticipantAccessToken::create([
            'event_participant_id' => $eventParticipant->id,
            'token_hash' => $tokenHash,
            'purpose' => $purpose,
            'expires_at' => now()->addDays($validDays),
            'last_used_at' => null,
        ]);

        return [
            'token' => $plainToken,
            'url' => url("/portal/redeem?token={$plainToken}"),
        ];
    }
}
