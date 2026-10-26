<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\ReportExportStatus;
use App\Jobs\GenerateEventReportJob;
use App\Models\Event;
use App\Models\ReportExport;
use App\Support\EventDomainAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    private const array DATASETS = [
        'participants' => 'Peserta',
        'attendance' => 'Presensi',
        'competitions' => 'Pertandingan',
        'standings' => 'Klasemen',
        'travel' => 'Perjalanan',
        'transport' => 'Transportasi',
        'rooms' => 'Kamar',
        'baggage' => 'Bagasi',
        'communications' => 'Komunikasi',
    ];

    public function selectEvent(Request $request, EventDomainAccess $access): Response
    {
        return Inertia::render('Reports/Index', [
            'event' => null,
            'availableEvents' => $access->availableEvents($request->user(), 'reports'),
            'datasets' => [],
            'initialJobs' => [],
        ]);
    }

    public function index(Request $request, Event $event, EventDomainAccess $access): Response
    {
        $access->authorize($request, $event, 'reports');
        $datasets = [];
        foreach (self::DATASETS as $kind => $label) {
            $datasets[] = [
                'type' => $kind,
                'title' => $label,
                'description' => 'Data '.$label.' untuk event '.$event->name.'.',
                'recordCountEst' => 0,
                'supportedFormats' => ['csv', 'xlsx'],
                'fields' => [],
            ];
        }

        $exports = ReportExport::query()->where('event_id', $event->getKey())->latest()->limit(25)->get()
            ->map(fn (ReportExport $item) => [
                'id' => (string) $item->getKey(),
                'dataset' => $item->kind,
                'datasetLabel' => self::DATASETS[$item->kind] ?? $item->kind,
                'format' => $item->format,
                'status' => $item->status->value,
                'requestedBy' => (string) $item->requested_by,
                'requestedAt' => $item->created_at?->format('d M Y H:i'),
                'expiresAt' => $item->expires_at?->format('d M Y'),
                'rowCount' => $item->row_count ?? 0,
                'fileSizeBytes' => $item->file_size_bytes ?? 0,
                'downloadUrl' => $item->status === ReportExportStatus::Ready
                    ? route('reports.download', ['event' => $event, 'report' => $item]) : '',
                'sanitized' => true,
                'filters' => $item->filters,
            ])->all();

        return Inertia::render('Reports/Index', [
            'event' => ['id' => $event->getKey(), 'name' => $event->name],
            'datasets' => $datasets,
            'initialJobs' => $exports,
        ]);
    }

    public function requestExport(Request $request, Event $event, EventDomainAccess $access): RedirectResponse
    {
        $access->authorize($request, $event, 'reports');
        $data = $request->validate([
            'dataset' => ['required', Rule::in(array_keys(self::DATASETS))],
            'format' => ['required', Rule::in(['csv', 'xlsx'])],
            'filters' => ['nullable', 'array'],
            'filters.from_date' => ['nullable', 'date'],
            'filters.to_date' => ['nullable', 'date', 'after_or_equal:filters.from_date'],
        ]);
        $export = ReportExport::query()->create([
            'event_id' => $event->getKey(),
            'requested_by' => $request->user()->getKey(),
            'kind' => $data['dataset'],
            'format' => $data['format'],
            'filters' => $data['filters'] ?? [],
            'status' => ReportExportStatus::Queued,
            'expires_at' => now('UTC')->addDays(7),
        ]);
        GenerateEventReportJob::dispatch($export->getKey());

        return back()->with('success', 'Permintaan ekspor masuk antrean.');
    }

    public function download(Request $request, Event $event, ReportExport $report, EventDomainAccess $access): StreamedResponse
    {
        $access->authorize($request, $event, 'reports');
        abort_unless($report->event_id === $event->getKey()
            && $report->requested_by === $request->user()->getKey()
            && $report->status === ReportExportStatus::Ready
            && $report->expires_at?->isFuture()
            && $report->path !== null
            && Storage::disk('local')->exists($report->path), 404);

        return Storage::disk('local')->download($report->path, $report->kind.'-'.$report->getKey().'.'.$report->format, [
            'Content-Type' => $report->format === 'xlsx' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/csv; charset=UTF-8',
            'Cache-Control' => 'private, no-store',
        ]);
    }
}
