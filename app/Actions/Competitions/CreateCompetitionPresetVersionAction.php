<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\CompetitionModel;
use App\Models\CompetitionPreset;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateCompetitionPresetVersionAction
{
    public function __construct(
        private readonly ValidateCompetitionPresetConfigurationAction $validateConfiguration,
    ) {}

    /** @param array<string, mixed> $configuration */
    public function execute(
        string $name,
        CompetitionModel $model,
        array $configuration,
        int $createdBy,
    ): CompetitionPreset {
        $validatedConfiguration = $this->validateConfiguration->execute($model, $configuration);

        return DB::transaction(function () use (
            $name,
            $model,
            $validatedConfiguration,
            $createdBy,
        ): CompetitionPreset {
            $latestVersion = CompetitionPreset::query()
                ->where('name', $name)
                ->orderByDesc('version')
                ->lockForUpdate()
                ->first();

            $nextVersion = 1;

            if ($latestVersion !== null) {
                if ($latestVersion->model !== $model) {
                    throw ValidationException::withMessages([
                        'model' => 'A new preset version must retain the existing competition model.',
                    ]);
                }

                $nextVersion = $latestVersion->version + 1;
            }

            return CompetitionPreset::query()->create([
                'name' => $name,
                'version' => $nextVersion,
                'model' => $model,
                'configuration' => $validatedConfiguration,
                'created_by' => $createdBy,
            ]);
        });
    }
}
