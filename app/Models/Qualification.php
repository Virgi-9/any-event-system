<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\QualificationStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $from_stage_id
 * @property int $to_stage_id
 * @property int|null $from_group_id
 * @property array<string, mixed> $rule
 * @property QualificationStatus $status
 */
#[Fillable(['from_stage_id', 'to_stage_id', 'from_group_id', 'rule', 'status'])]
class Qualification extends Model
{
    /** @return BelongsTo<CompetitionStage, $this> */
    public function fromStage(): BelongsTo
    {
        return $this->belongsTo(CompetitionStage::class, 'from_stage_id');
    }

    /** @return BelongsTo<CompetitionStage, $this> */
    public function toStage(): BelongsTo
    {
        return $this->belongsTo(CompetitionStage::class, 'to_stage_id');
    }

    /** @return BelongsTo<StageGroup, $this> */
    public function fromGroup(): BelongsTo
    {
        return $this->belongsTo(StageGroup::class, 'from_group_id');
    }

    /** @return HasMany<QualificationEntry, $this> */
    public function entries(): HasMany
    {
        return $this->hasMany(QualificationEntry::class);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['rule' => 'array', 'status' => QualificationStatus::class];
    }
}
