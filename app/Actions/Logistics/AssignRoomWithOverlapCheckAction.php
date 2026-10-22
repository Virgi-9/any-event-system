<?php

declare(strict_types=1);

namespace App\Actions\Logistics;

use App\Models\EventParticipant;
use App\Models\Room;
use App\Models\RoomAssignment;
use InvalidArgumentException;

class AssignRoomWithOverlapCheckAction
{
    /**
     * @throws InvalidArgumentException
     */
    public function execute(Room $room, EventParticipant $participant, string $checkIn, string $checkOut, ?string $notes = null): RoomAssignment
    {
        // Check for date overlap in the same room
        $hasOverlap = RoomAssignment::where('room_id', $room->id)
            ->where(function ($query) use ($checkIn, $checkOut) {
                $query->where('check_in_date', '<', $checkOut)
                    ->where('check_out_date', '>', $checkIn);
            })
            ->count() >= $room->capacity;

        if ($hasOverlap) {
            throw new InvalidArgumentException(
                "Room {$room->hotel_name} #{$room->room_number} is already at full capacity ({$room->capacity}) for these dates."
            );
        }

        return RoomAssignment::create([
            'room_id' => $room->id,
            'event_participant_id' => $participant->id,
            'check_in_date' => $checkIn,
            'check_out_date' => $checkOut,
            'status' => 'confirmed',
            'notes' => $notes,
        ]);
    }
}
