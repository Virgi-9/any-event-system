<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use Illuminate\Validation\ValidationException;

class ValidateAndScoreResultMetricsAction
{
    private const int POINT_SCALE = 10_000;

    private const int MAX_POINTS_SCALED = 9_999_999_999_999_999;

    /**
     * @param  array<string, int|float|string>  $values
     * @param  array<string, mixed>  $rules
     * @return array<string, int|float|string>
     */
    public function validate(array $values, array $rules): array
    {
        if ($rules === [] || array_diff(array_keys($values), array_keys($rules)) !== [] || array_diff(array_keys($rules), array_keys($values)) !== []) {
            throw ValidationException::withMessages(['metrics' => 'Result metrics must match the configured metric keys.']);
        }

        foreach ($rules as $key => $rule) {
            $value = $values[$key];
            $type = is_array($rule) ? ($rule['type'] ?? null) : null;

            if (! is_numeric($value) || ! in_array($type, ['integer', 'decimal', 'number'], true)) {
                throw ValidationException::withMessages(["metrics.{$key}" => 'The metric value or configured type is invalid.']);
            }

            if ($type === 'integer' && (float) $value !== floor((float) $value)) {
                throw ValidationException::withMessages(["metrics.{$key}" => 'This metric must be an integer.']);
            }

            if ((isset($rule['minimum']) && (float) $value < (float) $rule['minimum'])
                || (isset($rule['maximum']) && (float) $value > (float) $rule['maximum'])) {
                throw ValidationException::withMessages(["metrics.{$key}" => 'The metric is outside its configured bounds.']);
            }
        }

        return $values;
    }

    /**
     * @param  array<string, int|float|string>  $metrics
     * @param  array<string, mixed>  $scoring
     */
    public function points(array $metrics, array $scoring): string
    {
        $points = 0;
        $placement = $metrics['placement'] ?? null;
        $placementPoints = $scoring['placement_points'] ?? [];

        if ($placement !== null && is_array($placementPoints)) {
            $placementPointsValue = $placementPoints[(string) $placement] ?? $scoring['unlisted_placement_points'] ?? 0;

            if (! is_numeric($placementPointsValue)) {
                throw ValidationException::withMessages(['scoring' => 'Configured placement points must be numeric.']);
            }

            $points = $this->addPoints($points, $this->toScaledPoints($placementPointsValue));
        }

        $multipliers = $scoring['metric_multipliers'] ?? [];

        if (! is_array($multipliers) || array_diff(array_keys($multipliers), array_keys($metrics)) !== []) {
            throw ValidationException::withMessages(['scoring' => 'Metric multipliers must reference configured metrics.']);
        }

        foreach ($multipliers as $metric => $multiplier) {
            if (! is_numeric($multiplier)) {
                throw ValidationException::withMessages(['scoring' => 'Metric multipliers must be numeric.']);
            }

            $product = $this->multiplyPoints(
                $this->toScaledPoints($metrics[$metric]),
                $this->toScaledPoints($multiplier),
            );
            $points = $this->addPoints($points, $product);
        }

        return $this->formatPoints($points);
    }

    private function toScaledPoints(int|float|string $value): int
    {
        $decimal = is_float($value) ? number_format($value, 4, '.', '') : (string) $value;

        if (! preg_match('/^(-?)(\d+)(?:\.(\d{1,4}))?$/D', $decimal, $parts)) {
            throw ValidationException::withMessages(['scoring' => 'Scoring values must use at most four decimal places.']);
        }

        $whole = (int) $parts[2];
        $fraction = (int) str_pad($parts[3] ?? '', 4, '0');

        if ($whole > intdiv(self::MAX_POINTS_SCALED - $fraction, self::POINT_SCALE)) {
            throw ValidationException::withMessages(['scoring' => 'A scoring value exceeds the supported fixed-point range.']);
        }

        $scaled = ($whole * self::POINT_SCALE) + $fraction;

        return $parts[1] === '-' ? -$scaled : $scaled;
    }

    private function multiplyPoints(int $left, int $right): int
    {
        if ($right !== 0 && abs($left) > intdiv(PHP_INT_MAX, abs($right))) {
            throw ValidationException::withMessages(['scoring' => 'The score calculation exceeds the supported range.']);
        }

        $product = $left * $right;
        $absolute = abs($product);
        $scaled = intdiv($absolute, self::POINT_SCALE);

        if ($absolute % self::POINT_SCALE >= intdiv(self::POINT_SCALE, 2)) {
            $scaled++;
        }

        return $product < 0 ? -$scaled : $scaled;
    }

    private function addPoints(int $current, int $addition): int
    {
        $total = $current + $addition;

        if (abs($total) > self::MAX_POINTS_SCALED) {
            throw ValidationException::withMessages(['scoring' => 'The calculated points exceed DECIMAL(16,4).']);
        }

        return $total;
    }

    private function formatPoints(int $scaled): string
    {
        $absolute = abs($scaled);
        $sign = $scaled < 0 ? '-' : '';
        $whole = intdiv($absolute, self::POINT_SCALE);
        $fraction = str_pad((string) ($absolute % self::POINT_SCALE), 4, '0', STR_PAD_LEFT);

        return "{$sign}{$whole}.{$fraction}";
    }
}
