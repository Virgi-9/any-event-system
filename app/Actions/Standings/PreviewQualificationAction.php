<?php

declare(strict_types=1);

namespace App\Actions\Standings;

use App\Enums\QualificationStatus;
use App\Models\Qualification;
use App\Models\StandingRow;
use App\Models\StandingSnapshot;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class PreviewQualificationAction
{
    /** @return Collection<int, StandingRow> */
    public function execute(Qualification $qualification, StandingSnapshot $snapshot): Collection
    {
        if ($qualification->status !== QualificationStatus::Draft
            || $snapshot->stage_id !== $qualification->from_stage_id
            || $snapshot->group_id !== $qualification->from_group_id
            || $snapshot->published_at === null) {
            throw ValidationException::withMessages(['qualification' => 'A draft qualification needs a published snapshot of its source scope.']);
        }

        $latestGeneration = StandingSnapshot::query()
            ->where('stage_id', $snapshot->stage_id)
            ->where('scope_key', $snapshot->scope_key)
            ->max('generation');

        if ($snapshot->generation !== (int) $latestGeneration) {
            throw ValidationException::withMessages(['snapshot' => 'Publish the latest standing generation before selecting qualifiers.']);
        }

        $rule = $qualification->rule;

        if (($rule['type'] ?? null) !== 'top_n' || ! is_int($rule['count'] ?? null) || $rule['count'] < 1) {
            throw ValidationException::withMessages(['rule' => 'Only a positive Top-N qualification rule is supported.']);
        }

        $rows = $snapshot->rows()->orderBy('rank')->orderBy('id')->get();
        $count = $rule['count'];

        if ($rows->count() < $count) {
            throw ValidationException::withMessages(['rule' => 'Top-N exceeds the number of standing entries.']);
        }

        if ($rows->count() > $count && $rows[$count - 1]->rank === $rows[$count]->rank) {
            throw ValidationException::withMessages(['qualification' => 'An unresolved tie crosses the qualification cutoff.']);
        }

        return $rows->take($count)->values();
    }
}
