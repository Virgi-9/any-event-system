<?php

declare(strict_types=1);

namespace App\Actions\Standings;

use App\Enums\CompetitionStageStatus;
use App\Enums\QualificationStatus;
use App\Models\CompetitionStage;
use App\Models\Qualification;
use App\Models\StandingSnapshot;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdvanceQualifiedTeamsAction
{
    public function __construct(private readonly PreviewQualificationAction $previewQualification) {}

    public function execute(Qualification $qualification, StandingSnapshot $snapshot): Qualification
    {
        return DB::transaction(function () use ($qualification, $snapshot): Qualification {
            $lockedQualification = Qualification::query()->whereKey($qualification->getKey())->lockForUpdate()->firstOrFail();
            $target = CompetitionStage::query()->whereKey($lockedQualification->to_stage_id)->lockForUpdate()->firstOrFail();
            $lockedSnapshot = StandingSnapshot::query()->whereKey($snapshot->getKey())->lockForUpdate()->firstOrFail();

            if ($target->status !== CompetitionStageStatus::Draft || $target->matches()->exists()) {
                throw ValidationException::withMessages(['stage' => 'Qualifiers can enter only a draft target stage without fixtures.']);
            }

            $rows = $this->previewQualification->execute($lockedQualification, $lockedSnapshot);

            foreach ($rows as $row) {
                if ($target->entries()->where('entry_id', $row->entry_id)->exists()) {
                    throw ValidationException::withMessages(['entry' => 'A qualifier is already assigned to the target stage.']);
                }

                $lockedQualification->entries()->create([
                    'entry_id' => $row->entry_id,
                    'standing_snapshot_id' => $lockedSnapshot->getKey(),
                    'reason' => 'Rank '.$row->rank.' in published standing generation '.$lockedSnapshot->generation,
                ]);
                $target->entries()->create(['entry_id' => $row->entry_id]);
            }

            $lockedQualification->update(['status' => QualificationStatus::Confirmed]);

            return $lockedQualification->load('entries');
        });
    }
}
