<?php

declare(strict_types=1);

namespace App\Actions\Standings;

use App\Models\ResultLine;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class StandingTiebreakerHelper
{
    /**
     * @param  array<int|string, Collection<int, ResultLine>>  $lines
     * @return array<int, 'win'|'draw'|'loss'>
     */
    public static function headToHeadOutcomes(array $lines): array
    {
        if (count($lines) !== 2) {
            throw ValidationException::withMessages(['match' => 'Head-to-head standings require two entries.']);
        }

        $wins = [];

        foreach ($lines as $entryId => $entryLines) {
            $wins[(int) $entryId] = $entryLines->where('outcome', 'win')->count();
        }

        $entryIds = array_keys($wins);
        $first = $entryIds[0];
        $second = $entryIds[1];

        if ($wins[$first] === $wins[$second]) {
            return [$first => 'draw', $second => 'draw'];
        }

        return $wins[$first] > $wins[$second]
            ? [$first => 'win', $second => 'loss']
            : [$first => 'loss', $second => 'win'];
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     * @param  list<array{metric: string, order: string}>  $earlierRules
     * @param  list<array<int, 'win'|'draw'|'loss'>>  $matches
     * @param  array{win: int|float|string, draw: int|float|string, loss: int|float|string}  $outcomePoints
     */
    public static function applyHeadToHeadTiebreak(array &$rows, array $earlierRules, array $matches, array $outcomePoints): void
    {
        $groups = [];

        foreach ($rows as $index => $row) {
            $key = json_encode(array_map(fn (array $rule): int|float => self::value($row, $rule['metric']), $earlierRules), JSON_THROW_ON_ERROR);
            $groups[$key][] = $index;
        }

        foreach ($groups as $indexes) {
            $entryIds = array_map(fn (int $index): int => $rows[$index]['entry_id'], $indexes);
            $miniPoints = array_fill_keys($entryIds, 0);

            foreach ($matches as $outcomes) {
                if (array_diff(array_keys($outcomes), $entryIds) !== []) {
                    continue;
                }

                foreach ($outcomes as $entryId => $outcome) {
                    $miniPoints[$entryId] += self::scaled((string) $outcomePoints[$outcome]);
                }
            }

            foreach ($indexes as $index) {
                $rows[$index]['metrics']['head_to_head'] = $miniPoints[$rows[$index]['entry_id']];
            }
        }
    }

    /** @param list<int|float> $values */
    public static function aggregate(array $values, string $method, string $order): int|float
    {
        if ($values === []) {
            return 0;
        }

        return match ($method) {
            'sum' => array_sum($values),
            'best' => $order === 'asc' ? min($values) : max($values),
            'average' => array_sum($values) / count($values),
            default => throw ValidationException::withMessages(['scoring' => 'Unsupported aggregation method.']),
        };
    }

    /**
     * @param  array<string, mixed>  $left
     * @param  array<string, mixed>  $right
     * @param  list<array{metric: string, order: string}>  $tiebreakers
     */
    public static function compare(array $left, array $right, array $tiebreakers): int
    {
        foreach ($tiebreakers as $rule) {
            $comparison = self::value($left, $rule['metric']) <=> self::value($right, $rule['metric']);

            if ($comparison !== 0) {
                return $rule['order'] === 'asc' ? $comparison : -$comparison;
            }
        }

        return 0;
    }

    /** @param array<string, mixed> $row */
    public static function value(array $row, string $metric): int|float
    {
        return $metric === 'points' ? $row['points_scaled'] : ($row['metrics'][$metric] ?? 0);
    }

    public static function scaled(string $value): int
    {
        if (! preg_match('/^(-?)(\d+)(?:\.(\d{1,4}))?$/D', $value, $parts)) {
            throw ValidationException::withMessages(['points' => 'Points must use at most four decimal places.']);
        }

        $scaled = ((int) $parts[2] * 10000) + (int) str_pad($parts[3] ?? '', 4, '0');

        return $parts[1] === '-' ? -$scaled : $scaled;
    }

    public static function format(int|float $scaled): string
    {
        $scaled = (int) round($scaled);

        if (abs($scaled) > 9_999_999_999_999_999) {
            throw ValidationException::withMessages(['points' => 'Standing points exceed DECIMAL(16,4).']);
        }

        $absolute = abs($scaled);
        $whole = intdiv($absolute, 10000);
        $fraction = str_pad((string) ($absolute % 10000), 4, '0', STR_PAD_LEFT);

        return ($scaled < 0 ? '-' : '').$whole.'.'.$fraction;
    }
}
