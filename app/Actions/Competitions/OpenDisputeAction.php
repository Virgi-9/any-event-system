<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\DisputeStatus;
use App\Models\CompetitionMatch;
use App\Models\Dispute;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OpenDisputeAction
{
    public function execute(
        CompetitionMatch $match,
        string $description,
        ?int $userId = null,
        ?int $participantId = null,
        ?int $submissionId = null,
    ): Dispute {
        if (($userId === null) === ($participantId === null)) {
            throw ValidationException::withMessages(['actor' => 'Specify exactly one official user or participant.']);
        }

        if (trim($description) === '') {
            throw ValidationException::withMessages(['description' => 'A dispute description is required.']);
        }

        return DB::transaction(function () use ($match, $userId, $participantId, $description, $submissionId): Dispute {
            $lockedMatch = CompetitionMatch::query()->whereKey($match->getKey())->lockForUpdate()->firstOrFail();
            $competition = $lockedMatch->stage()->with('competition')->firstOrFail()->competition;

            if ($userId !== null
                && ! $competition->officials()->where('user_id', $userId)->exists()
                && ! DB::table('staff_assignments')
                    ->where('event_id', $competition->event_id)
                    ->where('user_id', $userId)
                    ->where('active', true)
                    ->exists()) {
                throw ValidationException::withMessages(['actor' => 'Only an assigned official or event staff member may record this dispute.']);
            }

            if ($participantId !== null && (! $competition->captain_disputes_enabled
                || ! DB::table('entry_members')
                    ->join('match_slots', 'match_slots.entry_id', '=', 'entry_members.entry_id')
                    ->where('match_slots.match_id', $lockedMatch->getKey())
                    ->where('entry_members.event_participant_id', $participantId)
                    ->where('entry_members.role', 'captain')
                    ->exists())) {
                throw ValidationException::withMessages(['actor' => 'Only an eligible captain may raise this dispute.']);
            }

            if ($submissionId !== null && ! $lockedMatch->resultSubmissions()->whereKey($submissionId)->exists()) {
                throw ValidationException::withMessages(['submission' => 'The result submission does not belong to this match.']);
            }

            return Dispute::query()->create([
                'match_id' => $lockedMatch->getKey(),
                'submission_id' => $submissionId,
                'raised_by_user_id' => $userId,
                'raised_by_participant_id' => $participantId,
                'description' => trim($description),
                'status' => DisputeStatus::Open,
            ]);
        });
    }
}
