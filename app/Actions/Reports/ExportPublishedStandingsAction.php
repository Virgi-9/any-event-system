<?php

declare(strict_types=1);

namespace App\Actions\Reports;

use App\Models\StandingSnapshot;
use Illuminate\Validation\ValidationException;

class ExportPublishedStandingsAction
{
    public function __construct(private readonly ExportSanitizedReportAction $exportCsv) {}

    /** @param resource $stream */
    public function execute(StandingSnapshot $snapshot, mixed $stream): void
    {
        $publishedSnapshot = StandingSnapshot::query()->whereKey($snapshot->getKey())->firstOrFail();

        if ($publishedSnapshot->published_at === null) {
            throw ValidationException::withMessages(['snapshot' => 'Only published standings can be exported.']);
        }

        $rows = $publishedSnapshot->rows()
            ->with('entry')
            ->orderBy('rank')
            ->orderBy('id')
            ->get()
            ->map(fn ($row): array => [
                $row->rank,
                $row->entry->reference,
                $row->entry->display_name,
                $row->points,
            ]);

        $this->exportCsv->execute(['Rank', 'Entry reference', 'Entry name', 'Points'], $rows, $stream);
    }
}
