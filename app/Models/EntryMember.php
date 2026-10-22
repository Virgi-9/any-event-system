<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\RosterMemberRole;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['entry_id', 'event_participant_id', 'role', 'game_identity'])]
class EntryMember extends Model
{
    /** @return BelongsTo<CompetitionEntry, $this> */
    public function entry(): BelongsTo
    {
        return $this->belongsTo(CompetitionEntry::class, 'entry_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'role' => RosterMemberRole::class,
            'game_identity' => 'array',
        ];
    }
}
