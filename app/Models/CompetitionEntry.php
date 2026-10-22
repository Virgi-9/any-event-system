<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\CompetitionEntryStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $competition_id
 * @property int|null $team_id
 * @property CompetitionEntryStatus $status
 * @property CarbonImmutable|null $locked_at
 */
#[Fillable([
    'competition_id',
    'team_id',
    'reference',
    'display_name',
    'seed',
    'status',
    'locked_at',
])]
class CompetitionEntry extends Model
{
    /** @return BelongsTo<Competition, $this> */
    public function competition(): BelongsTo
    {
        return $this->belongsTo(Competition::class);
    }

    /** @return BelongsTo<Team, $this> */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    /** @return HasMany<EntryMember, $this> */
    public function members(): HasMany
    {
        return $this->hasMany(EntryMember::class, 'entry_id');
    }

    /** @return HasMany<StageEntry, $this> */
    public function stageEntries(): HasMany
    {
        return $this->hasMany(StageEntry::class, 'entry_id');
    }

    /** @return HasMany<MatchSlot, $this> */
    public function matchSlots(): HasMany
    {
        return $this->hasMany(MatchSlot::class, 'entry_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'seed' => 'integer',
            'status' => CompetitionEntryStatus::class,
            'locked_at' => 'immutable_datetime',
        ];
    }
}
