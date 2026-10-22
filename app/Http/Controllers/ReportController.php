<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Reports\ExportSanitizedReportAction;
use App\Enums\ReportExportStatus;
use App\Models\Checkin;
use App\Models\CompetitionMatch;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\ReportExport;
use App\Models\RoomAssignment;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(): Response
    {
        $event = Event::where('status', 'live')->latest()->first() ?? Event::latest()->first();
        $eventId = $event?->id ?? 1;

        $participantCount = EventParticipant::where('event_id', $eventId)->count();
        $attendanceCount = Checkin::where('event_id', $eventId)->count();
        $matchCount = CompetitionMatch::count();
        $logisticsCount = RoomAssignment::count();

        $datasets = [
            [
                'type' => 'participants',
                'title' => 'Participant Master Directory',
                'description' => 'Master data peserta lengkap dengan 4 status independen (Registration, Approval, RSVP, Attendance).',
                'recordCountEst' => $participantCount,
                'supportedFormats' => ['csv'],
                'fields' => ['No Registrasi', 'Nama Lengkap', 'Email', 'Telepon', 'Instansi', 'Kategori', 'Status Registrasi', 'Status Kehadiran'],
            ],
            [
                'type' => 'attendance',
                'title' => 'Attendance & Check-in Manifest',
                'description' => 'Rekapitulasi presensi per gerbang check-in, scan kedatangan, dan verifikasi barcode operator.',
                'recordCountEst' => $attendanceCount,
                'supportedFormats' => ['csv'],
                'fields' => ['ID Presensi', 'Nama Peserta', 'Kategori', 'Pos Check-in', 'Waktu Scan (WIB)', 'Status'],
            ],
            [
                'type' => 'competitions',
                'title' => 'Tournament Brackets & Official Results',
                'description' => 'Bagan pertandingan sistem gugur, skor laga, pengesahan resmi wasit, dan pemenang babak.',
                'recordCountEst' => $matchCount,
                'supportedFormats' => ['csv'],
                'fields' => ['Match Ref', 'Babak', 'Tim 1', 'Tim 2', 'Status', 'Catatan Pengesahan Wasit'],
            ],
            [
                'type' => 'logistics',
                'title' => 'Logistics, Rooms & Baggage',
                'description' => 'Alokasi kamar hotel peserta (anti-overlap), jadwal penjemputan shuttle, dan inventaris koper bagasi.',
                'recordCountEst' => $logisticsCount,
                'supportedFormats' => ['csv'],
                'fields' => ['Nama Tamu', 'Kamar Hotel', 'Tipe Kamar', 'Check-in', 'Check-out'],
            ],
        ];

        $exports = ReportExport::where('event_id', $eventId)->latest()->take(10)->get()->map(function ($item, $idx) {
            return [
                'id' => 'exp_'.str_pad((string) $item->id, 4, '0', STR_PAD_LEFT),
                'dataset' => $item->kind,
                'datasetLabel' => ucfirst($item->kind).' Export',
                'format' => 'csv',
                'status' => 'ready',
                'requestedBy' => 'Admin Panitia',
                'requestedAt' => Carbon::parse($item->created_at)->format('d M Y, H:i').' WIB',
                'expiresAt' => Carbon::parse($item->created_at)->addDays(30)->format('d M Y'),
                'rowCount' => 20,
                'fileSizeBytes' => 4096,
                'downloadUrl' => route('reports.export', ['dataset' => $item->kind]),
                'sanitized' => true,
                'filters' => ['scope' => 'All Records'],
            ];
        });

        return Inertia::render('Reports/Index', [
            'event' => $event ? ['id' => $event->id, 'name' => $event->name] : null,
            'datasets' => $datasets,
            'initialJobs' => $exports,
        ]);
    }

    public function export(Request $request, ExportSanitizedReportAction $sanitizer): StreamedResponse
    {
        $dataset = $request->query('dataset', 'participants');
        $event = Event::where('status', 'live')->latest()->first() ?? Event::latest()->first();
        $eventId = $event?->id ?? 1;

        $user = $request->user() ?? User::first();
        ReportExport::create([
            'event_id' => $eventId,
            'requested_by' => $user?->id ?? 1,
            'kind' => $dataset,
            'filters' => ['format' => 'csv'],
            'status' => ReportExportStatus::Ready,
            'expires_at' => now()->addDays(30),
        ]);

        [$headings, $rows, $filename] = match ($dataset) {
            'attendance' => $this->getAttendanceData($eventId),
            'competitions' => $this->getCompetitionData(),
            'logistics' => $this->getLogisticsData($eventId),
            default => $this->getParticipantData($eventId),
        };

        return response()->streamDownload(function () use ($headings, $rows, $sanitizer) {
            $stream = fopen('php://output', 'w');
            $sanitizer->execute($headings, $rows, $stream);
            fclose($stream);
        }, $filename, [
            'Content-Type' => 'text/csv',
            'Cache-Control' => 'no-store, no-cache',
        ]);
    }

    private function getParticipantData(int $eventId): array
    {
        $headings = ['No Registrasi', 'Nama Lengkap', 'Email', 'Telepon', 'Instansi', 'Kategori', 'Status Registrasi', 'Status Kehadiran'];
        $participants = EventParticipant::with(['participant', 'category'])->where('event_id', $eventId)->get();

        $rows = $participants->map(function ($ep) {
            return [
                $ep->registration_number ?? 'EP-'.$ep->id,
                $ep->participant?->name ?? 'N/A',
                $ep->participant?->email ?? '-',
                $ep->participant?->phone ?? '-',
                $ep->participant?->organization ?? 'AASC 2026',
                $ep->category?->name ?? 'Umum',
                $ep->status instanceof \BackedEnum ? $ep->status->value : (string) $ep->status,
                $ep->attendance_status instanceof \BackedEnum ? $ep->attendance_status->value : (string) $ep->attendance_status,
            ];
        })->toArray();

        return [$headings, $rows, 'export_peserta_'.date('Ymd_His').'.csv'];
    }

    private function getAttendanceData(int $eventId): array
    {
        $headings = ['ID Presensi', 'Nama Peserta', 'Titik Check-in', 'Waktu Scan (WIB)', 'Status'];
        $checkins = Checkin::with(['eventParticipant.participant', 'checkinPoint'])->where('event_id', $eventId)->get();

        $rows = $checkins->map(function ($c) {
            return [
                'CHK-'.$c->id,
                $c->eventParticipant?->participant?->name ?? 'Peserta '.$c->event_participant_id,
                $c->checkinPoint?->name ?? 'Pintu Utama',
                Carbon::parse($c->scanned_at ?? $c->created_at)->format('d M Y H:i:s'),
                $c->status instanceof \BackedEnum ? $c->status->value : (string) ($c->status ?? 'accepted'),
            ];
        })->toArray();

        return [$headings, $rows, 'export_presensi_'.date('Ymd_His').'.csv'];
    }

    private function getCompetitionData(): array
    {
        $headings = ['Match Ref', 'Babak', 'Tim 1', 'Tim 2', 'Status', 'Catatan Wasit'];
        $matches = CompetitionMatch::with(['stage', 'slots.entry.team', 'resultConfirmations'])->get();

        $rows = $matches->map(function ($m) {
            $slots = $m->slots->sortBy('slot_number')->values();
            $team1 = $slots->get(0)?->entry?->display_name ?? 'TBD';
            $team2 = $slots->get(1)?->entry?->display_name ?? 'TBD';
            $reason = $m->resultConfirmations->first()?->reason ?? '-';

            return [
                $m->reference,
                $m->stage?->name ?? 'Knockout',
                $team1,
                $team2,
                $m->status instanceof \BackedEnum ? $m->status->value : (string) $m->status,
                $reason,
            ];
        })->toArray();

        return [$headings, $rows, 'export_pertandingan_'.date('Ymd_His').'.csv'];
    }

    private function getLogisticsData(int $eventId): array
    {
        $headings = ['Nama Tamu', 'Kamar Hotel', 'Tipe Kamar', 'Check-in', 'Check-out'];
        $assignments = RoomAssignment::with(['participant', 'room'])->get();

        $rows = $assignments->map(function ($a) {
            return [
                $a->participant?->name ?? 'Tamu '.$a->participant_id,
                $a->room?->room_number ?? 'R-01',
                $a->room?->property_name ?? 'Hotel AASC',
                Carbon::parse($a->check_in_date)->format('Y-m-d'),
                Carbon::parse($a->check_out_date)->format('Y-m-d'),
            ];
        })->toArray();

        return [$headings, $rows, 'export_logistik_'.date('Ymd_His').'.csv'];
    }
}
