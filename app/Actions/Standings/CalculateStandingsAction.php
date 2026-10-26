<?php

declare(strict_types=1);

namespace App\Actions\Standings;

use App\Enums\CompetitionModel;
use App\Models\CompetitionMatch;
use App\Models\CompetitionStage;
use App\Models\StandingSnapshot;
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
                ->with(['slots', 'resultConfirmations' => fn ($query) => $query->whereNull('superseded_at')->with('submission.lines')])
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
                if (in_array($submission->exception_type, ['walkover', 'withdrawal', 'disqualification'], true)) {
                    $winnerId = (int) ($submission->exception_payload['winner_entry_id'] ?? 0);
                    $slotIds = $match->slots->pluck('entry_id')->filter()->map(fn ($id) => (int) $id)->all();
                    if (count($slotIds) !== 2 || ! in_array($winnerId, $slotIds, true)) {
                        throw ValidationException::withMessages(['match' => 'Hasil khusus tidak memiliki pemenang sah.']);
                    }
                    $outcomes = [];
                    foreach ($slotIds as $entryId) {
                        if (! isset($stats[$entryId])) {
                            throw ValidationException::withMessages(['match' => 'Entri hasil khusus di luar klasemen.']);
                        }
                        $outcome = $entryId === $winnerId ? 'win' : 'loss';
                        $outcomes[$entryId] = $outcome;
                        $stats[$entryId]['played']++;
                        $stats[$entryId][$entryId === $winnerId ? 'wins' : 'losses']++;
                        if (isset($scoring['outcome_points'][$outcome])) {
                            $stats[$entryId]['points_by_round'][] = StandingTiebreakerHelper::scaled((string) $scoring['outcome_points'][$outcome]);
                        }
                    }
                    $headToHeadMatches[] = $outcomes;

                    continue;
                }
                $lines = $submission->lines->groupBy('entry_id');
                $matchOutcomes = $competition->model === CompetitionModel::HeadToHead
                    ? StandingTiebreakerHelper::headToHeadOutcomes($lines->all())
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
                        $stats[$entryId]['points_by_round'][] = StandingTiebreakerHelper::scaled((string) $scoring['outcome_points'][$outcome]);
                    }

                    foreach ($entryLines as $line) {
                        if ($outcome === null || ! isset($scoring['outcome_points'][$outcome])) {
                            $stats[$entryId]['points_by_round'][] = StandingTiebreakerHelper::scaled((string) ($line->points ?? '0'));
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
                $points = StandingTiebreakerHelper::aggregate($entryStats['points_by_round'], $aggregation, 'desc');
                $metrics = [
                    'played' => $entryStats['played'],
                    'wins' => $entryStats['wins'],
                    'draws' => $entryStats['draws'],
                    'losses' => $entryStats['losses'],
                ];

                foreach ($entryStats['metric_values'] as $metric => $values) {
                    $order = $metricRules[$metric]['order'] ?? 'desc';
                    $metrics[$metric] = StandingTiebreakerHelper::aggregate($values, $aggregation, $order);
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
                    StandingTiebreakerHelper::applyHeadToHeadTiebreak(
                        $rows,
                        array_slice($tiebreakers, 0, $index),
                        $headToHeadMatches,
                        $scoring['outcome_points'],
                    );
                }
            }

            usort($rows, fn (array $left, array $right): int => StandingTiebreakerHelper::compare($left, $right, $tiebreakers) ?: ($left['entry_id'] <=> $right['entry_id']));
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
                $tiedBefore = $index > 0 && StandingTiebreakerHelper::compare($rows[$index - 1], $row, $tiebreakers) === 0;
                $tiedAfter = isset($rows[$index + 1]) && StandingTiebreakerHelper::compare($row, $rows[$index + 1], $tiebreakers) === 0;
                $rank = $tiedBefore ? $snapshot->rows()->orderByDesc('id')->value('rank') : $index + 1;
                $snapshot->rows()->create([
                    'entry_id' => $row['entry_id'],
                    'rank' => $rank,
                    'points' => StandingTiebreakerHelper::format($row['points_scaled']),
                    'metrics' => $row['metrics'],
                    'tiebreak_values' => [
                        'ordered' => array_map(fn (array $rule): array => [
                            'metric' => $rule['metric'],
                            'order' => $rule['order'],
                            'value' => StandingTiebreakerHelper::value($row, $rule['metric']),
                        ], $tiebreakers),
                        'unresolved_tie' => $tiedBefore || $tiedAfter,
                    ],
                ]);
            }

            return $snapshot->load('rows');
        });
    }
}
