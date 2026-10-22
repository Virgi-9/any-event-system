<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\CompetitionEntryType;
use App\Enums\CompetitionStatus;
use App\Enums\CompetitionVisibility;
use App\Models\Competition;
use App\Models\CompetitionPreset;
use DateTimeInterface;
use Illuminate\Support\Facades\DB;

class CreateCompetitionFromPresetAction
{
    public function __construct(
        private readonly ValidateCompetitionPresetConfigurationAction $validateConfiguration,
    ) {}

    public function execute(
        CompetitionPreset $preset,
        int $eventId,
        string $name,
        string $gameLabel,
        CompetitionStatus $status,
        CompetitionVisibility $visibility,
        ?DateTimeInterface $rosterDeadline = null,
        bool $rosterEditEnabled = false,
        bool $captainSubmissionEnabled = false,
        bool $captainDisputesEnabled = false,
    ): Competition {
        return DB::transaction(function () use (
            $preset,
            $eventId,
            $name,
            $gameLabel,
            $status,
            $visibility,
            $rosterDeadline,
            $rosterEditEnabled,
            $captainSubmissionEnabled,
            $captainDisputesEnabled,
        ): Competition {
            $lockedPreset = CompetitionPreset::query()
                ->whereKey($preset->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            $configuration = $this->validateConfiguration->execute(
                $lockedPreset->model,
                $lockedPreset->configuration,
            );
            $entryType = CompetitionEntryType::from($configuration['entry_type']);

            return Competition::query()->create([
                'event_id' => $eventId,
                'preset_id' => $lockedPreset->getKey(),
                'name' => $name,
                'game_label' => $gameLabel,
                'model' => $lockedPreset->model,
                'entry_type' => $entryType,
                'configuration_version' => $lockedPreset->version,
                'configuration_snapshot' => [
                    ...$configuration,
                    'preset_version' => $lockedPreset->version,
                ],
                'status' => $status,
                'visibility' => $visibility,
                'roster_deadline' => $rosterDeadline,
                'roster_edit_enabled' => $rosterEditEnabled,
                'captain_submission_enabled' => $captainSubmissionEnabled,
                'captain_disputes_enabled' => $captainDisputesEnabled,
            ]);
        });
    }
}
