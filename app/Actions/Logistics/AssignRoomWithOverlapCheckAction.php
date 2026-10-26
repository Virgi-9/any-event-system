<?php

declare(strict_types=1);

namespace App\Actions\Logistics;

use App\Models\EventParticipant;
use App\Models\Room;
use App\Models\RoomAssignment;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AssignRoomWithOverlapCheckAction
{
    public function execute(Room $room, EventParticipant $participant, string $checkIn, string $checkOut, ?string $notes = null): RoomAssignment
    {
        $start = CarbonImmutable::parse($checkIn)->toDateString();
        $end = CarbonImmutable::parse($checkOut)->toDateString();

        if ($start >= $end) {
            throw ValidationException::withMessages(['check_out_date' => 'Check-out must be after check-in.']);
        }

        return DB::transaction(function () use ($room, $participant, $start, $end, $notes): RoomAssignment {
            $lockedRoom = Room::query()->whereKey($room->getKey())->lockForUpdate()->firstOrFail();
            $lockedParticipant = EventParticipant::query()->whereKey($participant->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedRoom->event_id !== $lockedParticipant->event_id) {
                throw ValidationException::withMessages(['event_participant_id' => 'The guest belongs to another event.']);
            }

            $overlaps = fn ($query) => $query
                ->where('check_in_date', '<', $end)
                ->where('check_out_date', '>', $start)
                ->where('status', '!=', 'cancelled');

            if (RoomAssignment::query()
                ->where('event_participant_id', $lockedParticipant->getKey())
                ->where($overlaps)
                ->exists()) {
                throw ValidationException::withMessages(['event_participant_id' => 'The guest already has a room for these dates.']);
            }

            $assignments = RoomAssignment::query()
                ->where('room_id', $lockedRoom->getKey())
                ->where($overlaps)
                ->lockForUpdate()
                ->get(['check_in_date', 'check_out_date']);

            $boundaries = [[$start, 1], [$end, -1]];
            foreach ($assignments as $assignment) {
                $boundaries[] = [max($start, $assignment->check_in_date->toDateString()), 1];
                $boundaries[] = [min($end, $assignment->check_out_date->toDateString()), -1];
            }

            usort($boundaries, fn (array $left, array $right): int => strcmp($left[0], $right[0]) ?: ($left[1] <=> $right[1]));

            $occupied = 0;
            foreach ($boundaries as [, $change]) {
                $occupied += $change;
                if ($occupied > $lockedRoom->capacity) {
                    throw ValidationException::withMessages(['room_id' => 'The room is full during the selected dates.']);
                }
            }

            return RoomAssignment::query()->create([
                'room_id' => $lockedRoom->getKey(),
                'event_participant_id' => $lockedParticipant->getKey(),
                'check_in_date' => $start,
                'check_out_date' => $end,
                'status' => 'confirmed',
                'notes' => $notes,
            ]);
        });
    }
}
