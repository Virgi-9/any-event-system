<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $stage_id
 * @property int|null $group_id
 * @property int $entry_id
 * @property int|null $seed
 */
#[Fillable(['stage_id', 'group_id', 'entry_id', 'seed'])]
class StageEntry extends Model
{
    /** @return BelongsTo<CompetitionStage, $this> */
    public function stage(): BelongsTo
    {
        return $this->belongsTo(CompetitionStage::class, 'stage_id');
    }

    /** @return BelongsTo<StageGroup, $this> */
    public function group(): BelongsTo
    {
        return $this->belongsTo(StageGroup::class, 'group_id');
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
            'seed' => 'integer',
        ];
    }
}
