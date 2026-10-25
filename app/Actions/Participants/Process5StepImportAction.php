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

        return ImportBatch::create([
            'event_id' => $event->id,
            'uploaded_by' => $user->id,
            'file_name' => $file->getClientOriginalName(),
            'file_path' => (string) $path,
            'status' => ImportBatchStatus::Uploaded,
            'total_rows' => 0,
        ]);
    }

    /**
     * @param  array<string, string>  $mapping
     * @param  array<int, array<string, mixed>>  $rawRows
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
            // FR-P02: Email is optional. If provided, validate format.
            if (! empty($parsed['email']) && ! filter_var($parsed['email'], FILTER_VALIDATE_EMAIL)) {
                $errors[] = 'Invalid email format';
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
    public function commitBatch(ImportBatch $batch, array $overwriteFields = ['phone', 'organization', 'category']): ImportBatch
    {
        $batch->update(['status' => ImportBatchStatus::Processing]);

        $event = $batch->event;
        $clientId = $event->client_id;
        $importedCount = 0;

        DB::transaction(function () use ($batch, $event, $clientId, $overwriteFields, &$importedCount) {
            $validRows = $batch->rows()->where('status', ImportRowStatus::Valid)->get();

            foreach ($validRows as $idx => $row) {
                $data = $row->parsed_data ?? [];
                $eventParticipant = $this->upsertParticipantRecord($event, $clientId, $data, $idx, $overwriteFields);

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
    public function commitDirectRows(Event $event, User $user, array $rows, array $overwriteFields = ['phone', 'organization', 'category']): array
    {
        $clientId = $event->client_id;
        $importedCount = 0;

        DB::transaction(function () use ($event, $clientId, $rows, $overwriteFields, &$importedCount) {
            foreach ($rows as $idx => $data) {
                if (empty($data['name'])) {
                    continue;
                }

                $eventParticipant = $this->upsertParticipantRecord($event, $clientId, $data, $idx, $overwriteFields);

                $this->passAction->execute($eventParticipant);
                $importedCount++;
            }
        });

        return ['imported_count' => $importedCount];
    }

    /**
     * Upsert a participant record respecting optional email and field overwrite selection.
     */
    private function upsertParticipantRecord(
        Event $event,
        int $clientId,
        array $data,
        int $idx,
        array $overwriteFields
    ): EventParticipant {
        $hasProvidedEmail = ! empty($data['email']);
        $email = $hasProvidedEmail
            ? $data['email']
            : Str::slug($data['name']).'+'.substr(hash('sha256', $data['name'].':'.$idx), 0, 8).'@'.Str::slug($event->slug ?? 'event').'.local';

        $categoryId = $this->resolveCategory($event, $data['category'] ?? null);

        // Check if updating by reference or registration_number
        $existingEp = null;
        if (! empty($data['reference'])) {
            $existingEp = EventParticipant::where('event_id', $event->id)
                ->where('registration_number', $data['reference'])
                ->first();
        } elseif ($hasProvidedEmail) {
            $existingEp = EventParticipant::where('event_id', $event->id)
                ->whereHas('participant', fn ($q) => $q->where('email', $data['email']))
                ->first();
        }

        if ($existingEp) {
            $participant = $existingEp->participant;
            $updates = [];

            if (in_array('phone', $overwriteFields, true) && ! empty($data['phone'])) {
                $updates['phone'] = $data['phone'];
            }
            if (in_array('organization', $overwriteFields, true) && ! empty($data['organization'])) {
                $updates['organization'] = $data['organization'];
            }
            if (! empty($updates) && $participant) {
                $participant->update($updates);
            }

            if (in_array('category', $overwriteFields, true) && $categoryId) {
                $existingEp->update(['category_id' => $categoryId]);
            }

            return $existingEp;
        }

        $participant = Participant::firstOrCreate(
            [
                'client_id' => $clientId,
                'email' => $email,
            ],
            [
                'name' => $data['name'],
                'phone' => $data['phone'] ?? null,
                'organization' => $data['organization'] ?? null,
                'metadata' => ['has_provided_email' => $hasProvidedEmail],
            ]
        );

        return EventParticipant::firstOrCreate(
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
    }

    /**
     * Resolves or dynamically creates a unique participant category.
     */
    private function resolveCategory(Event $event, ?string $categoryName): ?int
    {
        if (empty($categoryName)) {
            return null;
        }

        $name = trim($categoryName);
        $cat = ParticipantCategory::where('event_id', $event->id)
            ->where('name', $name)
            ->first();

        if (! $cat) {
            $baseCode = strtoupper(Str::slug($name));
            if (empty($baseCode)) {
                $baseCode = 'CAT-'.strtoupper(Str::random(4));
            }

            $code = $baseCode;
            $counter = 1;
            while (ParticipantCategory::where('event_id', $event->id)->where('code', $code)->exists()) {
                $code = $baseCode.'-'.$counter;
                $counter++;
            }

            $cat = ParticipantCategory::create([
                'event_id' => $event->id,
                'name' => $name,
                'code' => $code,
            ]);
        }

        return $cat->id;
    }
}
