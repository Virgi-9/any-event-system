<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\DisputeStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $match_id
 * @property int|null $submission_id
 * @property int|null $raised_by_user_id
 * @property int|null $raised_by_participant_id
 * @property string $description
 * @property DisputeStatus $status
 * @property string|null $resolution
 * @property int|null $resolved_by
 * @property CarbonImmutable|null $resolved_at
 */
#[Fillable([
    'match_id',
    'submission_id',
    'raised_by_user_id',
    'raised_by_participant_id',
    'description',
    'status',
    'resolution',
    'resolved_by',
    'resolved_at',
])]
class Dispute extends Model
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
            'status' => DisputeStatus::class,
            'resolved_at' => 'immutable_datetime',
        ];
    }
}
