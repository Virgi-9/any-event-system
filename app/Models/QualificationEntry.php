<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $qualification_id
 * @property int $entry_id
 * @property int|null $standing_snapshot_id
 */
#[Fillable(['qualification_id', 'entry_id', 'standing_snapshot_id', 'reason'])]
class QualificationEntry extends Model
{
    /** @return BelongsTo<Qualification, $this> */
    public function qualification(): BelongsTo
    {
        return $this->belongsTo(Qualification::class);
    }

    /** @return BelongsTo<CompetitionEntry, $this> */
    public function entry(): BelongsTo
    {
        return $this->belongsTo(CompetitionEntry::class, 'entry_id');
    }

    /** @return BelongsTo<StandingSnapshot, $this> */
    public function standingSnapshot(): BelongsTo
    {
        return $this->belongsTo(StandingSnapshot::class, 'standing_snapshot_id');
    }
}
