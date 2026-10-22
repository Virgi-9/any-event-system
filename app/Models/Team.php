<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $event_id
 */
#[Fillable(['event_id', 'name', 'reference'])]
class Team extends Model
{
    /** @return HasMany<TeamMember, $this> */
    public function members(): HasMany
    {
        return $this->hasMany(TeamMember::class);
    }

    /** @return HasMany<CompetitionEntry, $this> */
    public function competitionEntries(): HasMany
    {
        return $this->hasMany(CompetitionEntry::class);
    }
}
