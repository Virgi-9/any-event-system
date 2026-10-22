<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Logistics\AssignRoomWithOverlapCheckAction;
use App\Actions\Logistics\LogBaggageMovementAction;
use App\Enums\BaggageStatus;
use App\Models\BaggageItem;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Room;
use App\Models\TransportRun;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LogisticsController extends Controller
{
    public function index(): Response
    {
        $event = Event::where('status', 'live')->latest()->first()
            ?? Event::latest()->first();

        if ($event && Room::where('event_id', $event->id)->count() === 0) {
            Room::create([
                'event_id' => $event->id,
                'hotel_name' => 'Grand Alamtri Hotel & Resort',
                'room_number' => 'Deluxe-201',
                'room_type' => 'Twin Bed',
                'capacity' => 2,
            ]);
            Room::create([
                'event_id' => $event->id,
                'hotel_name' => 'Grand Alamtri Hotel & Resort',
                'room_number' => 'Deluxe-202',
                'room_type' => 'Twin Bed',
                'capacity' => 2,
            ]);
            Room::create([
                'event_id' => $event->id,
                'hotel_name' => 'Grand Alamtri Hotel & Resort',
                'room_number' => 'Suite-301',
                'room_type' => 'King Bed VIP',
                'capacity' => 1,
            ]);
        }

        if ($event && TransportRun::where('event_id', $event->id)->count() === 0) {
            TransportRun::create([
                'event_id' => $event->id,
                'vehicle_name' => 'HiAce Commuter #01',
                'driver_name' => 'Pak Bambang',
                'route_name' => 'Bandara Soekarno-Hatta (T3) → Grand Alamtri Hotel',
                'departure_time' => now()->addHours(2),
                'capacity' => 14,
                'status' => 'scheduled',
            ]);
            TransportRun::create([
                'event_id' => $event->id,
                'vehicle_name' => 'Medium Bus #02',
                'driver_name' => 'Pak Joko',
                'route_name' => 'Grand Alamtri Hotel → Alamtri Sports Complex',
                'departure_time' => now()->addHours(4),
                'capacity' => 30,
                'status' => 'scheduled',
            ]);
        }

        $rooms = $event ? Room::with('assignments.eventParticipant.participant')->where('event_id', $event->id)->get() : [];
        $shuttles = $event ? TransportRun::with('passengers.eventParticipant.participant')->where('event_id', $event->id)->get() : [];
        $baggage = $event ? BaggageItem::with(['eventParticipant.participant', 'movements'])->whereHas('eventParticipant', fn ($q) => $q->where('event_id', $event->id))->get() : [];
        $participants = $event ? EventParticipant::with('participant')->where('event_id', $event->id)->get()->map(fn ($ep) => [
            'id' => (string) $ep->id,
            'name' => $ep->participant?->name ?? 'Guest',
            'reference' => $ep->registration_number,
            'organization' => $ep->participant?->organization,
        ]) : [];

        return Inertia::render('Logistics/Index', [
            'event' => $event ? ['id' => (string) $event->id, 'name' => $event->name] : null,
            'rooms' => $rooms,
            'transportRuns' => $shuttles,
            'baggageItems' => $baggage,
            'participants' => $participants,
        ]);
    }

    public function assignRoom(Request $request, AssignRoomWithOverlapCheckAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'room_id' => 'required|exists:rooms,id',
            'event_participant_id' => 'required|exists:event_participants,id',
            'check_in_date' => 'required|date',
            'check_out_date' => 'required|date|after:check_in_date',
            'notes' => 'nullable|string',
        ]);

        $room = Room::findOrFail($validated['room_id']);
        $participant = EventParticipant::findOrFail($validated['event_participant_id']);

        $action->execute($room, $participant, $validated['check_in_date'], $validated['check_out_date'], $validated['notes'] ?? null);

        return back()->with('success', 'Room assigned successfully.');
    }

    public function storeBaggage(Request $request, LogBaggageMovementAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'event_participant_id' => 'required|exists:event_participants,id',
            'tag_code' => 'required|string|unique:baggage_items,tag_code',
            'description' => 'nullable|string',
            'initial_location' => 'required|string',
        ]);

        $baggage = BaggageItem::create([
            'event_participant_id' => $validated['event_participant_id'],
            'tag_code' => strtoupper($validated['tag_code']),
            'description' => $validated['description'] ?? '1 standard luggage',
            'status' => 'received',
        ]);

        $user = $request->user() ?? User::first();
        if ($user) {
            $action->execute($baggage, BaggageStatus::Received, $validated['initial_location'], $user, 'Initial check-in at desk');
        }

        return back()->with('success', 'Baggage registered successfully.');
    }

    public function logBaggage(Request $request, BaggageItem $baggage, LogBaggageMovementAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'required|string',
            'location' => 'required|string',
            'notes' => 'nullable|string',
        ]);

        $status = BaggageStatus::from($validated['status']);
        $user = $request->user() ?? User::first();

        $action->execute($baggage, $status, $validated['location'], $user, $validated['notes'] ?? null);

        return back()->with('success', 'Baggage movement logged successfully.');
    }
}
