<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ResultSubmissionStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $match_id
 * @property int $revision
 * @property ResultSubmissionStatus $status
 * @property int $configuration_version
 * @property CarbonImmutable|null $reviewed_at
 */
#[Fillable([
    'match_id',
    'revision',
    'submitted_by_user_id',
    'submitted_by_participant_id',
    'status',
    'configuration_version',
    'reviewed_by',
    'reviewed_at',
    'reason',
    'exception_type',
    'exception_reason',
    'exception_payload',
])]
class ResultSubmission extends Model
{
    /** @return BelongsTo<CompetitionMatch, $this> */
    public function match(): BelongsTo
    {
        return $this->belongsTo(CompetitionMatch::class, 'match_id');
    }

    /** @return HasMany<ResultLine, $this> */
    public function lines(): HasMany
    {
        return $this->hasMany(ResultLine::class, 'submission_id');
    }

    /** @return HasMany<MatchResultConfirmation, $this> */
    public function confirmations(): HasMany
    {
        return $this->hasMany(MatchResultConfirmation::class, 'submission_id');
    }

    /** @return HasMany<Dispute, $this> */
    public function disputes(): HasMany
    {
        return $this->hasMany(Dispute::class, 'submission_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'revision' => 'integer',
            'status' => ResultSubmissionStatus::class,
            'configuration_version' => 'integer',
            'reviewed_at' => 'immutable_datetime',
            'exception_payload' => 'array',
        ];
    }
}
