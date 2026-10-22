<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Core\CreateEventAction;
use App\Actions\Core\DuplicateEventTemplateAction;
use App\Actions\Core\TransitionEventLifecycleAction;
use App\Enums\EventStatus;
use App\Models\Event;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function index(): Response
    {
        $events = Event::with(['client', 'modules', 'eventParticipants'])
            ->latest('start_date')
            ->get()
            ->map(fn (Event $event) => [
                'id' => (string) $event->id,
                'name' => $event->name,
                'slug' => $event->slug,
                'client' => $event->client?->name ?? 'Default Client',
                'timezone' => 'Asia/Jakarta (UTC+7)',
                'status' => $event->status->value,
                'startsAt' => $event->start_date?->toISOString(),
                'endsAt' => $event->end_date?->toISOString(),
                'modules' => [
                    'registration' => (bool) ($event->modules->firstWhere('module_key', 'registration')?->is_enabled ?? true),
                    'onlineAccess' => (bool) ($event->modules->firstWhere('module_key', 'checkin')?->is_enabled ?? true),
                    'tournaments' => (bool) ($event->modules->firstWhere('module_key', 'tournaments')?->is_enabled ?? true),
                    'logistics' => (bool) ($event->modules->firstWhere('module_key', 'logistics')?->is_enabled ?? true),
                ],
                'participantCount' => $event->eventParticipants->count(),
                'description' => $event->description ?? '',
                'venueName' => $event->location ?? 'TBA',
            ]);

        return Inertia::render('Events/Index', [
            'events' => $events,
        ]);
    }

    public function store(Request $request, CreateEventAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'client_name' => 'nullable|string|max:255',
            'slug' => 'nullable|string|max:255|unique:events,slug',
            'description' => 'nullable|string',
            'location' => 'nullable|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'modules' => 'nullable|array',
        ]);

        $action->execute($validated);

        return back()->with('success', 'Event successfully created.');
    }

    public function updateStatus(Event $event, Request $request, TransitionEventLifecycleAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'required|string|in:draft,ready,live,completed,archived',
        ]);

        $targetStatus = EventStatus::from($validated['status']);
        $action->execute($event, $targetStatus);

        return back()->with('success', "Event status transitioned to {$targetStatus->value}.");
    }

    public function duplicate(Event $event, Request $request, DuplicateEventTemplateAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:events,slug',
        ]);

        $action->execute($event, $validated['name'], $validated['slug']);

        return back()->with('success', 'Event template duplicated successfully without participants.');
    }
}
