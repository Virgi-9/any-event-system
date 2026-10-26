<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Actions\Standings\CalculateStandingsAction;
use App\Enums\CompetitionStageFormat;
use App\Enums\MatchStatus;
use App\Enums\QualificationStatus;
use App\Enums\ResultSubmissionStatus;
use App\Models\CompetitionMatch;
use App\Models\CompetitionStage;
use App\Models\MatchResultConfirmation;
use App\Models\ResultSubmission;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ConfirmMatchResultAction
{
    public function __construct(
        private readonly AdvanceKnockoutWinnerAction $advanceWinner,
        private readonly CalculateStandingsAction $calculateStandings,
    ) {}

    public function execute(
        CompetitionMatch $match,
        ResultSubmission $submission,
        int $officialUserId,
        int $expectedVersion,
        ?string $reason = null,
    ): MatchResultConfirmation {
        return DB::transaction(function () use ($match, $submission, $officialUserId, $expectedVersion, $reason): MatchResultConfirmation {
            CompetitionStage::query()->whereKey($match->stage_id)->lockForUpdate()->firstOrFail();
            $lockedMatch = CompetitionMatch::query()
                ->whereKey($match->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedMatch->version !== $expectedVersion) {
                throw ValidationException::withMessages(['match' => 'The match changed. Reload it before confirming the result.']);
            }

            $lockedSubmission = ResultSubmission::query()
                ->whereKey($submission->getKey())
                ->where('match_id', $lockedMatch->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            $configurationVersion = $lockedMatch->stage()->with('competition')->firstOrFail()
                ->competition->configuration_version;

            $isSpecial = in_array($lockedSubmission->exception_type, ['walkover', 'withdrawal', 'disqualification'], true);
            if ($lockedSubmission->status !== ResultSubmissionStatus::Submitted
                || (! $isSpecial && ! $lockedSubmission->lines()->exists())) {
                throw ValidationException::withMessages(['submission' => 'Only a submitted result with lines or a valid special outcome can be confirmed.']);
            }

            if ($lockedSubmission->configuration_version !== $configurationVersion) {
                throw ValidationException::withMessages(['submission' => 'The competition rules changed after this result was drafted.']);
            }

            $activeConfirmation = $lockedMatch->resultConfirmations()->whereNull('superseded_at')->lockForUpdate()->first();

            if ($activeConfirmation !== null && trim((string) $reason) === '') {
                throw ValidationException::withMessages(['reason' => 'A reason is required to replace a confirmed result.']);
            }

            $stage = $lockedMatch->stage()->firstOrFail();
            $winnerId = $isSpecial
                ? $this->specialWinner($stage->format, $lockedMatch, $lockedSubmission)
                : $this->validateKnockoutWinner($stage->format, $lockedMatch, $lockedSubmission);

            if ($activeConfirmation !== null && DB::table('qualifications')
                ->where('from_stage_id', $stage->getKey())
                ->where('status', QualificationStatus::Confirmed->value)
                ->exists()) {
                throw ValidationException::withMessages([
                    'match' => 'A confirmed qualification depends on this stage; correction requires adjudication.',
                ]);
            }

            if ($activeConfirmation !== null && $stage->format === CompetitionStageFormat::SingleElimination) {
                $this->advanceWinner->assertCorrectionSafe($lockedMatch);
            }

            if (! $lockedMatch->stage()->with('competition.officials')->firstOrFail()
                ->competition->officials->contains('user_id', $officialUserId)) {
                throw ValidationException::withMessages(['official' => 'The user is not assigned as an official for this competition.']);
            }

            $now = CarbonImmutable::now('UTC');
            $lockedMatch->resultConfirmations()
                ->whereNull('superseded_at')
                ->lockForUpdate()
                ->update(['superseded_at' => $now]);

            $confirmation = $lockedMatch->resultConfirmations()->create([
                'submission_id' => $lockedSubmission->getKey(),
                'confirmed_by' => $officialUserId,
                'confirmed_at' => $now,
                'reason' => $reason,
            ]);
            $lockedSubmission->update([
                'status' => ResultSubmissionStatus::Accepted,
                'reviewed_by' => $officialUserId,
                'reviewed_at' => $now,
            ]);
            $lockedMatch->games()
                ->whereIn('id', $lockedSubmission->lines()->select('game_id'))
                ->update(['status' => MatchStatus::Completed]);
            $lockedMatch->update([
                'status' => MatchStatus::Completed,
                'version' => $lockedMatch->version + 1,
            ]);

            if ($winnerId !== null) {
                $this->advanceWinner->execute($lockedMatch, $winnerId);
            }

            $this->calculateStandings->execute($stage);

            if ($lockedMatch->group_id !== null) {
                $this->calculateStandings->execute($stage, $lockedMatch->group_id);
            }

            return $confirmation;
        });
    }

    private function validateKnockoutWinner(
        CompetitionStageFormat $format,
        CompetitionMatch $match,
        ResultSubmission $submission,
    ): ?int {
        if ($format !== CompetitionStageFormat::SingleElimination) {
            return null;
        }

        $requiredWins = intdiv($match->series_length, 2) + 1;
        $wins = $submission->lines()
            ->where('outcome', 'win')
            ->selectRaw('entry_id, COUNT(*) as wins')
            ->groupBy('entry_id')
            ->pluck('wins', 'entry_id');

        if ($wins->filter(fn (mixed $count): bool => (int) $count >= $requiredWins)->count() !== 1) {
            throw ValidationException::withMessages([
                'submission' => 'A knockout result must establish one series winner before confirmation.',
            ]);
        }

        return (int) $wins->filter(fn (mixed $count): bool => (int) $count >= $requiredWins)->keys()->first();
    }

    private function specialWinner(CompetitionStageFormat $format, CompetitionMatch $match, ResultSubmission $submission): ?int
    {
        $winnerId = (int) ($submission->exception_payload['winner_entry_id'] ?? 0);
        $entryIds = $match->slots()->whereNotNull('entry_id')->pluck('entry_id')->map(fn ($id) => (int) $id)->all();
        if (count($entryIds) !== 2 || ! in_array($winnerId, $entryIds, true) || $submission->lines()->exists()) {
            throw ValidationException::withMessages(['submission' => 'Hasil khusus harus memilih satu pemenang tanpa skor buatan.']);
        }

        return $format === CompetitionStageFormat::SingleElimination ? $winnerId : null;
    }
}
