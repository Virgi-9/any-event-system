<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $match_id
 * @property int $submission_id
 * @property int $confirmed_by
 * @property CarbonImmutable $confirmed_at
 * @property CarbonImmutable|null $superseded_at
 */
#[Fillable(['match_id', 'submission_id', 'confirmed_by', 'confirmed_at', 'superseded_at', 'reason'])]
class MatchResultConfirmation extends Model
{
    /** @return BelongsTo<CompetitionMatch, $this> */
    public function match(): BelongsTo
    {
        return $this->belongsTo(CompetitionMatch::class, 'match_id');
    }

    /** @return BelongsTo<ResultSubmission, $this> */
    public function submission(): BelongsTo
    {
        return $this->belongsTo(ResultSubmission::class, 'submission_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'confirmed_at' => 'immutable_datetime',
            'superseded_at' => 'immutable_datetime',
        ];
    }
}
