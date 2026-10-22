<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\CompetitionStageFormat;
use App\Enums\CompetitionStageStatus;
use App\Models\Competition;
use App\Models\CompetitionStage;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateCompetitionStageAction
{
    /**
     * @param  array<string, mixed>  $configuration
     * @param  list<array{entry_id: int, seed?: int|null, group?: string|null}>  $entries
     */
    public function execute(
        Competition $competition,
        string $name,
        int $sequence,
        CompetitionStageFormat $format,
        array $configuration,
        array $entries,
    ): CompetitionStage {
        $this->validateInputs($sequence, $format, $configuration, $entries);

        return DB::transaction(function () use (
            $competition,
            $name,
            $sequence,
            $format,
            $configuration,
            $entries,
        ): CompetitionStage {
            $lockedCompetition = Competition::query()
                ->whereKey($competition->getKey())
                ->lockForUpdate()
                ->firstOrFail();
            $entryIds = array_column($entries, 'entry_id');
            $validEntryCount = $lockedCompetition->entries()->whereKey($entryIds)->count();

            if ($validEntryCount !== count($entryIds)) {
                throw ValidationException::withMessages([
                    'entries' => 'Every stage entry must belong to the competition.',
                ]);
            }

            $stage = CompetitionStage::query()->create([
                'competition_id' => $lockedCompetition->getKey(),
                'name' => $name,
                'sequence' => $sequence,
                'format' => $format,
                'configuration' => [
                    ...$configuration,
                    'draw_inputs' => $entries,
                ],
                'status' => CompetitionStageStatus::Draft,
            ]);
            $groups = collect($entries)
                ->pluck('group')
                ->filter(fn (mixed $group): bool => is_string($group) && $group !== '')
                ->unique()
                ->mapWithKeys(function (string $group) use ($stage): array {
                    $createdGroup = $stage->groups()->create(['name' => $group]);

                    return [$group => $createdGroup->getKey()];
                });

            foreach ($entries as $entry) {
                $group = $entry['group'] ?? null;
                $stage->entries()->create([
                    'group_id' => is_string($group) ? $groups->get($group) : null,
                    'entry_id' => $entry['entry_id'],
                    'seed' => $entry['seed'] ?? null,
                ]);
            }

            return $stage->load(['groups', 'entries']);
        });
    }

    /**
     * @param  array<string, mixed>  $configuration
     * @param  list<array{entry_id: int, seed?: int|null, group?: string|null}>  $entries
     */
    private function validateInputs(
        int $sequence,
        CompetitionStageFormat $format,
        array $configuration,
        array $entries,
    ): void {
        $minimumEntries = $format === CompetitionStageFormat::RankedPerformance ? 1 : 2;

        if ($sequence < 1 || ($entries === [] && $sequence === 1)
            || ($entries !== [] && count($entries) < $minimumEntries)) {
            throw ValidationException::withMessages([
                'stage' => "A first stage needs at least {$minimumEntries} entries; a later stage may wait empty for qualifiers.",
            ]);
        }

        $entryIds = array_column($entries, 'entry_id');

        if (count($entryIds) !== count(array_unique($entryIds))) {
            throw ValidationException::withMessages(['entries' => 'Stage entries must be unique.']);
        }

        $seeds = array_values(array_filter(
            array_column($entries, 'seed'),
            fn (mixed $seed): bool => $seed !== null,
        ));

        if (count($seeds) !== count(array_unique($seeds)) || collect($seeds)->contains(fn (int $seed): bool => $seed < 1)) {
            throw ValidationException::withMessages(['entries' => 'Seeds must be unique positive integers.']);
        }

        $seriesLength = $configuration['series_length'] ?? 1;

        if (! is_int($seriesLength) || $seriesLength < 1 || $seriesLength % 2 === 0) {
            throw ValidationException::withMessages([
                'configuration.series_length' => 'Series length must be a positive odd integer.',
            ]);
        }
    }
}
