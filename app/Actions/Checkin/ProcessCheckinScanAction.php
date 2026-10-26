<?php

declare(strict_types=1);

namespace App\Actions\Checkin;

use App\Authorization\EventAuthorization;
use App\Enums\AttendanceStatus;
use App\Enums\EventStatus;
use App\Enums\ScanResultStatus;
use App\Models\Checkin;
use App\Models\CheckinPoint;
use App\Models\EventParticipant;
use App\Models\Pass;
use App\Models\ScanAttempt;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProcessCheckinScanAction
{
    /**
     * @return array{
     *     status: ScanResultStatus,
     *     message: string,
     *     participant: array<string, mixed>|null,
     *     scanned_at: string
     * }
     */
    public function execute(string $tokenOrCode, CheckinPoint $checkinPoint, User $scanner, ?string $requestKey = null): array
    {
        return DB::transaction(function () use ($tokenOrCode, $checkinPoint, $scanner, $requestKey) {
            $key = $requestKey ? trim($requestKey) : (string) Str::uuid();

            // Check if this request_key was already processed (Idempotency)
            $existingAttempt = ScanAttempt::where('request_key', $key)->first();
            if ($existingAttempt && $existingAttempt->outcome === ScanResultStatus::Accepted->value) {
                return [
                    'status' => ScanResultStatus::Accepted,
                    'message' => 'Check-in processed successfully (idempotent duplicate request)',
                    'participant' => null,
                    'scanned_at' => $existingAttempt->scanned_at->toISOString(),
                ];
            }

            $raw = trim($tokenOrCode);
            $normalizedOto0 = str_replace('O', '0', strtoupper($raw));
            $normalized0toO = str_replace('0', 'O', strtoupper($raw));

            // Find pass by token_hash, pass_code, or event participant registration_number
            $pass = Pass::with(['eventParticipant.participant', 'eventParticipant.event', 'eventParticipant.category'])
                ->where('token_hash', $raw)
                ->orWhere('pass_code', $raw)
                ->orWhere('pass_code', strtoupper($raw))
                ->lockForUpdate()
                ->first();

            if (! $pass) {
                $ep = EventParticipant::with(['participant', 'event', 'category', 'pass'])
                    ->where('registration_number', $raw)
                    ->orWhere('registration_number', strtoupper($raw))
                    ->orWhere('registration_number', $normalizedOto0)
                    ->orWhere('registration_number', $normalized0toO)
                    ->lockForUpdate()
                    ->first();

                if ($ep) {
                    if (! $ep->pass) {
                        $ep->pass = Pass::create([
                            'event_participant_id' => $ep->id,
                            'pass_code' => 'PASS-'.strtoupper(Str::random(10)),
                            'token_hash' => hash('sha256', $ep->id.':'.Str::random(32)),
                            'is_revoked' => false,
                            'valid_from' => $ep->event?->start_date ?? now(),
                            'valid_until' => $ep->event?->end_date ?? now()->addMonth(),
                        ]);
                    }
                    $pass = $ep->pass;
                }
            }

            if (! $pass) {
                return [
                    'status' => ScanResultStatus::InvalidPass,
                    'message' => ScanResultStatus::InvalidPass->message(),
                    'participant' => null,
                    'scanned_at' => now()->toISOString(),
                ];
            }

            $eventParticipant = $pass->eventParticipant;
            $event = $eventParticipant->event;

            // Scanner operator authorization check & resource scope check
            if (! EventAuthorization::canAccessResource($scanner, $event, 'checkin.scan', 'checkin_points', $checkinPoint->id)) {
                return [
                    'status' => ScanResultStatus::PermissionDenied,
                    'message' => 'Petugas scanner tidak memiliki wewenang untuk titik check-in ini.',
                    'participant' => null,
                    'scanned_at' => now()->toISOString(),
                ];
            }

            if ($pass->is_revoked) {
                return $this->recordCheckin($eventParticipant, $checkinPoint, $pass, $scanner, ScanResultStatus::Revoked, $key);
            }

            if ($event->id !== $checkinPoint->event_id) {
                return $this->recordCheckin($eventParticipant, $checkinPoint, $pass, $scanner, ScanResultStatus::WrongLocation, $key);
            }

            // Window check (opens_at / closes_at)
            $isOutsidePointWindow = ($checkinPoint->opens_at && now()->lt($checkinPoint->opens_at))
                || ($checkinPoint->closes_at && now()->gt($checkinPoint->closes_at));

            if ($event->status === EventStatus::Archived || $event->status === EventStatus::Completed || $isOutsidePointWindow) {
                return $this->recordCheckin($eventParticipant, $checkinPoint, $pass, $scanner, ScanResultStatus::OutsideWindow, $key);
            }

            if ($eventParticipant->attendance_status === AttendanceStatus::Cancelled) {
                return $this->recordCheckin($eventParticipant, $checkinPoint, $pass, $scanner, ScanResultStatus::Cancelled, $key);
            }

            // FR-C01 / FR-C03: Deduplication - Check if already accepted at this point or already checked in
            $alreadyCheckedInAtPoint = Checkin::where('checkin_point_id', $checkinPoint->id)
                ->where('event_participant_id', $eventParticipant->id)
                ->where('scan_result', ScanResultStatus::Accepted->value)
                ->exists();

            if ($alreadyCheckedInAtPoint || $eventParticipant->attendance_status === AttendanceStatus::CheckedIn) {
                return $this->recordCheckin($eventParticipant, $checkinPoint, $pass, $scanner, ScanResultStatus::AlreadyCheckedIn, $key);
            }

            // Successful Check-in
            $eventParticipant->update([
                'attendance_status' => AttendanceStatus::CheckedIn,
            ]);

            return $this->recordCheckin($eventParticipant, $checkinPoint, $pass, $scanner, ScanResultStatus::Accepted, $key);
        });
    }

    protected function recordCheckin(
        EventParticipant $eventParticipant,
        CheckinPoint $checkinPoint,
        Pass $pass,
        User $scanner,
        ScanResultStatus $result,
        string $requestKey
    ): array {
        Checkin::create([
            'event_id' => $checkinPoint->event_id,
            'checkin_point_id' => $checkinPoint->id,
            'pass_id' => $pass->id,
            'event_participant_id' => $eventParticipant->id,
            'scanned_by' => $scanner->id,
            'scan_result' => $result,
            'method' => 'scan',
            'scanned_at' => now(),
        ]);

        ScanAttempt::create([
            'checkin_point_id' => $checkinPoint->id,
            'event_participant_id' => $eventParticipant->id,
            'scanned_by' => $scanner->id,
            'request_key' => $requestKey,
            'outcome' => $result->value,
            'scanned_at' => now(),
        ]);

        $participant = $eventParticipant->participant;

        return [
            'status' => $result,
            'message' => $result->message(),
            'participant' => [
                'id' => (string) $eventParticipant->id,
                'name' => $participant->name,
                'email' => $participant->email,
                'organization' => $participant->organization ?? '-',
                'category' => $eventParticipant->category?->name ?? 'General',
                'registrationNumber' => $eventParticipant->registration_number,
            ],
            'scanned_at' => now()->toISOString(),
        ];
    }
}
