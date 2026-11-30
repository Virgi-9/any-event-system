<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Core\CreateEventAction;
use App\Actions\Core\DuplicateEventTemplateAction;
use App\Actions\Core\TransitionEventLifecycleAction;
use App\Actions\Core\UpdateEventAction;
use App\Authorization\EventAuthorization;
use App\Enums\EventStatus;
use App\Models\Competition;
use App\Models\Event;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $query = Event::with(['client', 'modules', 'eventParticipants'])
            ->latest('start_date');

        if ($user) {
            $scopedIds = EventAuthorization::getScopedEventIds($user);
            if ($scopedIds !== null) {
                $query->whereIn('id', $scopedIds);
            }
        }

        $events = $query->get()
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
                'publishedSections' => $event->branding['published_sections'] ?? [],
                'publishedAt' => $event->published_at?->toISOString(),
            ]);

        return Inertia::render('Events/Index', [
            'events' => $events,
        ]);
    }

    public function store(Request $request, CreateEventAction $action): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, null, 'events.manage');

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

    public function update(Event $event, Request $request, UpdateEventAction $action): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, $event, 'events.manage');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'client_name' => 'nullable|string|max:255',
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('events', 'slug')->ignore($event->id)],
            'description' => 'nullable|string',
            'location' => 'nullable|string|max:255',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'status' => 'nullable|string|in:draft,ready,live,completed,archived',
            'modules' => 'nullable|array',
        ]);

        $action->execute($event, $validated);

        return back()->with('success', 'Event configuration updated successfully.');
    }

    public function destroy(Event $event, Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, $event, 'events.manage');

        if (
            $event->eventParticipants()->exists()
            || $event->activities()->exists()
            || Competition::where('event_id', $event->id)->exists()
        ) {
            return back()->with('error', 'Event tidak dapat dihapus karena sudah memiliki data peserta, agenda, atau kompetisi aktif.');
        }

        $event->modules()->delete();
        $event->checkinPoints()->delete();
        $event->categories()->delete();
        $event->delete();

        return back()->with('success', 'Event draft berhasil dihapus.');
    }

    public function updateStatus(Event $event, Request $request, TransitionEventLifecycleAction $action): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, $event, 'events.manage');

        $validated = $request->validate([
            'status' => 'required|string|in:draft,ready,live,completed,archived',
        ]);

        $targetStatus = EventStatus::from($validated['status']);
        $action->execute($event, $targetStatus);

        return back()->with('success', "Event status transitioned to {$targetStatus->value}.");
    }

    public function duplicate(Event $event, Request $request, DuplicateEventTemplateAction $action): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, $event, 'events.manage');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:events,slug',
        ]);

        $action->execute($event, $validated['name'], $validated['slug']);

        return back()->with('success', 'Event template duplicated successfully without participants.');
    }

    public function publish(Event $event, Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, $event, 'events.manage');

        $validated = $request->validate([
            'section' => 'required|string|in:landing,agenda,bracket',
            'state' => 'required|boolean',
        ]);

        $branding = $event->branding ?? [];
        $publishedSections = $branding['published_sections'] ?? [];

        if ($validated['state']) {
            if (! in_array($validated['section'], $publishedSections, true)) {
                $publishedSections[] = $validated['section'];
            }
        } else {
            $publishedSections = array_values(array_filter(
                $publishedSections,
                fn ($s) => $s !== $validated['section']
            ));
        }

        $branding['published_sections'] = $publishedSections;

        $event->update([
            'branding' => $branding,
            'published_at' => ! empty($publishedSections) ? ($event->published_at ?? now()) : null,
        ]);

        $statusText = $validated['state'] ? 'dipublikasikan' : 'ditarik dari publik';

        return back()->with('success', "Bagian {$validated['section']} berhasil {$statusText}.");
    }
}
