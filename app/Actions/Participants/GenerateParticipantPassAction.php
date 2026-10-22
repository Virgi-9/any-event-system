<?php

declare(strict_types=1);

namespace App\Actions\Participants;

use App\Models\EventParticipant;
use App\Models\Pass;
use Illuminate\Support\Str;

class GenerateParticipantPassAction
{
    /**
     * Creates or retrieves a secure pass for the event participant.
     */
    public function execute(EventParticipant $eventParticipant): Pass
    {
        if ($eventParticipant->pass) {
            return $eventParticipant->pass;
        }

        $passCode = 'PASS-'.strtoupper(Str::random(10));
        $rawSecret = Str::random(32);
        $tokenHash = hash('sha256', $eventParticipant->id.':'.$rawSecret);

        return Pass::create([
            'event_participant_id' => $eventParticipant->id,
            'pass_code' => $passCode,
            'token_hash' => $tokenHash,
            'is_revoked' => false,
            'valid_from' => $eventParticipant->event?->start_date ?? now(),
            'valid_until' => $eventParticipant->event?->end_date ?? now()->addMonth(),
        ]);
    }
}
