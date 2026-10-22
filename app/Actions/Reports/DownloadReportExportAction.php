<?php

declare(strict_types=1);

namespace App\Actions\Reports;

use App\Enums\ReportExportStatus;
use App\Models\ReportExport;
use App\Models\StandingSnapshot;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DownloadReportExportAction
{
    public function execute(ReportExport $report, int $requesterUserId): StreamedResponse
    {
        $currentReport = ReportExport::query()->whereKey($report->getKey())->firstOrFail();

        if ($currentReport->requested_by !== $requesterUserId
            || $currentReport->kind !== 'standings'
            || $currentReport->status !== ReportExportStatus::Ready
            || $currentReport->expires_at === null
            || $currentReport->expires_at->isPast()
            || $currentReport->path === null) {
            throw ValidationException::withMessages(['report' => 'This report is not available for download.']);
        }

        $snapshot = StandingSnapshot::query()->findOrFail($currentReport->filters['snapshot_id']);
        $competition = $snapshot->stage()->with('competition')->firstOrFail()->competition;

        if ($competition->event_id !== $currentReport->event_id
            || ! $competition->officials()->where('user_id', $requesterUserId)->exists()
            || ! Storage::disk('local')->exists($currentReport->path)) {
            throw ValidationException::withMessages(['report' => 'This report is not available for download.']);
        }

        return Storage::disk('local')->download(
            $currentReport->path,
            'standings-'.$currentReport->getKey().'.csv',
            ['Content-Type' => 'text/csv; charset=UTF-8', 'Cache-Control' => 'private, no-store'],
        );
    }
}
