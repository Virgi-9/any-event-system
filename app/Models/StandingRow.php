<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $snapshot_id
 * @property int $entry_id
 * @property int $rank
 * @property string $points
 * @property array<string, mixed> $metrics
 * @property array<string, mixed> $tiebreak_values
 */
#[Fillable(['snapshot_id', 'entry_id', 'rank', 'points', 'metrics', 'tiebreak_values', 'manual_reason'])]
class StandingRow extends Model
{
    /** @return BelongsTo<StandingSnapshot, $this> */
    public function snapshot(): BelongsTo
    {
        return $this->belongsTo(StandingSnapshot::class, 'snapshot_id');
    }

    /** @return BelongsTo<CompetitionEntry, $this> */
    public function entry(): BelongsTo
    {
        return $this->belongsTo(CompetitionEntry::class, 'entry_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'rank' => 'integer',
            'points' => 'decimal:4',
            'metrics' => 'array',
            'tiebreak_values' => 'array',
        ];
    }
}
