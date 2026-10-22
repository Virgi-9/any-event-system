<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\CompetitionStageFormat;
use App\Enums\CompetitionStageStatus;
use App\Enums\MatchStatus;
use App\Models\CompetitionStage;
use App\Models\StageEntry;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class GenerateStageFixturesAction
{
    public function __construct(
        private readonly PreviewSingleEliminationBracketAction $previewElimination,
        private readonly PreviewRoundRobinFixturesAction $previewRoundRobin,
        private readonly PreviewMultiEntrantFixturesAction $previewMultiEntrant,
        private readonly PersistStageFixturePlanAction $persistFixturePlan,
        private readonly AdvanceKnockoutWinnerAction $advanceWinner,
    ) {}

    public function execute(CompetitionStage $stage): CompetitionStage
    {
        return DB::transaction(function () use ($stage): CompetitionStage {
            $lockedStage = CompetitionStage::query()
                ->whereKey($stage->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedStage->matches()->exists()) {
                throw ValidationException::withMessages([
                    'stage' => 'Fixtures have already been generated for this stage.',
                ]);
            }

            $seriesLength = $this->seriesLength($lockedStage);
            $fixtureSets = $this->fixtureSets($lockedStage);

            foreach ($fixtureSets as $fixtureSet) {
                $this->persistFixturePlan->execute(
                    $lockedStage,
                    $fixtureSet['fixtures'],
                    $fixtureSet['group_id'],
                    $fixtureSet['prefix'],
                    $seriesLength,
                );
            }

            foreach ($lockedStage->matches()->orderBy('id')->get() as $match) {
                $slots = $match->slots()->get();

                if (! $slots->contains(fn ($slot): bool => $slot->is_bye)) {
                    continue;
                }

                $winnerId = $slots->first(fn ($slot): bool => ! $slot->is_bye)?->entry_id;

                if ($winnerId === null) {
                    throw ValidationException::withMessages(['stage' => 'A bye match must have one entrant.']);
                }

                $match->update(['status' => MatchStatus::Completed, 'version' => $match->version + 1]);

                if ($lockedStage->format === CompetitionStageFormat::SingleElimination) {
                    $this->advanceWinner->execute($match, $winnerId);
                }
            }

            $lockedStage->update(['status' => CompetitionStageStatus::Ready]);

            return $lockedStage->load(['groups', 'entries', 'matches.slots', 'matches.games']);
        });
    }

    private function seriesLength(CompetitionStage $stage): int
    {
        $seriesLength = $stage->configuration['series_length'] ?? 1;

        if (! is_int($seriesLength) || $seriesLength < 1 || $seriesLength % 2 === 0) {
            throw ValidationException::withMessages([
                'stage' => 'The stage series length must be a positive odd integer.',
            ]);
        }

        return $seriesLength;
    }

    /**
     * @return list<array{
     *     group_id: int|null,
     *     prefix: string,
     *     fixtures: list<array{reference: string, round_number: int, slots: list<array{entry_id: int|null, source_reference: string|null, is_bye: bool}>}>
     * }>
     */
    private function fixtureSets(CompetitionStage $stage): array
    {
        $entries = $stage->entries()
            ->orderByRaw('CASE WHEN seed IS NULL THEN 1 ELSE 0 END')
            ->orderBy('seed')
            ->orderBy('id')
            ->get();

        if ($stage->format === CompetitionStageFormat::SingleElimination) {
            if ($entries->contains(fn (StageEntry $entry): bool => $entry->group_id !== null)) {
                throw ValidationException::withMessages([
                    'stage' => 'Single elimination entries may not be divided into groups.',
                ]);
            }

            return [[
                'group_id' => null,
                'prefix' => '',
                'fixtures' => $this->previewElimination->execute(
                    array_values($entries->map(fn (StageEntry $entry): int => $entry->entry_id)->all()),
                ),
            ]];
        }

        $fixtureSets = [];

        foreach ($entries->groupBy(fn (StageEntry $entry): string => (string) ($entry->group_id ?? 0)) as $groupKey => $groupEntries) {
            $groupId = $groupKey === 0 || $groupKey === '0' ? null : (int) $groupKey;
            $entryIds = array_values(
                $groupEntries->map(fn (StageEntry $entry): int => $entry->entry_id)->all(),
            );
            $fixtures = match ($stage->format) {
                CompetitionStageFormat::RoundRobin => $this->previewRoundRobin->execute($entryIds),
                CompetitionStageFormat::MultiTeamLobby => $this->previewMultiEntrant->execute($entryIds),
                CompetitionStageFormat::RankedPerformance => $this->previewMultiEntrant->execute($entryIds, true),
            };
            $fixtureSets[] = [
                'group_id' => $groupId,
                'prefix' => $groupId === null ? '' : "G{$groupId}-",
                'fixtures' => $fixtures,
            ];
        }

        return $fixtureSets;
    }
}
