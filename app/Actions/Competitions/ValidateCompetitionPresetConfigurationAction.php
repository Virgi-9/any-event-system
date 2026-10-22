<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\CompetitionEntryType;
use App\Enums\CompetitionModel;
use Illuminate\Validation\ValidationException;

class ValidateCompetitionPresetConfigurationAction
{
    /**
     * @param  array<string, mixed>  $configuration
     * @return array<string, mixed>
     */
    public function execute(CompetitionModel $presetModel, array $configuration): array
    {
        if (($configuration['schema_version'] ?? null) !== 1) {
            throw ValidationException::withMessages([
                'configuration' => 'The preset must use competition schema version 1.',
            ]);
        }

        $model = CompetitionModel::tryFrom((string) ($configuration['model'] ?? ''));
        $entryType = CompetitionEntryType::tryFrom((string) ($configuration['entry_type'] ?? ''));

        if ($model !== $presetModel || $entryType === null) {
            throw ValidationException::withMessages([
                'configuration' => 'The preset model or entry type is inconsistent.',
            ]);
        }

        $this->rejectUnknownKeys($configuration, [
            'schema_version', 'model', 'entry_type', 'roster', 'metrics', 'scoring',
            'tiebreakers', 'unresolved_tie', 'format', 'series_length',
        ], 'configuration');

        $roster = $configuration['roster'] ?? null;

        if (! is_array($roster)) {
            throw ValidationException::withMessages([
                'configuration' => 'The preset must define roster limits.',
            ]);
        }

        $this->rejectUnknownKeys($roster, ['minimum', 'maximum', 'maximum_substitutes'], 'configuration.roster');

        $minimum = filter_var($roster['minimum'] ?? null, FILTER_VALIDATE_INT);
        $maximum = filter_var($roster['maximum'] ?? null, FILTER_VALIDATE_INT);
        $maximumSubstitutes = filter_var(
            $roster['maximum_substitutes'] ?? 0,
            FILTER_VALIDATE_INT,
        );

        if (
            $minimum === false
            || $maximum === false
            || $maximumSubstitutes === false
            || $minimum < 1
            || $maximum < $minimum
            || $maximumSubstitutes < 0
        ) {
            throw ValidationException::withMessages([
                'configuration' => 'The preset roster limits are invalid.',
            ]);
        }

        $metrics = $configuration['metrics'] ?? null;
        $scoring = $configuration['scoring'] ?? null;

        if (! is_array($metrics) || $metrics === [] || ! is_array($scoring)) {
            throw ValidationException::withMessages(['configuration' => 'Metrics and scoring rules are required.']);
        }

        foreach ($metrics as $key => $rule) {
            if (! is_string($key) || $key === '' || ! is_array($rule)) {
                throw ValidationException::withMessages(['configuration.metrics' => 'Each metric needs a named rule.']);
            }

            $this->rejectUnknownKeys($rule, ['type', 'minimum', 'maximum', 'order', 'unit', 'allow_ties'], "configuration.metrics.{$key}");

            if (! in_array($rule['type'] ?? null, ['integer', 'decimal', 'number'], true)
                || (isset($rule['minimum']) && ! is_numeric($rule['minimum']))
                || (isset($rule['maximum']) && ! is_numeric($rule['maximum']))
                || (isset($rule['minimum'], $rule['maximum']) && (float) $rule['minimum'] > (float) $rule['maximum'])
                || (isset($rule['order']) && ! in_array($rule['order'], ['asc', 'desc'], true))
                || (isset($rule['allow_ties']) && ! is_bool($rule['allow_ties']))
                || (isset($rule['unit']) && (! is_string($rule['unit']) || $rule['unit'] === ''))) {
                throw ValidationException::withMessages(["configuration.metrics.{$key}" => 'The metric rule is invalid.']);
            }
        }

        if (isset($metrics['placement']) && $metrics['placement']['type'] !== 'integer') {
            throw ValidationException::withMessages(['configuration.metrics.placement' => 'Placement must be an integer metric.']);
        }

        $this->rejectUnknownKeys($scoring, [
            'placement_points', 'unlisted_placement_points', 'metric_multipliers', 'aggregation', 'outcome_points',
        ], 'configuration.scoring');

        if (isset($scoring['outcome_points'])) {
            if ($model !== CompetitionModel::HeadToHead || ! is_array($scoring['outcome_points'])) {
                throw ValidationException::withMessages(['configuration.scoring.outcome_points' => 'Outcome points require head-to-head rules.']);
            }

            $this->rejectUnknownKeys($scoring['outcome_points'], ['win', 'draw', 'loss'], 'configuration.scoring.outcome_points');

            foreach (['win', 'draw', 'loss'] as $outcome) {
                if (! isset($scoring['outcome_points'][$outcome]) || ! is_numeric($scoring['outcome_points'][$outcome])) {
                    throw ValidationException::withMessages(['configuration.scoring.outcome_points' => 'Win, draw and loss points must be numeric.']);
                }
            }
        }

        if (isset($scoring['placement_points'])) {
            if (! is_array($scoring['placement_points']) || ! isset($metrics['placement'])) {
                throw ValidationException::withMessages(['configuration.scoring' => 'Placement points require a placement metric.']);
            }

            foreach ($scoring['placement_points'] as $place => $points) {
                if (filter_var($place, FILTER_VALIDATE_INT) === false || (int) $place < 1 || ! is_numeric($points)) {
                    throw ValidationException::withMessages(['configuration.scoring.placement_points' => 'Placement points must map positive places to numeric values.']);
                }
            }
        }

        if (isset($scoring['unlisted_placement_points']) && ! is_numeric($scoring['unlisted_placement_points'])) {
            throw ValidationException::withMessages(['configuration.scoring' => 'Unlisted placement points must be numeric.']);
        }

        $multipliers = $scoring['metric_multipliers'] ?? [];

        if (! is_array($multipliers) || array_diff(array_keys($multipliers), array_keys($metrics)) !== []) {
            throw ValidationException::withMessages(['configuration.scoring' => 'Multipliers must reference configured metrics.']);
        }

        foreach ($multipliers as $multiplier) {
            if (! is_numeric($multiplier)) {
                throw ValidationException::withMessages(['configuration.scoring' => 'Multipliers must be numeric.']);
            }
        }

        if (isset($scoring['aggregation']) && ! in_array($scoring['aggregation'], ['sum', 'best', 'average'], true)) {
            throw ValidationException::withMessages(['configuration.scoring.aggregation' => 'Aggregation is invalid.']);
        }

        $tiebreakers = $configuration['tiebreakers'] ?? [];

        if (! is_array($tiebreakers) || ! array_is_list($tiebreakers)) {
            throw ValidationException::withMessages(['configuration.tiebreakers' => 'Tie-breakers must be an ordered list.']);
        }

        $seenTiebreakers = [];

        foreach ($tiebreakers as $tiebreaker) {
            if (! is_array($tiebreaker)) {
                throw ValidationException::withMessages(['configuration.tiebreakers' => 'A tie-breaker is invalid.']);
            }

            $this->rejectUnknownKeys($tiebreaker, ['metric', 'order'], 'configuration.tiebreakers');

            if (! in_array($tiebreaker['metric'] ?? null, ['points', 'head_to_head', ...array_keys($metrics)], true)
                || ! in_array($tiebreaker['order'] ?? null, ['asc', 'desc'], true)) {
                throw ValidationException::withMessages(['configuration.tiebreakers' => 'A tie-breaker metric or order is invalid.']);
            }

            if ($tiebreaker['metric'] === 'head_to_head'
                && ($model !== CompetitionModel::HeadToHead || ! isset($scoring['outcome_points']))) {
                throw ValidationException::withMessages(['configuration.tiebreakers' => 'Head-to-head tie-break requires configured outcome points.']);
            }

            if (isset($seenTiebreakers[$tiebreaker['metric']])) {
                throw ValidationException::withMessages(['configuration.tiebreakers' => 'Tie-breaker metrics must be unique.']);
            }

            $seenTiebreakers[$tiebreaker['metric']] = true;
        }

        if (isset($configuration['unresolved_tie']) && ! in_array($configuration['unresolved_tie'], ['official_review', 'allow_draw'], true)) {
            throw ValidationException::withMessages(['configuration.unresolved_tie' => 'The unresolved tie policy is invalid.']);
        }

        if (isset($configuration['series_length'])
            && (! is_int($configuration['series_length']) || $configuration['series_length'] < 1 || $configuration['series_length'] % 2 === 0)) {
            throw ValidationException::withMessages(['configuration.series_length' => 'Series length must be a positive odd integer.']);
        }

        if (isset($configuration['format']) && ! in_array($configuration['format'], ['single_elimination', 'round_robin', 'multi_team_lobby', 'ranked_performance'], true)) {
            throw ValidationException::withMessages(['configuration.format' => 'The stage format is invalid.']);
        }

        return $configuration;
    }

    /** @param array<string, mixed> $input
     * @param  list<string>  $allowed
     */
    private function rejectUnknownKeys(array $input, array $allowed, string $path): void
    {
        if (array_diff(array_keys($input), $allowed) !== []) {
            throw ValidationException::withMessages([$path => 'Unknown configuration keys are not supported.']);
        }
    }
}
