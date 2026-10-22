<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use Illuminate\Validation\ValidationException;

class PreviewSingleEliminationBracketAction
{
    /**
     * @param  list<int>  $entryIds
     * @return list<array{reference: string, round_number: int, slots: list<array{entry_id: int|null, source_reference: string|null, is_bye: bool}>}>
     */
    public function execute(array $entryIds): array
    {
        if (count($entryIds) < 2 || count($entryIds) !== count(array_unique($entryIds))) {
            throw ValidationException::withMessages([
                'entries' => 'A bracket requires at least two unique entries.',
            ]);
        }

        $bracketSize = 1;

        while ($bracketSize < count($entryIds)) {
            $bracketSize *= 2;
        }

        $positions = array_pad($entryIds, $bracketSize, null);
        $matches = [];
        $previousRoundReferences = [];
        $firstRoundMatchCount = intdiv($bracketSize, 2);

        for ($index = 0; $index < $firstRoundMatchCount; $index++) {
            $reference = 'R1-M'.($index + 1);
            $firstEntry = $positions[$index];
            $secondEntry = $positions[$bracketSize - 1 - $index];
            $matches[] = [
                'reference' => $reference,
                'round_number' => 1,
                'slots' => [
                    $this->entrySlot($firstEntry),
                    $this->entrySlot($secondEntry),
                ],
            ];
            $previousRoundReferences[] = $reference;
        }

        $roundNumber = 2;

        while (count($previousRoundReferences) > 1) {
            $nextRoundReferences = [];

            foreach (array_chunk($previousRoundReferences, 2) as $index => $sources) {
                $reference = "R{$roundNumber}-M".($index + 1);
                $matches[] = [
                    'reference' => $reference,
                    'round_number' => $roundNumber,
                    'slots' => [
                        $this->sourceSlot($sources[0]),
                        $this->sourceSlot($sources[1]),
                    ],
                ];
                $nextRoundReferences[] = $reference;
            }

            $previousRoundReferences = $nextRoundReferences;
            $roundNumber++;
        }

        return $matches;
    }

    /** @return array{entry_id: int|null, source_reference: null, is_bye: bool} */
    private function entrySlot(?int $entryId): array
    {
        return [
            'entry_id' => $entryId,
            'source_reference' => null,
            'is_bye' => $entryId === null,
        ];
    }

    /** @return array{entry_id: null, source_reference: string, is_bye: false} */
    private function sourceSlot(string $sourceReference): array
    {
        return [
            'entry_id' => null,
            'source_reference' => $sourceReference,
            'is_bye' => false,
        ];
    }
}
