<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\MatchStatus;
use App\Enums\ResultSubmissionStatus;
use App\Enums\RosterMemberRole;
use App\Models\CompetitionMatch;
use App\Models\ResultSubmission;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SaveMatchResultDraftAction
{
    public function __construct(private readonly CalculateMatchResultLinesAction $calculateLines) {}

    /**
     * @param  list<array{game_id: int, entry_id: int, metrics: array<string, int|float|string>}>  $lines
     */
    public function execute(
        CompetitionMatch $match,
        int $expectedVersion,
        array $lines,
        ?int $userId = null,
        ?int $participantId = null,
    ): ResultSubmission {
        if (($userId === null) === ($participantId === null)) {
            throw ValidationException::withMessages(['actor' => 'Specify exactly one submitting user or participant.']);
        }

        return DB::transaction(function () use ($match, $expectedVersion, $lines, $userId, $participantId): ResultSubmission {
            $lockedMatch = CompetitionMatch::query()->whereKey($match->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedMatch->version !== $expectedVersion) {
                throw ValidationException::withMessages(['match' => 'The match changed. Reload it before editing the result.']);
            }

            if (! in_array($lockedMatch->status, [MatchStatus::Ready, MatchStatus::InProgress, MatchStatus::Completed], true)) {
                throw ValidationException::withMessages(['match' => 'Results cannot be entered for this match status.']);
            }

            $lockedMatch->load(['slots', 'games', 'stage.competition']);
            $this->validateActor($lockedMatch, $userId, $participantId);
            $calculatedLines = $this->calculateLines->execute($lockedMatch, $lines);
            $draft = $lockedMatch->resultSubmissions()
                ->where('status', ResultSubmissionStatus::Draft->value)
                ->lockForUpdate()
                ->latest('revision')
                ->first();

            if ($draft !== null && ($draft->submitted_by_user_id !== $userId || $draft->submitted_by_participant_id !== $participantId)) {
                throw ValidationException::withMessages(['submission' => 'Only the draft creator may replace its lines.']);
            }

            $submission = $draft ?? $lockedMatch->resultSubmissions()->create([
                'revision' => ((int) $lockedMatch->resultSubmissions()->max('revision')) + 1,
                'submitted_by_user_id' => $userId,
                'submitted_by_participant_id' => $participantId,
                'status' => ResultSubmissionStatus::Draft,
                'configuration_version' => $lockedMatch->stage->competition->configuration_version,
            ]);

            $submission->lines()->delete();
            $submission->lines()->createMany($calculatedLines);
            $lockedMatch->update(['version' => $lockedMatch->version + 1]);

            return $submission->load('lines');
        });
    }

    private function validateActor(CompetitionMatch $match, ?int $userId, ?int $participantId): void
    {
        $entryIds = $match->slots->pluck('entry_id')->filter()->all();

        if ($userId !== null) {
            if (! $match->stage->competition->officials()->where('user_id', $userId)->exists()) {
                throw ValidationException::withMessages(['actor' => 'The user is not assigned to this competition.']);
            }

            return;
        }

        if (! $match->stage->competition->captain_submission_enabled
            || ! $match->stage->competition->entries()->whereIn('id', $entryIds)->exists()
            || ! DB::table('entry_members')
                ->whereIn('entry_id', $entryIds)
                ->where('event_participant_id', $participantId)
                ->where('role', RosterMemberRole::Captain->value)
                ->exists()) {
            throw ValidationException::withMessages(['actor' => 'The participant cannot submit a result for this match.']);
        }

    }
}
