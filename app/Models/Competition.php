<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\CompetitionEntryType;
use App\Enums\CompetitionModel;
use App\Enums\CompetitionStatus;
use App\Enums\CompetitionVisibility;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $event_id
 * @property int|null $preset_id
 * @property CompetitionModel $model
 * @property CompetitionEntryType $entry_type
 * @property int $configuration_version
 * @property array<string, mixed> $configuration_snapshot
 * @property CompetitionStatus $status
 * @property CompetitionVisibility $visibility
 * @property CarbonImmutable|null $roster_deadline
 * @property bool $roster_edit_enabled
 * @property bool $captain_submission_enabled
 * @property bool $captain_disputes_enabled
 */
#[Fillable([
    'event_id',
    'preset_id',
    'name',
    'game_label',
    'model',
    'entry_type',
    'configuration_version',
    'configuration_snapshot',
    'status',
    'visibility',
    'roster_deadline',
    'roster_edit_enabled',
    'captain_submission_enabled',
    'captain_disputes_enabled',
    'fixtures_published_at',
    'bracket_published_at',
])]
class Competition extends Model
{
    /** @return BelongsTo<CompetitionPreset, $this> */
    public function preset(): BelongsTo
    {
        return $this->belongsTo(CompetitionPreset::class, 'preset_id');
    }

    /** @return BelongsTo<Event, $this> */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /** @return HasMany<CompetitionOfficial, $this> */
    public function officials(): HasMany
    {
        return $this->hasMany(CompetitionOfficial::class);
    }

    /** @return HasMany<CompetitionEntry, $this> */
    public function entries(): HasMany
    {
        return $this->hasMany(CompetitionEntry::class);
    }

    /** @return HasMany<CompetitionStage, $this> */
    public function stages(): HasMany
    {
        return $this->hasMany(CompetitionStage::class);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'model' => CompetitionModel::class,
            'entry_type' => CompetitionEntryType::class,
            'status' => CompetitionStatus::class,
            'visibility' => CompetitionVisibility::class,
            'configuration_version' => 'integer',
            'configuration_snapshot' => 'array',
            'roster_deadline' => 'immutable_datetime',
            'roster_edit_enabled' => 'boolean',
            'captain_submission_enabled' => 'boolean',
            'captain_disputes_enabled' => 'boolean',
            'fixtures_published_at' => 'immutable_datetime',
            'bracket_published_at' => 'immutable_datetime',
        ];
    }
}
