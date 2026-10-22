<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\MatchSlotSourceOutcome;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $match_id
 * @property int $slot_number
 * @property int|null $entry_id
 * @property int|null $source_match_id
 * @property int|null $source_stage_id
 * @property int|null $source_group_id
 * @property MatchSlotSourceOutcome|null $source_outcome
 * @property int|null $source_rank
 * @property bool $is_bye
 */
#[Fillable([
    'match_id',
    'slot_number',
    'entry_id',
    'source_match_id',
    'source_stage_id',
    'source_group_id',
    'source_outcome',
    'source_rank',
    'is_bye',
])]
class MatchSlot extends Model
{
    /** @return BelongsTo<CompetitionMatch, $this> */
    public function match(): BelongsTo
    {
        return $this->belongsTo(CompetitionMatch::class, 'match_id');
    }

    /** @return BelongsTo<CompetitionEntry, $this> */
    public function entry(): BelongsTo
    {
        return $this->belongsTo(CompetitionEntry::class, 'entry_id');
    }

    /** @return BelongsTo<CompetitionMatch, $this> */
    public function sourceMatch(): BelongsTo
    {
        return $this->belongsTo(CompetitionMatch::class, 'source_match_id');
    }

    /** @return BelongsTo<CompetitionStage, $this> */
    public function sourceStage(): BelongsTo
    {
        return $this->belongsTo(CompetitionStage::class, 'source_stage_id');
    }

    /** @return BelongsTo<StageGroup, $this> */
    public function sourceGroup(): BelongsTo
    {
        return $this->belongsTo(StageGroup::class, 'source_group_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'slot_number' => 'integer',
            'source_outcome' => MatchSlotSourceOutcome::class,
            'source_rank' => 'integer',
            'is_bye' => 'boolean',
        ];
    }
}
