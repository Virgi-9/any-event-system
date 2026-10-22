<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use Illuminate\Validation\ValidationException;

class PreviewMultiEntrantFixturesAction
{
    /**
     * @param  list<int>  $entryIds
     * @return list<array{reference: string, round_number: int, slots: list<array{entry_id: int, source_reference: null, is_bye: false}>}>
     */
    public function execute(array $entryIds, bool $allowSingleEntry = false): array
    {
        $minimumEntries = $allowSingleEntry ? 1 : 2;

        if (count($entryIds) < $minimumEntries || count($entryIds) !== count(array_unique($entryIds))) {
            throw ValidationException::withMessages([
                'entries' => "This fixture requires at least {$minimumEntries} unique entries.",
            ]);
        }

        return [[
            'reference' => 'R1-M1',
            'round_number' => 1,
            'slots' => array_map(
                fn (int $entryId): array => [
                    'entry_id' => $entryId,
                    'source_reference' => null,
                    'is_bye' => false,
                ],
                $entryIds,
            ),
        ]];
    }
}
