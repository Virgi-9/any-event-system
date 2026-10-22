<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Actions\Reports\ExportPublishedStandingsAction;
use App\Enums\ReportExportStatus;
use App\Models\ReportExport;
use App\Models\StandingSnapshot;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class GenerateStandingsExportJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public function __construct(public readonly int $reportId) {}

    public function handle(ExportPublishedStandingsAction $exportStandings): void
    {
        $report = DB::transaction(function (): ?ReportExport {
            $lockedReport = ReportExport::query()->whereKey($this->reportId)->lockForUpdate()->firstOrFail();

            if ($lockedReport->status !== ReportExportStatus::Queued) {
                return null;
            }

            if ($lockedReport->expires_at === null || $lockedReport->expires_at->isPast()) {
                $lockedReport->update(['status' => ReportExportStatus::Failed]);

                return null;
            }

            $lockedReport->update(['status' => ReportExportStatus::Processing]);

            return $lockedReport;
        });

        if ($report === null) {
            return;
        }

        try {
            $snapshot = StandingSnapshot::query()->findOrFail($report->filters['snapshot_id']);
            $competition = $snapshot->stage()->with('competition')->firstOrFail()->competition;

            if ($competition->event_id !== $report->event_id
                || ! $competition->officials()->where('user_id', $report->requested_by)->exists()) {
                throw new RuntimeException('The report requester is no longer authorized.');
            }

            $stream = fopen('php://temp', 'w+');

            if ($stream === false) {
                throw new RuntimeException('Unable to create the CSV stream.');
            }

            try {
                $exportStandings->execute($snapshot, $stream);
                rewind($stream);

                $path = 'reports/standings-'.$report->getKey().'.csv';

                if (! Storage::disk('local')->put($path, $stream)) {
                    throw new RuntimeException('Unable to store the CSV report.');
                }
            } finally {
                fclose($stream);
            }

            $report->update(['status' => ReportExportStatus::Ready, 'path' => $path]);
        } catch (Throwable $exception) {
            $report->update(['status' => ReportExportStatus::Failed]);

            throw $exception;
        }
    }

    public function failed(?Throwable $exception): void
    {
        ReportExport::query()
            ->whereKey($this->reportId)
            ->where('status', ReportExportStatus::Processing)
            ->update(['status' => ReportExportStatus::Failed]);
    }
}
