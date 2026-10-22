<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\MatchSlotSourceOutcome;
use App\Enums\MatchStatus;
use App\Models\CompetitionMatch;
use App\Models\CompetitionStage;
use Illuminate\Validation\ValidationException;

class PersistStageFixturePlanAction
{
    /**
     * @param  list<array{reference: string, round_number: int, slots: list<array{entry_id: int|null, source_reference: string|null, is_bye: bool}>}>  $fixtures
     */
    public function execute(
        CompetitionStage $stage,
        array $fixtures,
        ?int $groupId,
        string $prefix,
        int $seriesLength,
    ): void {
        $matchIds = [];

        foreach ($fixtures as $fixture) {
            $reference = $prefix.$fixture['reference'];
            $match = CompetitionMatch::query()->create([
                'stage_id' => $stage->getKey(),
                'group_id' => $groupId,
                'reference' => $reference,
                'round_number' => $fixture['round_number'],
                'status' => MatchStatus::Scheduled,
                'series_length' => $seriesLength,
                'version' => 1,
            ]);
            $matchIds[$reference] = $match->getKey();

            foreach ($fixture['slots'] as $index => $slot) {
                $sourceReference = $slot['source_reference'];
                $sourceMatchId = $this->sourceMatchId($matchIds, $prefix, $sourceReference);
                $match->slots()->create([
                    'slot_number' => $index + 1,
                    'entry_id' => $slot['entry_id'],
                    'source_match_id' => $sourceMatchId,
                    'source_outcome' => $sourceReference === null
                        ? null
                        : MatchSlotSourceOutcome::Winner,
                    'is_bye' => $slot['is_bye'],
                ]);
            }

            if (! collect($fixture['slots'])->contains('is_bye', true)) {
                for ($sequence = 1; $sequence <= $seriesLength; $sequence++) {
                    $match->games()->create([
                        'sequence' => $sequence,
                        'label' => "Game {$sequence}",
                        'status' => MatchStatus::Scheduled,
                    ]);
                }
            }
        }
    }

    /** @param array<string, int> $matchIds */
    private function sourceMatchId(array $matchIds, string $prefix, ?string $sourceReference): ?int
    {
        if ($sourceReference === null) {
            return null;
        }

        $sourceMatchId = $matchIds[$prefix.$sourceReference] ?? null;

        if ($sourceMatchId === null) {
            throw ValidationException::withMessages([
                'stage' => 'A fixture references an unresolved source match.',
            ]);
        }

        return $sourceMatchId;
    }
}
