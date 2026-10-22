<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\CompetitionModel;
use App\Models\CompetitionMatch;
use Illuminate\Validation\ValidationException;

class DeriveMatchResultOutcomesAction
{
    /**
     * @param  list<array{game_id: int, entry_id: int, metrics: array<string, int|float|string>, points: string, placement: int|null, outcome: string|null}>  $lines
     * @return list<array{game_id: int, entry_id: int, metrics: array<string, int|float|string>, points: string, placement: int|null, outcome: string|null}>
     */
    public function execute(array $lines, CompetitionMatch $match): array
    {
        $outcomes = [];
        $gameIds = array_values(array_unique(array_column($lines, 'game_id')));

        foreach ($gameIds as $gameId) {
            $indexes = array_keys(array_filter($lines, fn (array $line): bool => $line['game_id'] === $gameId));

            if ($indexes === []) {
                continue;
            }

            if (count($indexes) === 1) {
                $outcomes[$indexes[0]] = null;

                continue;
            }

            $hasPlacements = $lines[$indexes[0]]['placement'] !== null;
            $competition = $match->stage->competition;
            $configuration = $competition->configuration_snapshot;
            $primaryMetric = array_key_first($configuration['metrics'] ?? []);
            $compareMetric = ! $hasPlacements && $primaryMetric !== null
                && ($competition->model === CompetitionModel::RankedPerformance
                    || ($competition->model === CompetitionModel::HeadToHead
                        && ($configuration['scoring']['metric_multipliers'] ?? []) === []));
            $metricOrder = $compareMetric ? ($configuration['metrics'][$primaryMetric]['order'] ?? 'desc') : 'desc';
            $values = [];

            foreach ($indexes as $index) {
                $values[$index] = $hasPlacements
                    ? ($lines[$index]['placement'] ?? PHP_INT_MAX)
                    : ($compareMetric ? (float) $lines[$index]['metrics'][$primaryMetric] : $lines[$index]['points']);
            }

            $winnerValue = ($hasPlacements || $metricOrder === 'asc') ? min($values) : max($values);
            $winnerIds = [];

            foreach ($indexes as $index) {
                if ($values[$index] == $winnerValue) {
                    $winnerIds[] = $lines[$index]['entry_id'];
                }
            }

            $outcome = count($winnerIds) > 1 ? 'draw' : 'win';

            foreach ($indexes as $index) {
                $outcomes[$index] = in_array($lines[$index]['entry_id'], $winnerIds, true) ? $outcome : 'loss';
            }
        }

        foreach ($lines as $index => $line) {
            $lines[$index]['outcome'] = $outcomes[$index] ?? null;
        }

        if ($match->stage->competition->model === CompetitionModel::HeadToHead) {
            $this->validateSeriesProgression($lines, $match);
        }

        return $lines;
    }

    /**
     * @param  list<array{game_id: int, entry_id: int, metrics: array<string, int|float|string>, points: string, placement: int|null, outcome: string|null}>  $lines
     */
    private function validateSeriesProgression(array $lines, CompetitionMatch $match): void
    {
        $wins = [];
        $games = $match->games->keyBy('id');
        $orderedGameIds = $games->sortBy('sequence')->keys()->all();
        $requiredWins = intdiv($match->series_length, 2) + 1;
        $finished = false;

        foreach ($orderedGameIds as $gameId) {
            $gameLines = collect($lines)->where('game_id', $gameId);

            if ($gameLines->isEmpty()) {
                continue;
            }

            if ($finished) {
                throw ValidationException::withMessages(['lines' => 'A best-of series cannot contain games after its winner is decided.']);
            }

            foreach ($gameLines->where('outcome', 'win') as $line) {
                $wins[$line['entry_id']] = ($wins[$line['entry_id']] ?? 0) + 1;
                $finished = $wins[$line['entry_id']] >= $requiredWins;
            }
        }
    }
}
