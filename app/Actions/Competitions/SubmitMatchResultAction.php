<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\ResultSubmissionStatus;
use App\Models\CompetitionMatch;
use App\Models\ResultSubmission;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SubmitMatchResultAction
{
    public function execute(
        CompetitionMatch $match,
        ResultSubmission $submission,
        int $expectedVersion,
        ?int $userId = null,
        ?int $participantId = null,
    ): ResultSubmission {
        if (($userId === null) === ($participantId === null)) {
            throw ValidationException::withMessages(['actor' => 'Specify exactly one submitting user or participant.']);
        }

        return DB::transaction(function () use ($match, $submission, $expectedVersion, $userId, $participantId): ResultSubmission {
            $lockedMatch = CompetitionMatch::query()->whereKey($match->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedMatch->version !== $expectedVersion) {
                throw ValidationException::withMessages(['match' => 'The match changed. Reload it before submitting the result.']);
            }

            $lockedSubmission = ResultSubmission::query()
                ->whereKey($submission->getKey())
                ->where('match_id', $lockedMatch->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedSubmission->status !== ResultSubmissionStatus::Draft || ! $lockedSubmission->lines()->exists()) {
                throw ValidationException::withMessages(['submission' => 'Only a non-empty draft can be submitted.']);
            }

            if ($lockedSubmission->submitted_by_user_id !== $userId
                || $lockedSubmission->submitted_by_participant_id !== $participantId) {
                throw ValidationException::withMessages(['actor' => 'Only the draft creator may submit it.']);
            }

            $competition = $lockedMatch->stage()->with('competition')->firstOrFail()->competition;

            if ($userId !== null && ! $competition->officials()->where('user_id', $userId)->exists()) {
                throw ValidationException::withMessages(['actor' => 'The user is no longer an official for this competition.']);
            }

            if ($participantId !== null && (! $competition->captain_submission_enabled
                || ! DB::table('entry_members')
                    ->join('match_slots', 'match_slots.entry_id', '=', 'entry_members.entry_id')
                    ->where('match_slots.match_id', $lockedMatch->getKey())
                    ->where('entry_members.event_participant_id', $participantId)
                    ->where('entry_members.role', 'captain')
                    ->exists())) {
                throw ValidationException::withMessages(['actor' => 'The participant is no longer eligible to submit this result.']);
            }

            $lockedSubmission->update(['status' => ResultSubmissionStatus::Submitted]);
            $lockedMatch->update(['version' => $lockedMatch->version + 1]);

            return $lockedSubmission->load('lines');
        });
    }
}
