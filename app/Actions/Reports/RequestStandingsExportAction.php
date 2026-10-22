<?php

declare(strict_types=1);

namespace App\Actions\Reports;

use App\Enums\ReportExportStatus;
use App\Jobs\GenerateStandingsExportJob;
use App\Models\ReportExport;
use App\Models\StandingSnapshot;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RequestStandingsExportAction
{
    public function execute(StandingSnapshot $snapshot, int $requesterUserId): ReportExport
    {
        return DB::transaction(function () use ($snapshot, $requesterUserId): ReportExport {
            $lockedSnapshot = StandingSnapshot::query()->whereKey($snapshot->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedSnapshot->published_at === null) {
                throw ValidationException::withMessages(['snapshot' => 'Only published standings can be exported.']);
            }

            $competition = $lockedSnapshot->stage()->with('competition')->firstOrFail()->competition;

            if (! $competition->officials()->where('user_id', $requesterUserId)->exists()) {
                throw ValidationException::withMessages(['actor' => 'The requester cannot export this competition.']);
            }

            $report = ReportExport::query()->create([
                'event_id' => $competition->event_id,
                'requested_by' => $requesterUserId,
                'kind' => 'standings',
                'filters' => ['snapshot_id' => $lockedSnapshot->getKey()],
                'status' => ReportExportStatus::Queued,
                'expires_at' => now('UTC')->addDays(30),
            ]);

            GenerateStandingsExportJob::dispatch((int) $report->getKey())->afterCommit();

            return $report;
        });
    }
}
