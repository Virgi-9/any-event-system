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
 * @property int|null $group_id
 * @property int $generation
 * @property string $scope_key
 * @property list<array{match_id: int, confirmation_id: int, submission_id: int, revision: int}> $source_revisions
 */
#[Fillable(['stage_id', 'group_id', 'generation', 'scope_key', 'source_revisions', 'published_at'])]
class StandingSnapshot extends Model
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

    /** @return HasMany<StandingRow, $this> */
    public function rows(): HasMany
    {
        return $this->hasMany(StandingRow::class, 'snapshot_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'generation' => 'integer',
            'source_revisions' => 'array',
            'published_at' => 'immutable_datetime',
        ];
    }
}
