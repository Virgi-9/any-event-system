<?php

declare(strict_types=1);

namespace App\Actions\Logistics;

use App\Enums\TransportRunStatus;
use App\Models\EventParticipant;
use App\Models\TransportPassenger;
use App\Models\TransportRun;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AssignTransportPassengerAction
{
    public function execute(TransportRun $run, EventParticipant $participant): TransportPassenger
    {
        return DB::transaction(function () use ($run, $participant): TransportPassenger {
            $lockedRun = TransportRun::query()->whereKey($run->getKey())->lockForUpdate()->firstOrFail();
            $lockedParticipant = EventParticipant::query()->whereKey($participant->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedRun->event_id !== $lockedParticipant->event_id) {
                throw ValidationException::withMessages(['event_participant_id' => 'The guest belongs to another event.']);
            }

            if (! in_array($lockedRun->status, [TransportRunStatus::Scheduled, TransportRunStatus::Boarding], true)
                || $lockedRun->arrival_time === null
                || $lockedRun->arrival_time->lessThanOrEqualTo($lockedRun->departure_time)) {
                throw ValidationException::withMessages(['transport_run_id' => 'Select a scheduled run with a valid arrival time.']);
            }

            $existing = TransportPassenger::query()
                ->where('transport_run_id', $lockedRun->getKey())
                ->where('event_participant_id', $lockedParticipant->getKey())
                ->lockForUpdate()
                ->first();

            if ($existing !== null) {
                return $existing;
            }

            $occupied = TransportPassenger::query()
                ->where('transport_run_id', $lockedRun->getKey())
                ->whereIn('status', ['assigned', 'boarded'])
                ->count();

            if ($occupied >= $lockedRun->capacity) {
                throw ValidationException::withMessages(['transport_run_id' => 'The transport run is full.']);
            }

            $conflict = TransportPassenger::query()
                ->where('event_participant_id', $lockedParticipant->getKey())
                ->whereIn('status', ['assigned', 'boarded'])
                ->whereHas('transportRun', fn ($query) => $query
                    ->where('departure_time', '<', $lockedRun->arrival_time)
                    ->where('arrival_time', '>', $lockedRun->departure_time)
                    ->where('status', '!=', TransportRunStatus::Cancelled->value))
                ->exists();

            if ($conflict) {
                throw ValidationException::withMessages(['event_participant_id' => 'The guest has another transport run at this time.']);
            }

            return TransportPassenger::query()->create([
                'transport_run_id' => $lockedRun->getKey(),
                'event_participant_id' => $lockedParticipant->getKey(),
                'status' => 'assigned',
                'is_boarded' => false,
            ]);
        });
    }
}
