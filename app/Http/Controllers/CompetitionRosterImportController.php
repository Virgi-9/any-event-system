<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Competitions\CreateCompetitionEntryAction;
use App\Enums\CompetitionEntryStatus;
use App\Enums\RosterMemberRole;
use App\Models\Competition;
use App\Models\Event;
use App\Support\EventDomainAccess;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use PhpOffice\PhpSpreadsheet\IOFactory;

class CompetitionRosterImportController extends Controller
{
    public function upload(Request $request, Event $event, Competition $competition, EventDomainAccess $access): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertEvent($competition, $event);
        $data = $request->validate(['file' => ['required', 'file', 'mimes:csv,txt,xlsx', 'max:5120']]);
        $path = Storage::disk('local')->putFile('competition-rosters/'.$event->getKey(), $data['file']);
        if ($path === false) {
            throw ValidationException::withMessages(['file' => 'Berkas tidak dapat disimpan.']);
        }

        try {
            $sheet = $this->readSheet(Storage::disk('local')->path($path));
            $headers = array_map(fn ($value): string => trim((string) ($value ?? '')), $sheet[0] ?? []);
            if ($headers === [] || count($sheet) < 2) {
                throw ValidationException::withMessages(['file' => 'Spreadsheet memerlukan baris header dan data.']);
            }
            $batchId = DB::table('competition_roster_import_batches')->insertGetId([
                'competition_id' => $competition->getKey(), 'uploaded_by' => $request->user()->getKey(),
                'file_name' => $data['file']->getClientOriginalName(), 'file_path' => $path,
                'status' => 'uploaded', 'headers' => json_encode($headers, JSON_THROW_ON_ERROR),
                'total_rows' => count($sheet) - 1, 'created_at' => now(), 'updated_at' => now(),
            ]);
        } catch (\Throwable $exception) {
            Storage::disk('local')->delete($path);
            throw $exception;
        }

