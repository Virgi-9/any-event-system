<?php

declare(strict_types=1);

namespace App\Actions\Reports;

use InvalidArgumentException;
use RuntimeException;

class ExportSanitizedReportAction
{
    /**
     * @param  list<string>  $headings
     * @param  iterable<array<array-key, scalar|null>>  $rows
     * @param  resource  $stream
     */
    public function execute(array $headings, iterable $rows, mixed $stream): void
    {
        if (! is_resource($stream) || get_resource_type($stream) !== 'stream') {
            throw new InvalidArgumentException('A writable stream is required for CSV export.');
        }

        if ($headings === []) {
            throw new InvalidArgumentException('At least one report heading is required.');
        }

        $this->writeRow($stream, $headings);

        foreach ($rows as $row) {
            if (count($row) !== count($headings)) {
                throw new InvalidArgumentException('Each report row must match the heading count.');
            }

            $this->writeRow($stream, array_values($row));
        }
    }

    /** @param resource $stream
     * @param  array<array-key, scalar|null>  $values
     */
    private function writeRow(mixed $stream, array $values): void
    {
        $cells = array_map(function (mixed $value): string {
            $text = $value === null ? '' : (string) $value;

            return preg_match('/^[\x00-\x20]*[=+\-@]/', $text) === 1 ? "'".$text : $text;
        }, $values);

        if (fputcsv($stream, $cells, ',', '"', '') === false) {
            throw new RuntimeException('Unable to write the CSV report.');
        }
    }
}
