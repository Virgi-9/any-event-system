<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $stage_id
 */
#[Fillable(['stage_id', 'name'])]
class StageGroup extends Model
{
    /** @return BelongsTo<CompetitionStage, $this> */
    public function stage(): BelongsTo
    {
        return $this->belongsTo(CompetitionStage::class, 'stage_id');
    }

    /** @return HasMany<StageEntry, $this> */
    public function entries(): HasMany
    {
        return $this->hasMany(StageEntry::class, 'group_id');
    }

    /** @return HasMany<CompetitionMatch, $this> */
    public function matches(): HasMany
    {
        return $this->hasMany(CompetitionMatch::class, 'group_id');
    }
}
