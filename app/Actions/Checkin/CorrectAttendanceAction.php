<?php

declare(strict_types=1);

namespace App\Actions\Checkin;

use App\Enums\AttendanceStatus;
use App\Models\AttendanceAudit;
use App\Models\EventParticipant;
use App\Models\User;
use DomainException;
use Illuminate\Support\Facades\DB;

class CorrectAttendanceAction
{
    /**
     * Corrects or voids attendance status with mandatory reason and immutable audit log.
     *
     * @throws DomainException
     */
    public function execute(
        EventParticipant $eventParticipant,
        AttendanceStatus $newStatus,
        string $reason,
        User $staff
    ): AttendanceAudit {
        $trimmedReason = trim($reason);
        if ($trimmedReason === '') {
            throw new DomainException('Alasan koreksi status kehadiran wajib diisi untuk audit log.');
        }

        return DB::transaction(function () use ($eventParticipant, $newStatus, $trimmedReason, $staff) {
            $previousStatus = $eventParticipant->attendance_status->value;

            $audit = AttendanceAudit::create([
                'event_participant_id' => $eventParticipant->id,
                'performed_by' => $staff->id,
                'previous_status' => $previousStatus,
                'new_status' => $newStatus->value,
                'reason' => $trimmedReason,
            ]);

            $eventParticipant->update([
                'attendance_status' => $newStatus,
            ]);

            return $audit;
        });
    }
}
