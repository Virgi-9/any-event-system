<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\DisputeStatus;
use App\Models\CompetitionMatch;
use App\Models\Dispute;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ResolveDisputeAction
{
    public function execute(Dispute $dispute, int $officialUserId, DisputeStatus $decision, string $reason): Dispute
    {
        if (! in_array($decision, [DisputeStatus::Resolved, DisputeStatus::Rejected], true)) {
            throw ValidationException::withMessages(['decision' => 'A dispute must be resolved or rejected.']);
        }

        if (trim($reason) === '') {
            throw ValidationException::withMessages(['reason' => 'A resolution reason is required.']);
        }

        return DB::transaction(function () use ($dispute, $officialUserId, $decision, $reason): Dispute {
            $lockedMatch = CompetitionMatch::query()->whereKey($dispute->match_id)->lockForUpdate()->firstOrFail();
            $lockedDispute = Dispute::query()->whereKey($dispute->getKey())->lockForUpdate()->firstOrFail();
            $competition = $lockedMatch->stage()->with('competition')->firstOrFail()->competition;

            if (! $competition->officials()->where('user_id', $officialUserId)->exists()) {
                throw ValidationException::withMessages(['actor' => 'Only an assigned competition official may resolve this dispute.']);
            }

            if (! in_array($lockedDispute->status, [DisputeStatus::Open, DisputeStatus::InReview], true)) {
                throw ValidationException::withMessages(['dispute' => 'This dispute has already been decided.']);
            }

            $lockedDispute->update([
                'status' => $decision,
                'resolution' => trim($reason),
                'resolved_by' => $officialUserId,
                'resolved_at' => now('UTC'),
            ]);

            return $lockedDispute;
        });
    }
}