        return back()->with('success', 'Roster diunggah. Pilih pemetaan kolom sebelum meninjau.')->with('roster_batch_id', $batchId);
    }

    public function show(Request $request, Event $event, Competition $competition, int $batch, EventDomainAccess $access): JsonResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertEvent($competition, $event);
        $import = $this->batch($competition, $batch);
        $rows = DB::table('competition_roster_import_rows')->where('batch_id', $batch)->orderBy('row_number')->limit(200)->get();

        return response()->json(['batch' => $import, 'rows' => $rows]);
    }

    public function map(Request $request, Event $event, Competition $competition, int $batch, EventDomainAccess $access): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertEvent($competition, $event);
        $data = $request->validate([
            'mapping' => ['required', 'array'],
            'mapping.reference' => ['required', 'integer', 'min:0'],
            'mapping.display_name' => ['required', 'integer', 'min:0'],
            'mapping.registration_number' => ['required', 'integer', 'min:0'],
            'mapping.role' => ['required', 'integer', 'min:0'],
            'mapping.team_id' => ['nullable', 'integer', 'min:0'],
            'mapping.seed' => ['nullable', 'integer', 'min:0'],
        ]);
        $import = $this->batch($competition, $batch);
        if (! in_array($import->status, ['uploaded', 'reviewed'], true)) {
            throw ValidationException::withMessages(['batch' => 'Impor ini sudah diselesaikan.']);
        }
        $headers = json_decode($import->headers, true, flags: JSON_THROW_ON_ERROR);
        $mapping = $data['mapping'];
        if (max($mapping) >= count($headers) || count($mapping) !== count(array_unique($mapping))) {
            throw ValidationException::withMessages(['mapping' => 'Pemetaan kolom harus unik dan sesuai header berkas.']);
        }
        $sheet = $this->readSheet(Storage::disk('local')->path($import->file_path));
        $rows = array_slice($sheet, 1);
        $staged = [];
        $valid = 0;
        $invalid = 0;

        foreach ($rows as $index => $raw) {
            $parsed = [];
            foreach ($mapping as $field => $column) {
                $parsed[$field] = trim((string) ($raw[$column] ?? ''));
            }
            $errors = [];
            foreach (['reference', 'display_name', 'registration_number', 'role'] as $required) {
                if ($parsed[$required] === '' || str_starts_with($parsed[$required], '=')) {
                    $errors[] = "Kolom {$required} kosong atau berisi formula.";
                }
            }
            if (RosterMemberRole::tryFrom($parsed['role']) === null) {
                $errors[] = 'Peran roster tidak valid.';
            }
            $participantId = DB::table('event_participants')->where('event_id', $event->getKey())
                ->where('registration_number', $parsed['registration_number'])
                ->where('registration_status', '!=', 'cancelled')->value('id');
            if ($participantId === null) {
                $errors[] = 'Nomor registrasi tidak ditemukan di event ini.';
            }
            $parsed['event_participant_id'] = $participantId;
            if (($parsed['team_id'] ?? '') !== '' && ! ctype_digit($parsed['team_id'])) {
                $errors[] = 'ID tim tidak valid.';
            }
            if (($parsed['seed'] ?? '') !== '' && (! ctype_digit($parsed['seed']) || (int) $parsed['seed'] < 1)) {
                $errors[] = 'Seed tidak valid.';
            }
            $status = $errors === [] ? 'valid' : 'invalid';
            $status === 'valid' ? $valid++ : $invalid++;
            $staged[] = [
                'batch_id' => $batch, 'row_number' => $index + 2,
                'raw_data' => json_encode($raw, JSON_THROW_ON_ERROR),
                'parsed_data' => json_encode($parsed, JSON_THROW_ON_ERROR),
                'status' => $status, 'errors' => json_encode($errors, JSON_THROW_ON_ERROR),
                'created_at' => now(), 'updated_at' => now(),
            ];
        }

        DB::transaction(function () use ($batch, $mapping, $staged, $valid, $invalid): void {
            DB::table('competition_roster_import_rows')->where('batch_id', $batch)->delete();
            foreach (array_chunk($staged, 500) as $chunk) {
                DB::table('competition_roster_import_rows')->insert($chunk);
            }
            DB::table('competition_roster_import_batches')->where('id', $batch)->update([
                'column_mapping' => json_encode($mapping, JSON_THROW_ON_ERROR),
                'valid_rows' => $valid, 'invalid_rows' => $invalid, 'status' => 'reviewed', 'updated_at' => now(),
            ]);
        });

        return back()->with('success', "Pratinjau roster: {$valid} valid, {$invalid} perlu diperbaiki.");
    }

    public function commit(Request $request, Event $event, Competition $competition, int $batch, EventDomainAccess $access, CreateCompetitionEntryAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertEvent($competition, $event);
        $data = $request->validate(['commit_valid_only' => ['required', 'boolean']]);

        DB::transaction(function () use ($competition, $batch, $data, $action): void {
            $import = DB::table('competition_roster_import_batches')->where('id', $batch)
                ->where('competition_id', $competition->getKey())->lockForUpdate()->first();
            if ($import === null || $import->status !== 'reviewed' || ($import->invalid_rows > 0 && ! $data['commit_valid_only'])) {
                throw ValidationException::withMessages(['batch' => 'Tinjau dan setujui baris invalid sebelum commit.']);
            }
            $rows = DB::table('competition_roster_import_rows')->where('batch_id', $batch)
                ->where('status', 'valid')->orderBy('row_number')->get();
            if ($rows->isEmpty()) {
                throw ValidationException::withMessages(['batch' => 'Tidak ada baris valid.']);
            }
            $groups = $rows->groupBy(fn ($row) => json_decode($row->parsed_data, true, flags: JSON_THROW_ON_ERROR)['reference']);
            foreach ($groups as $reference => $entryRows) {
                $first = json_decode($entryRows->first()->parsed_data, true, flags: JSON_THROW_ON_ERROR);
                $members = [];
                foreach ($entryRows as $row) {
                    $parsed = json_decode($row->parsed_data, true, flags: JSON_THROW_ON_ERROR);
                    if ($parsed['display_name'] !== $first['display_name'] || ($parsed['team_id'] ?? '') !== ($first['team_id'] ?? '') || ($parsed['seed'] ?? '') !== ($first['seed'] ?? '')) {
                        throw ValidationException::withMessages(['batch' => "Data entri {$reference} tidak konsisten antarbaris."]);
                    }
                    $members[] = ['event_participant_id' => (int) $parsed['event_participant_id'], 'role' => $parsed['role']];
                }
                $action->execute(
                    $competition, (string) $reference, $first['display_name'], CompetitionEntryStatus::Approved,
                    $members, ($first['team_id'] ?? '') !== '' ? (int) $first['team_id'] : null,
                    ($first['seed'] ?? '') !== '' ? (int) $first['seed'] : null,
                );
            }
            DB::table('competition_roster_import_rows')->where('batch_id', $batch)->where('status', 'valid')->update(['status' => 'committed', 'updated_at' => now()]);
            DB::table('competition_roster_import_batches')->where('id', $batch)->update(['status' => 'committed', 'committed_at' => now(), 'updated_at' => now()]);
        });

        return back()->with('success', 'Roster valid dimasukkan ke kompetisi.');
    }

    private function assertEvent(Competition $competition, Event $event): void
    {
        abort_unless($competition->event_id === $event->getKey(), 404);
    }

    private function batch(Competition $competition, int $batch): object
    {
        return DB::table('competition_roster_import_batches')->where('id', $batch)
            ->where('competition_id', $competition->getKey())->firstOrFail();
    }

    /** @return list<list<mixed>> */
    private function readSheet(string $path): array
    {
        $reader = IOFactory::createReaderForFile($path);
        $reader->setReadDataOnly(true);
        $spreadsheet = $reader->load($path);
        $rows = $spreadsheet->getActiveSheet()->toArray(null, false, false, false);
        $spreadsheet->disconnectWorksheets();
        if (count($rows) > 10001) {
            throw ValidationException::withMessages(['file' => 'Maksimal 10.000 baris data per impor.']);
        }

        return $rows;
    }
}
