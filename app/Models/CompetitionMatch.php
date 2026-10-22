<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\MatchStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $stage_id
 * @property int|null $group_id
 * @property int|null $venue_id
 * @property string $reference
 * @property int $round_number
 * @property CarbonImmutable|null $starts_at
 * @property CarbonImmutable|null $ends_at
 * @property MatchStatus $status
 * @property int $series_length
 * @property int $version
 * @property string|null $lobby_access
 */
#[Fillable([
    'stage_id',
    'group_id',
    'venue_id',
    'reference',
    'round_number',
    'starts_at',
    'ends_at',
    'status',
    'series_length',
    'version',
    'lobby_access',
])]
class CompetitionMatch extends Model
{
    protected $table = 'matches';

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

    /** @return HasMany<MatchSlot, $this> */
    public function slots(): HasMany
    {
        return $this->hasMany(MatchSlot::class, 'match_id');
    }

    /** @return HasMany<MatchGame, $this> */
    public function games(): HasMany
    {
        return $this->hasMany(MatchGame::class, 'match_id');
    }

    /** @return HasMany<ResultSubmission, $this> */
    public function resultSubmissions(): HasMany
    {
        return $this->hasMany(ResultSubmission::class, 'match_id');
    }

    /** @return HasMany<MatchResultConfirmation, $this> */
    public function resultConfirmations(): HasMany
    {
        return $this->hasMany(MatchResultConfirmation::class, 'match_id');
    }

    /** @return HasMany<Dispute, $this> */
    public function disputes(): HasMany
    {
        return $this->hasMany(Dispute::class, 'match_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'round_number' => 'integer',
            'starts_at' => 'immutable_datetime',
            'ends_at' => 'immutable_datetime',
            'status' => MatchStatus::class,
            'series_length' => 'integer',
            'version' => 'integer',
            'lobby_access' => 'encrypted',
        ];
    }
}
