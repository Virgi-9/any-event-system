<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Logistics\AssignRoomWithOverlapCheckAction;
use App\Actions\Logistics\AssignTransportPassengerAction;
use App\Actions\Logistics\LogBaggageMovementAction;
use App\Enums\BaggageStatus;
use App\Models\BaggageItem;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Room;
use App\Models\TransportPassenger;
use App\Models\TransportRun;
use App\Models\TravelRecord;
use App\Support\EventDomainAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LogisticsController extends Controller
{
    public function selectEvent(Request $request, EventDomainAccess $access): Response
    {
        return Inertia::render('Logistics/Index', [
            'event' => null,
            'availableEvents' => $access->availableEvents($request->user(), 'logistics'),
            'rooms' => [],
            'transportRuns' => [],
            'baggageItems' => [],
            'participants' => [],
            'travelRecords' => [],
        ]);
    }

    public function index(Request $request, Event $event): Response
    {
        $this->authorizeLogistics($request, $event);

        $rooms = Room::with('assignments.eventParticipant.participant')->where('event_id', $event->id)->get();
        $shuttles = TransportRun::with('passengers.eventParticipant.participant')->where('event_id', $event->id)->get();
        $baggage = BaggageItem::with(['eventParticipant.participant', 'movements'])->whereHas('eventParticipant', fn ($q) => $q->where('event_id', $event->id))->get();
        $participants = EventParticipant::with('participant')->where('event_id', $event->id)->get()->map(fn ($ep) => [
            'id' => (string) $ep->id,
            'name' => $ep->participant?->name ?? 'Guest',
            'reference' => $ep->registration_number,
            'organization' => $ep->participant?->organization,
        ]);

        return Inertia::render('Logistics/Index', [
            'event' => ['id' => (string) $event->id, 'name' => $event->name],
            'rooms' => $rooms,
            'transportRuns' => $shuttles,
            'baggageItems' => $baggage,
            'participants' => $participants,
            'travelRecords' => TravelRecord::query()->with('eventParticipant.participant')
                ->whereHas('eventParticipant', fn ($query) => $query->where('event_id', $event->id))
                ->orderBy('scheduled_at')->get(),
        ]);
    }

    public function storeTravel(Request $request, Event $event): RedirectResponse
    {
        $this->authorizeLogistics($request, $event);
        $data = $request->validate([
            'event_participant_id' => ['required', 'integer', 'exists:event_participants,id'],
            'type' => ['required', Rule::in(['arrival', 'departure'])],
            'mode' => ['required', Rule::in(['flight', 'train', 'bus', 'self', 'other'])],
            'carrier_identifier' => ['nullable', 'string', 'max:100'],
            'scheduled_at' => ['required', 'date'],
            'actual_at' => ['nullable', 'date'],
            'location' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::in(['scheduled', 'delayed', 'arrived', 'departed', 'cancelled'])],
            'notes' => ['nullable', 'string'],
        ]);

        abort_unless(EventParticipant::query()->whereKey($data['event_participant_id'])->where('event_id', $event->id)->exists(), 404);
        TravelRecord::query()->create($data);

        return back()->with('success', 'Travel record saved.');
    }

    public function updateTravel(Request $request, Event $event, TravelRecord $travel): RedirectResponse
    {
        $this->authorizeLogistics($request, $event);
        abort_unless($travel->eventParticipant()->where('event_id', $event->id)->exists(), 404);
        $data = $request->validate([
            'actual_at' => ['nullable', 'date'],
            'status' => ['required', Rule::in(['scheduled', 'delayed', 'arrived', 'departed', 'cancelled'])],
            'location' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ]);

        $travel->update($data);

        return back()->with('success', 'Travel record updated.');
    }

    public function storeRun(Request $request, Event $event): RedirectResponse
    {
        $this->authorizeLogistics($request, $event);
        $data = $request->validate([
            'vehicle_name' => ['required', 'string', 'max:255'],
            'driver_name' => ['nullable', 'string', 'max:255'],
            'driver_phone' => ['nullable', 'string', 'max:100'],
            'origin' => ['required', 'string', 'max:255'],
            'destination' => ['required', 'string', 'max:255'],
            'departure_time' => ['required', 'date'],
            'arrival_time' => ['required', 'date', 'after:departure_time'],
            'capacity' => ['required', 'integer', 'min:1'],
        ]);

        TransportRun::query()->create([
            ...$data,
            'event_id' => $event->id,
            'route_name' => $data['origin'].' → '.$data['destination'],
            'status' => 'scheduled',
        ]);

        return back()->with('success', 'Transport run saved.');
    }

    public function assignPassenger(Request $request, Event $event, TransportRun $run, AssignTransportPassengerAction $action): RedirectResponse
    {
        $this->authorizeLogistics($request, $event);
        abort_unless((int) $run->event_id === (int) $event->id, 404);
        $data = $request->validate(['event_participant_id' => ['required', 'integer', 'exists:event_participants,id']]);
        $participant = EventParticipant::query()->where('event_id', $event->id)->findOrFail($data['event_participant_id']);
        $action->execute($run, $participant);

        return back()->with('success', 'Guest assigned to transport run.');
    }

    public function boardPassenger(Request $request, Event $event, TransportRun $run, TransportPassenger $passenger): RedirectResponse
    {
        $this->authorizeLogistics($request, $event);
        abort_unless((int) $run->event_id === (int) $event->id && (int) $passenger->transport_run_id === (int) $run->id, 404);

        DB::transaction(function () use ($passenger): void {
            $locked = TransportPassenger::query()->whereKey($passenger->getKey())->lockForUpdate()->firstOrFail();
            abort_unless(in_array($locked->status, ['assigned', 'boarded'], true), 422);
            $locked->update(['status' => 'boarded', 'is_boarded' => true, 'boarded_at' => now('UTC')]);
        });

        return back()->with('success', 'Boarding recorded.');
    }

    public function assignRoom(Request $request, Event $event, AssignRoomWithOverlapCheckAction $action): RedirectResponse
    {
        $this->authorizeLogistics($request, $event);
        $validated = $request->validate([
            'room_id' => 'required|exists:rooms,id',
            'event_participant_id' => 'required|exists:event_participants,id',
            'check_in_date' => 'required|date',
            'check_out_date' => 'required|date|after:check_in_date',
            'notes' => 'nullable|string',
        ]);

        $room = Room::query()->where('event_id', $event->id)->findOrFail($validated['room_id']);
        $participant = EventParticipant::query()->where('event_id', $event->id)->findOrFail($validated['event_participant_id']);

        $action->execute($room, $participant, $validated['check_in_date'], $validated['check_out_date'], $validated['notes'] ?? null);

        return back()->with('success', 'Room assigned successfully.');
    }

    public function storeBaggage(Request $request, Event $event, LogBaggageMovementAction $action): RedirectResponse
    {
        $this->authorizeLogistics($request, $event);
        $validated = $request->validate([
            'event_participant_id' => 'required|exists:event_participants,id',
            'tag_code' => 'required|string|unique:baggage_items,tag_code',
            'description' => 'nullable|string',
            'initial_location' => 'required|string',
        ]);

        abort_unless(EventParticipant::query()->whereKey($validated['event_participant_id'])->where('event_id', $event->id)->exists(), 404);

        DB::transaction(function () use ($validated, $request, $action): void {
            $baggage = BaggageItem::query()->create([
                'event_participant_id' => $validated['event_participant_id'],
                'tag_code' => strtoupper($validated['tag_code']),
                'description' => $validated['description'] ?? null,
                'status' => BaggageStatus::Registered,
            ]);
            $action->execute($baggage, BaggageStatus::Received, $validated['initial_location'], $request->user());
        });

        return back()->with('success', 'Baggage registered successfully.');
    }

    public function logBaggage(Request $request, Event $event, BaggageItem $baggage, LogBaggageMovementAction $action): RedirectResponse
    {
        $this->authorizeLogistics($request, $event);
        abort_unless($baggage->eventParticipant()->where('event_id', $event->id)->exists(), 404);
        $validated = $request->validate([
            'status' => ['required', Rule::enum(BaggageStatus::class)],
            'location' => 'required|string',
            'notes' => 'nullable|string',
        ]);

        $status = BaggageStatus::from($validated['status']);
        $action->execute($baggage, $status, $validated['location'], $request->user(), $validated['notes'] ?? null);

        return back()->with('success', 'Baggage movement logged successfully.');
    }

    private function authorizeLogistics(Request $request, Event $event): void
    {
        app(EventDomainAccess::class)->authorize($request, $event, 'logistics');
    }
}
