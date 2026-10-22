<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\DisputeStatus;
use App\Models\CompetitionMatch;
use App\Models\Dispute;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StartDisputeReviewAction
{
    public function execute(Dispute $dispute, int $officialUserId): Dispute
    {
        return DB::transaction(function () use ($dispute, $officialUserId): Dispute {
            $lockedMatch = CompetitionMatch::query()->whereKey($dispute->match_id)->lockForUpdate()->firstOrFail();
            $lockedDispute = Dispute::query()->whereKey($dispute->getKey())->lockForUpdate()->firstOrFail();
            $competition = $lockedMatch->stage()->with('competition')->firstOrFail()->competition;

            if (! $competition->officials()->where('user_id', $officialUserId)->exists()) {
                throw ValidationException::withMessages(['actor' => 'Only an assigned competition official may review this dispute.']);
            }

            if ($lockedDispute->status !== DisputeStatus::Open) {
                throw ValidationException::withMessages(['dispute' => 'Only an open dispute can enter review.']);
            }

            $lockedDispute->update(['status' => DisputeStatus::InReview]);

            return $lockedDispute;
        });
    }
}
