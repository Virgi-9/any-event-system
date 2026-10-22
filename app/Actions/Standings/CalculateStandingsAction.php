<?php

declare(strict_types=1);

namespace App\Actions\Standings;

use App\Enums\CompetitionModel;
use App\Models\CompetitionMatch;
use App\Models\CompetitionStage;
use App\Models\ResultLine;
use App\Models\StandingSnapshot;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CalculateStandingsAction
{
    public function execute(CompetitionStage $stage, ?int $groupId = null): StandingSnapshot
    {
        return DB::transaction(function () use ($stage, $groupId): StandingSnapshot {
            $lockedStage = CompetitionStage::query()->whereKey($stage->getKey())->lockForUpdate()->firstOrFail();

            if ($groupId !== null && ! $lockedStage->groups()->whereKey($groupId)->exists()) {
                throw ValidationException::withMessages(['group' => 'The group does not belong to this stage.']);
            }

            $competition = $lockedStage->competition()->firstOrFail();
            $configuration = $competition->configuration_snapshot;
            $scoring = $configuration['scoring'] ?? [];
            $metricRules = $configuration['metrics'] ?? [];

            if (! is_array($scoring) || ! is_array($metricRules)) {
                throw ValidationException::withMessages(['competition' => 'The competition scoring configuration is invalid.']);
            }

            $entryIds = $lockedStage->entries()
                ->when($groupId !== null, fn ($query) => $query->where('group_id', $groupId))
                ->orderBy('entry_id')
                ->pluck('entry_id')
                ->map(fn (mixed $id): int => (int) $id)
                ->all();
            $stats = [];

            foreach ($entryIds as $entryId) {
                $stats[$entryId] = [
                    'entry_id' => $entryId,
                    'played' => 0,
                    'wins' => 0,
                    'draws' => 0,
                    'losses' => 0,
                    'points_by_round' => [],
                    'metric_values' => [],
                ];
            }

            $matches = CompetitionMatch::query()
                ->where('stage_id', $lockedStage->getKey())
                ->when($groupId !== null, fn ($query) => $query->where('group_id', $groupId))
                ->with(['resultConfirmations' => fn ($query) => $query->whereNull('superseded_at')->with('submission.lines')])
                ->orderBy('id')
                ->get();
            $manifest = [];
            $headToHeadMatches = [];

            foreach ($matches as $match) {
                $confirmation = $match->resultConfirmations->first();

                if ($confirmation === null) {
                    continue;
                }

                $submission = $confirmation->submission;

                if ($submission === null) {
                    throw ValidationException::withMessages(['match' => 'An active confirmation has no submission.']);
                }

                $manifest[] = [
                    'match_id' => (int) $match->getKey(),
                    'confirmation_id' => (int) $confirmation->getKey(),
                    'submission_id' => (int) $submission->getKey(),
                    'revision' => $submission->revision,
                ];
                $lines = $submission->lines->groupBy('entry_id');
                $matchOutcomes = $competition->model === CompetitionModel::HeadToHead
                    ? $this->headToHeadOutcomes($lines->all())
                    : [];

                if ($matchOutcomes !== []) {
                    $headToHeadMatches[] = $matchOutcomes;
                }

                foreach ($lines as $entryId => $entryLines) {
                    $entryId = (int) $entryId;

                    if (! isset($stats[$entryId])) {
                        throw ValidationException::withMessages(['match' => 'A confirmed result references an entry outside the standing scope.']);
                    }

                    $stats[$entryId]['played']++;
                    $outcome = $matchOutcomes[$entryId] ?? null;

                    if ($outcome !== null) {
                        $counter = match ($outcome) {
                            'win' => 'wins',
                            'draw' => 'draws',
                            'loss' => 'losses',
                        };
                        $stats[$entryId][$counter]++;
                    }

                    if ($outcome !== null && isset($scoring['outcome_points'][$outcome])) {
                        $stats[$entryId]['points_by_round'][] = $this->scaled((string) $scoring['outcome_points'][$outcome]);
                    }

                    foreach ($entryLines as $line) {
                        if ($outcome === null || ! isset($scoring['outcome_points'][$outcome])) {
                            $stats[$entryId]['points_by_round'][] = $this->scaled((string) ($line->points ?? '0'));
                        }

                        foreach ($line->metrics as $metric => $value) {
                            if (is_numeric($value)) {
                                $stats[$entryId]['metric_values'][$metric][] = (float) $value;
                            }
                        }
                    }
                }
            }

            $aggregation = $scoring['aggregation'] ?? 'sum';
            $rows = [];

            foreach ($stats as $entryId => $entryStats) {
                $points = $this->aggregate($entryStats['points_by_round'], $aggregation, 'desc');
                $metrics = [
                    'played' => $entryStats['played'],
                    'wins' => $entryStats['wins'],
                    'draws' => $entryStats['draws'],
                    'losses' => $entryStats['losses'],
                ];

                foreach ($entryStats['metric_values'] as $metric => $values) {
                    $order = $metricRules[$metric]['order'] ?? 'desc';
                    $metrics[$metric] = $this->aggregate($values, $aggregation, $order);
                }

                $rows[] = [
                    'entry_id' => $entryId,
                    'points_scaled' => $points,
                    'metrics' => $metrics,
                ];
            }

            $configuredTiebreakers = $configuration['tiebreakers'] ?? [];
            $tiebreakers = [];

            if (! is_array($configuredTiebreakers)) {
                throw ValidationException::withMessages(['competition' => 'Tie-breakers must be an ordered list.']);
            }

            foreach ($configuredTiebreakers as $rule) {
                if (! is_array($rule) || ! is_string($rule['metric'] ?? null)
                    || ! in_array($rule['order'] ?? null, ['asc', 'desc'], true)) {
                    throw ValidationException::withMessages(['competition' => 'A tie-breaker rule is invalid.']);
                }

                $tiebreakers[] = ['metric' => $rule['metric'], 'order' => $rule['order']];
            }

            if ($tiebreakers === []) {
                $tiebreakers = [['metric' => 'points', 'order' => 'desc']];

                foreach ($metricRules as $metric => $rule) {
                    $tiebreakers[] = ['metric' => $metric, 'order' => $rule['order'] ?? 'desc'];
                }
            }

            foreach ($tiebreakers as $index => $rule) {
                if ($rule['metric'] === 'head_to_head') {
                    $this->applyHeadToHeadTiebreak(
                        $rows,
                        array_slice($tiebreakers, 0, $index),
                        $headToHeadMatches,
                        $scoring['outcome_points'],
                    );
                }
            }

            usort($rows, fn (array $left, array $right): int => $this->compare($left, $right, $tiebreakers) ?: ($left['entry_id'] <=> $right['entry_id']));
            $scopeKey = $groupId === null ? 'stage' : "group:{$groupId}";
            $generation = ((int) StandingSnapshot::query()
                ->where('stage_id', $lockedStage->getKey())
                ->where('scope_key', $scopeKey)
                ->max('generation')) + 1;
            $snapshot = StandingSnapshot::query()->create([
                'stage_id' => $lockedStage->getKey(),
                'group_id' => $groupId,
                'generation' => $generation,
                'scope_key' => $scopeKey,
                'source_revisions' => $manifest,
            ]);

            foreach ($rows as $index => $row) {
                $tiedBefore = $index > 0 && $this->compare($rows[$index - 1], $row, $tiebreakers) === 0;
                $tiedAfter = isset($rows[$index + 1]) && $this->compare($row, $rows[$index + 1], $tiebreakers) === 0;
                $rank = $tiedBefore ? $snapshot->rows()->orderByDesc('id')->value('rank') : $index + 1;
                $snapshot->rows()->create([
                    'entry_id' => $row['entry_id'],
                    'rank' => $rank,
                    'points' => $this->format($row['points_scaled']),
                    'metrics' => $row['metrics'],
                    'tiebreak_values' => [
                        'ordered' => array_map(fn (array $rule): array => [
                            'metric' => $rule['metric'],
                            'order' => $rule['order'],
                            'value' => $this->value($row, $rule['metric']),
                        ], $tiebreakers),
                        'unresolved_tie' => $tiedBefore || $tiedAfter,
                    ],
                ]);
            }

            return $snapshot->load('rows');
        });
    }

    /** @param array<int|string, Collection<int, ResultLine>> $lines
     * @return array<int, 'win'|'draw'|'loss'>
     */
    private function headToHeadOutcomes(array $lines): array
    {
        if (count($lines) !== 2) {
            throw ValidationException::withMessages(['match' => 'Head-to-head standings require two entries.']);
        }

        $wins = [];

        foreach ($lines as $entryId => $entryLines) {
            $wins[(int) $entryId] = $entryLines->where('outcome', 'win')->count();
        }

        $entryIds = array_keys($wins);
        $first = $entryIds[0];
        $second = $entryIds[1];

        if ($wins[$first] === $wins[$second]) {
            return [$first => 'draw', $second => 'draw'];
        }

        return $wins[$first] > $wins[$second]
            ? [$first => 'win', $second => 'loss']
            : [$first => 'loss', $second => 'win'];
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     * @param  list<array{metric: string, order: string}>  $earlierRules
     * @param  list<array<int, 'win'|'draw'|'loss'>>  $matches
     * @param  array{win: int|float|string, draw: int|float|string, loss: int|float|string}  $outcomePoints
     */
    private function applyHeadToHeadTiebreak(array &$rows, array $earlierRules, array $matches, array $outcomePoints): void
    {
        $groups = [];

        foreach ($rows as $index => $row) {
            $key = json_encode(array_map(fn (array $rule): int|float => $this->value($row, $rule['metric']), $earlierRules), JSON_THROW_ON_ERROR);
            $groups[$key][] = $index;
        }

        foreach ($groups as $indexes) {
            $entryIds = array_map(fn (int $index): int => $rows[$index]['entry_id'], $indexes);
            $miniPoints = array_fill_keys($entryIds, 0);

            foreach ($matches as $outcomes) {
                if (array_diff(array_keys($outcomes), $entryIds) !== []) {
                    continue;
                }

                foreach ($outcomes as $entryId => $outcome) {
                    $miniPoints[$entryId] += $this->scaled((string) $outcomePoints[$outcome]);
                }
            }

            foreach ($indexes as $index) {
                $rows[$index]['metrics']['head_to_head'] = $miniPoints[$rows[$index]['entry_id']];
            }
        }
    }

    /** @param list<int|float> $values */
    private function aggregate(array $values, string $method, string $order): int|float
    {
        if ($values === []) {
            return 0;
        }

        return match ($method) {
            'sum' => array_sum($values),
            'best' => $order === 'asc' ? min($values) : max($values),
            'average' => array_sum($values) / count($values),
            default => throw ValidationException::withMessages(['scoring' => 'Unsupported aggregation method.']),
        };
    }

    /** @param array<string, mixed> $left
     * @param  array<string, mixed>  $right
     * @param  list<array{metric: string, order: string}>  $tiebreakers
     */
    private function compare(array $left, array $right, array $tiebreakers): int
    {
        foreach ($tiebreakers as $rule) {
            $comparison = $this->value($left, $rule['metric']) <=> $this->value($right, $rule['metric']);

            if ($comparison !== 0) {
                return $rule['order'] === 'asc' ? $comparison : -$comparison;
            }
        }

        return 0;
    }

    /** @param array<string, mixed> $row */
    private function value(array $row, string $metric): int|float
    {
        return $metric === 'points' ? $row['points_scaled'] : ($row['metrics'][$metric] ?? 0);
    }

    private function scaled(string $value): int
    {
        if (! preg_match('/^(-?)(\d+)(?:\.(\d{1,4}))?$/D', $value, $parts)) {
            throw ValidationException::withMessages(['points' => 'Points must use at most four decimal places.']);
        }

        $scaled = ((int) $parts[2] * 10000) + (int) str_pad($parts[3] ?? '', 4, '0');

        return $parts[1] === '-' ? -$scaled : $scaled;
    }

    private function format(int|float $scaled): string
    {
        $scaled = (int) round($scaled);

        if (abs($scaled) > 9_999_999_999_999_999) {
            throw ValidationException::withMessages(['points' => 'Standing points exceed DECIMAL(16,4).']);
        }

        $absolute = abs($scaled);
        $whole = intdiv($absolute, 10000);
        $fraction = str_pad((string) ($absolute % 10000), 4, '0', STR_PAD_LEFT);

        return ($scaled < 0 ? '-' : '').$whole.'.'.$fraction;
    }
}
