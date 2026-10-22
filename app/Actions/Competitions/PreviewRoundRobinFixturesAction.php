<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use Illuminate\Validation\ValidationException;

class PreviewRoundRobinFixturesAction
{
    /**
     * @param  list<int>  $entryIds
     * @return list<array{reference: string, round_number: int, slots: list<array{entry_id: int|null, source_reference: null, is_bye: bool}>}>
     */
    public function execute(array $entryIds): array
    {
        if (count($entryIds) < 2 || count($entryIds) !== count(array_unique($entryIds))) {
            throw ValidationException::withMessages([
                'entries' => 'Round robin requires at least two unique entries.',
            ]);
        }

        $rotation = $entryIds;

        if (count($rotation) % 2 !== 0) {
            $rotation[] = null;
        }

        $entrantCount = count($rotation);
        $fixtures = [];

        for ($round = 1; $round < $entrantCount; $round++) {
            for ($index = 0; $index < intdiv($entrantCount, 2); $index++) {
                $firstEntry = $rotation[$index];
                $secondEntry = $rotation[$entrantCount - 1 - $index];
                $fixtures[] = [
                    'reference' => "R{$round}-M".($index + 1),
                    'round_number' => $round,
                    'slots' => [
                        $this->entrySlot($firstEntry),
                        $this->entrySlot($secondEntry),
                    ],
                ];
            }

            $fixedEntry = array_shift($rotation);
            $lastEntry = array_pop($rotation);
            array_unshift($rotation, $lastEntry);
            array_unshift($rotation, $fixedEntry);
        }

        return $fixtures;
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
}
