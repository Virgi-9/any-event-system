<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\CompetitionStageFormat;
use App\Enums\CompetitionStageStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $competition_id
 * @property int $sequence
 * @property CompetitionStageFormat $format
 * @property array<string, mixed> $configuration
 * @property CompetitionStageStatus $status
 */
#[Fillable(['competition_id', 'name', 'sequence', 'format', 'configuration', 'status'])]
class CompetitionStage extends Model
{
    /** @return BelongsTo<Competition, $this> */
    public function competition(): BelongsTo
    {
        return $this->belongsTo(Competition::class);
    }

    /** @return HasMany<StageGroup, $this> */
    public function groups(): HasMany
    {
        return $this->hasMany(StageGroup::class, 'stage_id');
    }

    /** @return HasMany<StageEntry, $this> */
    public function entries(): HasMany
    {
        return $this->hasMany(StageEntry::class, 'stage_id');
    }

    /** @return HasMany<CompetitionMatch, $this> */
    public function matches(): HasMany
    {
        return $this->hasMany(CompetitionMatch::class, 'stage_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'sequence' => 'integer',
            'format' => CompetitionStageFormat::class,
            'configuration' => 'array',
            'status' => CompetitionStageStatus::class,
        ];
    }
}
