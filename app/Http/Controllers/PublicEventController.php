<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Activity;
use App\Models\Event;
use Inertia\Inertia;
use Inertia\Response;

class PublicEventController extends Controller
{
    public function show(string $slug): Response
    {
        $event = Event::with('client')
            ->where('slug', $slug)
            ->firstOrFail();

        $activities = Activity::where('event_id', $event->id)
            ->where('visibility', '!=', 'private')
            ->orderBy('starts_at')
            ->take(6)
            ->get()
            ->map(fn (Activity $act) => [
                'id' => (string) $act->id,
                'title' => $act->title,
                'timeRange' => ($act->starts_at && $act->ends_at)
                    ? $act->starts_at->format('H:i').' - '.$act->ends_at->format('H:i').' WIB'
                    : 'TBA',
                'dayFormatted' => $act->starts_at?->format('d M Y') ?? 'TBA',
                'venue' => $act->venue ?? 'Main Hall',
                'kind' => $act->kind,
            ]);

        return Inertia::render('Public/EventLanding', [
            'event' => [
                'id' => (string) $event->id,
                'name' => $event->name,
                'slug' => $event->slug,
                'description' => $event->description,
                'location' => $event->location,
                'client' => $event->client?->name ?? 'Penyelenggara Resmi',
                'startDate' => $event->start_date?->format('d M Y'),
                'endDate' => $event->end_date?->format('d M Y'),
                'status' => $event->status->value,
            ],
            'highlightActivities' => $activities,
        ]);
    }

    public function agenda(string $slug): Response
    {
        $event = Event::with('client')
            ->where('slug', $slug)
            ->firstOrFail();

        $activities = Activity::where('event_id', $event->id)
            ->where('visibility', '!=', 'private')
            ->orderBy('starts_at')
            ->get()
            ->map(fn (Activity $act) => [
                'id' => (string) $act->id,
                'title' => $act->title,
                'description' => $act->description ?? '',
                'timeRange' => ($act->starts_at && $act->ends_at)
                    ? $act->starts_at->format('H:i').' - '.$act->ends_at->format('H:i').' WIB'
                    : 'TBA',
                'dayFormatted' => $act->starts_at?->format('l, d M Y') ?? 'TBA',
                'startsAt' => $act->starts_at?->toISOString(),
                'venue' => $act->venue ?? 'Main Stage',
                'kind' => $act->kind,
            ]);

        return Inertia::render('Public/Agenda', [
            'event' => [
                'id' => (string) $event->id,
                'name' => $event->name,
                'slug' => $event->slug,
                'client' => $event->client?->name ?? 'Penyelenggara Resmi',
                'startDate' => $event->start_date?->format('d M Y'),
                'location' => $event->location ?? 'Venue Acara',
            ],
            'activities' => $activities,
        ]);
    }
}
