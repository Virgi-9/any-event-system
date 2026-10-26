<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Actions\Reports\ExportSanitizedReportAction;
use App\Enums\ReportExportStatus;
use App\Models\ReportExport;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Throwable;

class GenerateEventReportJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public function __construct(public readonly int $exportId) {}

    public function handle(ExportSanitizedReportAction $sanitizer): void
    {
        $export = ReportExport::query()->findOrFail($this->exportId);

        if ($export->status !== ReportExportStatus::Queued) {
            return;
        }

        $export->update(['status' => ReportExportStatus::Processing]);
        $path = 'reports/'.$export->event_id.'/'.$export->getKey().'.'.$export->format;

        try {
            [$headings, $query] = $this->dataset($export);
            if (! empty($export->filters['from_date'])) {
                $query->whereDate($query->from.'.created_at', '>=', $export->filters['from_date']);
            }
            if (! empty($export->filters['to_date'])) {
                $query->whereDate($query->from.'.created_at', '<=', $export->filters['to_date']);
            }
            Storage::disk('local')->makeDirectory('reports/'.$export->event_id);
            $file = Storage::disk('local')->path($path);
            $rows = $query->orderBy($query->from.'.id')->cursor();
            $count = 0;

            if ($export->format === 'xlsx') {
                $spreadsheet = new Spreadsheet;
                $sheet = $spreadsheet->getActiveSheet();
                foreach ($headings as $column => $heading) {
                    $sheet->setCellValueExplicit([$column + 1, 1], $heading, DataType::TYPE_STRING);
                }
                foreach ($rows as $row) {
                    $count++;
                    foreach (array_values((array) $row) as $column => $value) {
                        $sheet->setCellValueExplicit([$column + 1, $count + 1], (string) ($value ?? ''), DataType::TYPE_STRING);
                    }
                }
                (new Xlsx($spreadsheet))->save($file);
                $spreadsheet->disconnectWorksheets();
            } else {
                $stream = fopen($file, 'wb');
                if ($stream === false) {
                    throw new \RuntimeException('Cannot create report file.');
                }
                try {
                    $sanitizer->execute($headings, (function () use ($rows, &$count): \Generator {
                        foreach ($rows as $row) {
                            $count++;
                            yield array_values((array) $row);
                        }
                    })(), $stream);
                } finally {
                    fclose($stream);
                }
            }

            $export->update([
                'status' => ReportExportStatus::Ready,
                'path' => $path,
                'row_count' => $count,
                'file_size_bytes' => Storage::disk('local')->size($path),
                'completed_at' => now('UTC'),
            ]);
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($path);
            $export->update(['status' => ReportExportStatus::Failed, 'path' => null]);
            throw $exception;
        }
    }

    /** @return array{list<string>, Builder} */
    private function dataset(ReportExport $export): array
    {
        $eventId = $export->event_id;

        return match ($export->kind) {
            'participants' => [
                ['Registrasi', 'Nama', 'Email', 'Telepon', 'Instansi', 'Status registrasi', 'Status persetujuan', 'RSVP', 'Kehadiran'],
                DB::table('event_participants')->join('participants', 'participants.id', '=', 'event_participants.participant_id')
                    ->where('event_participants.event_id', $eventId)
                    ->select('event_participants.registration_number', 'participants.name', 'participants.email', 'participants.phone', 'participants.organization', 'event_participants.registration_status', 'event_participants.approval_status', 'event_participants.rsvp_status', 'event_participants.attendance_status'),
            ],
            'attendance' => [
                ['Peserta', 'Titik', 'Hasil scan', 'Waktu scan'],
                DB::table('checkins')->join('event_participants', 'event_participants.id', '=', 'checkins.event_participant_id')
                    ->join('participants', 'participants.id', '=', 'event_participants.participant_id')
                    ->join('checkin_points', 'checkin_points.id', '=', 'checkins.checkin_point_id')
                    ->where('checkins.event_id', $eventId)
                    ->select('participants.name', 'checkin_points.name as point', 'checkins.scan_result', 'checkins.scanned_at'),
            ],
            'competitions' => [
                ['Kompetisi', 'Tahap', 'Pertandingan', 'Status', 'Mulai', 'Selesai'],
                DB::table('matches')->join('competition_stages', 'competition_stages.id', '=', 'matches.stage_id')
                    ->join('competitions', 'competitions.id', '=', 'competition_stages.competition_id')
                    ->where('competitions.event_id', $eventId)
                    ->select('competitions.name', 'competition_stages.name as stage', 'matches.reference', 'matches.status', 'matches.starts_at', 'matches.ends_at'),
            ],
            'standings' => [
                ['Kompetisi', 'Tahap', 'Generasi', 'Peringkat', 'Entri', 'Poin'],
                DB::table('standing_rows')->join('standing_snapshots', 'standing_snapshots.id', '=', 'standing_rows.snapshot_id')
                    ->join('competition_stages', 'competition_stages.id', '=', 'standing_snapshots.stage_id')
                    ->join('competitions', 'competitions.id', '=', 'competition_stages.competition_id')
                    ->join('competition_entries', 'competition_entries.id', '=', 'standing_rows.entry_id')
                    ->where('competitions.event_id', $eventId)->whereNotNull('standing_snapshots.published_at')
                    ->select('competitions.name', 'competition_stages.name as stage', 'standing_snapshots.generation', 'standing_rows.rank', 'competition_entries.display_name', 'standing_rows.points'),
            ],
            'travel' => [
                ['Peserta', 'Jenis', 'Moda', 'Nomor', 'Jadwal', 'Aktual', 'Status'],
                DB::table('travel_records')->join('event_participants', 'event_participants.id', '=', 'travel_records.event_participant_id')
                    ->join('participants', 'participants.id', '=', 'event_participants.participant_id')
                    ->where('event_participants.event_id', $eventId)
                    ->select('participants.name', 'travel_records.type', 'travel_records.mode', 'travel_records.carrier_identifier', 'travel_records.scheduled_at', 'travel_records.actual_at', 'travel_records.status'),
            ],
            'transport' => [
                ['Rute', 'Kendaraan', 'Keberangkatan', 'Peserta', 'Status'],
                DB::table('transport_passengers')->join('transport_runs', 'transport_runs.id', '=', 'transport_passengers.transport_run_id')
                    ->join('event_participants', 'event_participants.id', '=', 'transport_passengers.event_participant_id')
                    ->join('participants', 'participants.id', '=', 'event_participants.participant_id')
                    ->where('transport_runs.event_id', $eventId)
                    ->select('transport_runs.route_name', 'transport_runs.vehicle_name', 'transport_runs.departure_time', 'participants.name', 'transport_passengers.status'),
            ],
            'rooms' => [
                ['Hotel', 'Kamar', 'Peserta', 'Masuk', 'Keluar'],
                DB::table('room_assignments')->join('rooms', 'rooms.id', '=', 'room_assignments.room_id')
                    ->join('event_participants', 'event_participants.id', '=', 'room_assignments.event_participant_id')
                    ->join('participants', 'participants.id', '=', 'event_participants.participant_id')
                    ->where('rooms.event_id', $eventId)
                    ->select('rooms.hotel_name', 'rooms.room_number', 'participants.name', 'room_assignments.check_in_date', 'room_assignments.check_out_date'),
            ],
            'baggage' => [
                ['Tag', 'Peserta', 'Status', 'Lokasi'],
                DB::table('baggage_items')->join('event_participants', 'event_participants.id', '=', 'baggage_items.event_participant_id')
                    ->join('participants', 'participants.id', '=', 'event_participants.participant_id')
                    ->where('event_participants.event_id', $eventId)
                    ->select('baggage_items.tag_code', 'participants.name', 'baggage_items.status', 'baggage_items.current_location'),
            ],
            'communications' => [
                ['Kampanye', 'Status', 'Penerima', 'Hasil', 'Percobaan', 'Waktu kirim'],
                DB::table('message_deliveries')->join('message_campaigns', 'message_campaigns.id', '=', 'message_deliveries.campaign_id')
                    ->where('message_campaigns.event_id', $eventId)
                    ->select('message_campaigns.name', 'message_campaigns.status', 'message_deliveries.recipient', 'message_deliveries.status as delivery_status', 'message_deliveries.attempts', 'message_deliveries.sent_at'),
            ],
            default => throw new \InvalidArgumentException('Unsupported report dataset.'),
        };
    }
}
