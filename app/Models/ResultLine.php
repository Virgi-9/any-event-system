<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $submission_id
 * @property int $game_id
 * @property int $entry_id
 * @property array<string, int|float|string> $metrics
 * @property string|null $points
 * @property int|null $placement
 * @property string|null $outcome
 */
#[Fillable(['submission_id', 'game_id', 'entry_id', 'metrics', 'points', 'placement', 'outcome'])]
class ResultLine extends Model
{
    /** @return BelongsTo<ResultSubmission, $this> */
    public function submission(): BelongsTo
    {
        return $this->belongsTo(ResultSubmission::class, 'submission_id');
    }

    /** @return BelongsTo<MatchGame, $this> */
    public function game(): BelongsTo
    {
        return $this->belongsTo(MatchGame::class, 'game_id');
    }

    /** @return BelongsTo<CompetitionEntry, $this> */
    public function entry(): BelongsTo
    {
        return $this->belongsTo(CompetitionEntry::class, 'entry_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'metrics' => 'array',
            'placement' => 'integer',
        ];
    }
}
