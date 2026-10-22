<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\MatchStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $match_id
 * @property int $sequence
 * @property MatchStatus $status
 */
#[Fillable(['match_id', 'sequence', 'label', 'status'])]
class MatchGame extends Model
{
    /** @return BelongsTo<CompetitionMatch, $this> */
    public function match(): BelongsTo
    {
        return $this->belongsTo(CompetitionMatch::class, 'match_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'sequence' => 'integer',
            'status' => MatchStatus::class,
        ];
    }
}
