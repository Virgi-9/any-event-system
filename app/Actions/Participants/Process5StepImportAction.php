<?php

declare(strict_types=1);

namespace App\Actions\Participants;

use App\Enums\ApprovalStatus;
use App\Enums\AttendanceStatus;
use App\Enums\ImportBatchStatus;
use App\Enums\ImportRowStatus;
use App\Enums\RegistrationStatus;
use App\Enums\RsvpStatus;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\ImportBatch;
use App\Models\ImportRow;
use App\Models\Participant;
use App\Models\ParticipantCategory;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class Process5StepImportAction
{
    public function __construct(
        protected GenerateParticipantPassAction $passAction
    ) {}

    public function createBatch(Event $event, User $user, UploadedFile $file): ImportBatch
    {
        $path = $file->store('imports', 'local');

        $batch = ImportBatch::create([
            'event_id' => $event->id,
            'uploaded_by' => $user->id,
            'file_name' => $file->getClientOriginalName(),
            'file_path' => (string) $path,
            'status' => ImportBatchStatus::Uploaded,
            'total_rows' => 0,
        ]);

        return $batch;
    }

    /**
     * @param  array<string, string>  $mapping
     */
    public function saveMappingAndParse(ImportBatch $batch, array $mapping, array $rawRows): ImportBatch
    {
        $batch->update([
            'column_mapping' => $mapping,
            'status' => ImportBatchStatus::Validating,
            'total_rows' => count($rawRows),
        ]);

        $batch->rows()->delete();

        $rowsToInsert = [];
        foreach ($rawRows as $idx => $row) {
            $parsed = [];
            foreach ($mapping as $dbField => $fileCol) {
                $parsed[$dbField] = $row[$fileCol] ?? null;
            }

            $errors = [];
            if (empty($parsed['name'])) {
                $errors[] = 'Name is required';
            }
            if (empty($parsed['email']) || ! filter_var($parsed['email'], FILTER_VALIDATE_EMAIL)) {
                $errors[] = 'Valid email is required';
            }

            $status = empty($errors) ? ImportRowStatus::Valid : ImportRowStatus::Invalid;

            $rowsToInsert[] = [
                'batch_id' => $batch->id,
                'row_index' => $idx + 1,
                'raw_data' => json_encode($row),
                'parsed_data' => json_encode($parsed),
                'status' => $status->value,
                'validation_errors' => ! empty($errors) ? json_encode($errors) : null,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        foreach (array_chunk($rowsToInsert, 200) as $chunk) {
            ImportRow::insert($chunk);
        }

        $validCount = $batch->rows()->where('status', ImportRowStatus::Valid)->count();
        $invalidCount = $batch->rows()->where('status', ImportRowStatus::Invalid)->count();

        $batch->update([
            'valid_rows' => $validCount,
            'invalid_rows' => $invalidCount,
            'status' => ImportBatchStatus::ReadyToCommit,
        ]);

        return $batch;
    }

    /**
     * Zero Auto-Messages Invariant: Does NOT trigger emails/WhatsApp on commit.
     */
    public function commitBatch(ImportBatch $batch): ImportBatch
    {
        $batch->update(['status' => ImportBatchStatus::Processing]);

        $event = $batch->event;
        $clientId = $event->client_id;
        $importedCount = 0;

        DB::transaction(function () use ($batch, $event, $clientId, &$importedCount) {
            $validRows = $batch->rows()->where('status', ImportRowStatus::Valid)->get();

            foreach ($validRows as $row) {
                $data = $row->parsed_data ?? [];

                $participant = Participant::firstOrCreate(
                    [
                        'client_id' => $clientId,
                        'email' => $data['email'],
                    ],
                    [
                        'name' => $data['name'],
                        'phone' => $data['phone'] ?? null,
                        'organization' => $data['organization'] ?? null,
                    ]
                );

                $eventParticipant = EventParticipant::firstOrCreate(
                    [
                        'event_id' => $event->id,
                        'participant_id' => $participant->id,
                    ],
                    [
                        'registration_status' => RegistrationStatus::Confirmed,
                        'approval_status' => ApprovalStatus::Approved,
                        'rsvp_status' => RsvpStatus::Attending,
                        'attendance_status' => AttendanceStatus::NotCheckedIn,
                        'registration_number' => 'EP-'.strtoupper(Str::random(8)),
                        'registered_at' => now(),
                    ]
                );

                $this->passAction->execute($eventParticipant);

                $row->update([
                    'status' => ImportRowStatus::Imported,
                    'event_participant_id' => $eventParticipant->id,
                ]);

                $importedCount++;
            }

            $batch->update([
                'imported_rows' => $importedCount,
                'status' => ImportBatchStatus::Completed,
                'committed_at' => now(),
            ]);
        });

        return $batch;
    }

    /**
     * Directly commits mapped dataset rows to MySQL and generates passes.
     * Respects Zero Auto-Messages Invariant.
     *
     * @param  array<int, array<string, mixed>>  $rows
     * @return array{imported_count: int}
     */
    public function commitDirectRows(Event $event, User $user, array $rows): array
    {
        $clientId = $event->client_id;
        $importedCount = 0;

        DB::transaction(function () use ($event, $clientId, $rows, &$importedCount) {
            foreach ($rows as $data) {
                if (empty($data['name'])) {
                    continue;
                }

                $email = ! empty($data['email']) ? $data['email'] : Str::slug($data['name']).'@'.Str::slug($event->name).'.local';

                $participant = Participant::firstOrCreate(
                    [
                        'client_id' => $clientId,
                        'email' => $email,
                    ],
                    [
                        'name' => $data['name'],
                        'phone' => $data['phone'] ?? null,
                        'organization' => $data['organization'] ?? null,
                    ]
                );

                $categoryId = null;
                if (! empty($data['category'])) {
                    $cat = ParticipantCategory::firstOrCreate(
                        ['event_id' => $event->id, 'name' => $data['category']],
                        ['code' => strtoupper(substr(Str::slug($data['category']), 0, 8))]
                    );
                    $categoryId = $cat->id;
                }

                $eventParticipant = EventParticipant::firstOrCreate(
                    [
                        'event_id' => $event->id,
                        'participant_id' => $participant->id,
                    ],
                    [
                        'category_id' => $categoryId,
                        'registration_status' => RegistrationStatus::Confirmed,
                        'approval_status' => ApprovalStatus::Approved,
                        'rsvp_status' => RsvpStatus::Attending,
                        'attendance_status' => AttendanceStatus::NotCheckedIn,
                        'registration_number' => 'EP-'.strtoupper(Str::random(8)),
                        'registered_at' => now(),
                    ]
                );

                $this->passAction->execute($eventParticipant);
                $importedCount++;
            }
        });

        return ['imported_count' => $importedCount];
    }
}
