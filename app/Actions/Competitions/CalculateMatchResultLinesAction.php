<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\CompetitionModel;
use App\Models\CompetitionMatch;
use Illuminate\Validation\ValidationException;

class CalculateMatchResultLinesAction
{
    public function __construct(
        private readonly ValidateAndScoreResultMetricsAction $validateAndScoreMetrics,
        private readonly DeriveMatchResultOutcomesAction $deriveOutcomes,
    ) {}

    /**
     * @param  list<array{game_id: int, entry_id: int, metrics: array<string, int|float|string>}>  $lines
     * @return list<array{game_id: int, entry_id: int, metrics: array<string, int|float|string>, points: string, placement: int|null, outcome: string|null}>
     */
    public function execute(CompetitionMatch $match, array $lines): array
    {
        $configuration = $match->stage->competition->configuration_snapshot;
        $metricRules = $configuration['metrics'] ?? null;
        $scoring = $configuration['scoring'] ?? [];

        if (! is_array($metricRules) || ! is_array($scoring)) {
            throw ValidationException::withMessages(['metrics' => 'The competition scoring rules are not configured.']);
        }

        $entryIds = array_values($match->slots->pluck('entry_id')->filter()->map(fn (mixed $id): int => (int) $id)->all());
        $gameIds = $match->games->pluck('id')->map(fn (mixed $id): int => (int) $id)->all();

        $model = $match->stage->competition->model;
        $validEntryCount = match ($model) {
            CompetitionModel::HeadToHead => count($entryIds) === 2,
            CompetitionModel::MultiEntrant => count($entryIds) >= 2,
            CompetitionModel::RankedPerformance => count($entryIds) >= 1,
        };

        if (! $validEntryCount || $match->slots->contains(fn ($slot): bool => $slot->is_bye || $slot->entry_id === null)) {
            throw ValidationException::withMessages(['match' => 'A bye or unresolved match cannot receive result lines.']);
        }

        $calculated = [];
        $seen = [];

        foreach ($lines as $line) {
            if (! in_array($line['entry_id'], $entryIds, true) || ! in_array($line['game_id'], $gameIds, true)) {
                throw ValidationException::withMessages(['lines' => 'Every result line must reference this match and one of its entries.']);
            }

            $key = $line['game_id'].':'.$line['entry_id'];

            if (isset($seen[$key])) {
                throw ValidationException::withMessages(['lines' => 'An entry may have only one result line per game.']);
            }

            $seen[$key] = true;
            $metrics = $this->validateAndScoreMetrics->validate($line['metrics'], $metricRules);
            $calculated[] = [
                'game_id' => $line['game_id'],
                'entry_id' => $line['entry_id'],
                'metrics' => $metrics,
                'points' => $this->validateAndScoreMetrics->points($metrics, $scoring),
                'placement' => isset($metrics['placement']) ? (int) $metrics['placement'] : null,
                'outcome' => null,
            ];
        }

        $this->validateGameCompleteness($calculated, $entryIds);
        $this->validatePlacements($calculated, $metricRules, count($entryIds));
        $calculated = $this->deriveOutcomes->execute($calculated, $match);

        return $calculated;
    }

    /**
     * @param  list<array{game_id: int, entry_id: int, metrics: array<string, int|float|string>, points: string, placement: int|null, outcome: string|null}>  $lines
     * @param  array<string, mixed>  $metricRules
     */
    private function validatePlacements(array $lines, array $metricRules, int $entryCount): void
    {
        if (! isset($metricRules['placement'])) {
            return;
        }

        $allowTies = $metricRules['placement']['allow_ties'] ?? false;
        $placesByGame = [];

        foreach ($lines as $line) {
            $placement = $line['placement'];

            if ($placement === null || $placement < 1 || $placement > $entryCount) {
                throw ValidationException::withMessages(['placement' => 'Placement must be within this match lobby size.']);
            }

            if (! $allowTies && isset($placesByGame[$line['game_id']][$placement])) {
                throw ValidationException::withMessages(['placement' => 'Duplicate placements are not allowed by these rules.']);
            }

            $placesByGame[$line['game_id']][$placement] = true;
        }
    }

    /**
     * @param  list<array{game_id: int, entry_id: int, metrics: array<string, int|float|string>, points: string, placement: int|null, outcome: string|null}>  $lines
     * @param  list<int>  $entryIds
     */
    private function validateGameCompleteness(array $lines, array $entryIds): void
    {
        $byGame = [];

        foreach ($lines as $line) {
            $byGame[$line['game_id']][] = $line['entry_id'];
        }

        foreach ($byGame as $gameEntryIds) {
            sort($gameEntryIds);
            $expected = $entryIds;
            sort($expected);

            if ($gameEntryIds !== $expected) {
                throw ValidationException::withMessages(['lines' => 'Every resolved entry must have one line for each submitted game.']);
            }
        }
    }
}
