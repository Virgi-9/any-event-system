<?php

declare(strict_types=1);

namespace App\Actions\Standings;

use App\Enums\QualificationStatus;
use App\Models\CompetitionStage;
use App\Models\Qualification;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateQualificationAction
{
    public function execute(
        CompetitionStage $fromStage,
        CompetitionStage $toStage,
        int $topN,
        ?int $fromGroupId = null,
    ): Qualification {
        if ($topN < 1) {
            throw ValidationException::withMessages(['rule' => 'Top-N must be positive.']);
        }

        return DB::transaction(function () use ($fromStage, $toStage, $topN, $fromGroupId): Qualification {
            $source = CompetitionStage::query()->whereKey($fromStage->getKey())->lockForUpdate()->firstOrFail();
            $target = CompetitionStage::query()->whereKey($toStage->getKey())->lockForUpdate()->firstOrFail();

            if ($source->competition_id !== $target->competition_id || $source->sequence >= $target->sequence) {
                throw ValidationException::withMessages(['stage' => 'Qualification stages must belong to one competition and progress forward.']);
            }

            if ($fromGroupId !== null && ! $source->groups()->whereKey($fromGroupId)->exists()) {
                throw ValidationException::withMessages(['group' => 'The source group does not belong to this stage.']);
            }

            return Qualification::query()->create([
                'from_stage_id' => $source->getKey(),
                'to_stage_id' => $target->getKey(),
                'from_group_id' => $fromGroupId,
                'rule' => ['type' => 'top_n', 'count' => $topN],
                'status' => QualificationStatus::Draft,
            ]);
        });
    }
}
