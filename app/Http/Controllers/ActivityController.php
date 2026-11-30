<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Authorization\EventAuthorization;
use App\Models\Activity;
use App\Models\ActivityEnrollment;
use App\Models\Event;
use App\Models\EventParticipant;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ActivityController extends Controller
{
    public function index(Request $request): Response
    {
        $allEvents = Event::orderBy('start_date', 'desc')->get(['id', 'name', 'slug', 'status']);
        $eventId = $request->query('event_id');

        $event = $eventId
            ? Event::find($eventId)
            : (Event::where('status', 'live')->latest()->first() ?? Event::latest()->first());

        if (! $event) {
            return Inertia::render('Agenda/Index', [
                'event' => null,
                'events' => [],
                'activities' => [],
                'availableSpeakers' => [],
                'availableParticipants' => [],
            ]);
        }

        $activities = Activity::with(['enrollments.eventParticipant.participant', 'enrollments.eventParticipant.category'])
            ->where('event_id', $event->id)
            ->orderBy('starts_at')
            ->get()
            ->map(function (Activity $act, int $index): array {
                $start = Carbon::parse($act->starts_at);
                $end = Carbon::parse($act->ends_at);

                return [
                    'id' => (string) $act->id,
                    'reference' => 'ACT-'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT),
                    'title' => $act->title,
                    'description' => $act->description ?? '',
                    'day' => $start->day > 10 ? 2 : 1,
                    'date' => $start->format('Y-m-d'),
                    'startTime' => $start->format('H:i'),
                    'endTime' => $end->format('H:i'),
                    'location' => $act->venue ?? 'Main Stage',
                    'type' => str_contains(strtolower($act->title), 'basket') ? 'tournament' : (str_contains(strtolower($act->title), 'workshop') ? 'workshop' : 'keynote'),
                    'capacity' => $act->capacity ?? 100,
                    'enrolledCount' => $act->enrollments->count(),
                    'waitlistCount' => 0,
                    'isOnline' => ! empty($act->online_access),
                    'streamUrl' => $act->online_access,
                    'isEncryptedSecret' => false,
                    'attendanceMethod' => 'staff_verified',
                    'publicationStatus' => $act->status ?? 'published',
                    'speakers' => $act->speaker ? [
                        [
                            'id' => 'spk_'.$act->id,
                            'name' => $act->speaker,
                            'organization' => 'Speaker',
                        ],
                    ] : [],
                    'enrolledGuests' => $act->enrollments->map(fn ($enr) => [
                        'id' => (string) $enr->id,
                        'name' => $enr->eventParticipant?->participant?->name ?? 'Peserta '.$enr->event_participant_id,
                        'category' => $enr->eventParticipant?->category?->name ?? 'General',
                        'organization' => $enr->eventParticipant?->participant?->organization ?? '-',
                        'status' => $enr->status ?? 'confirmed',
                    ])->values()->all(),
                ];
            });

        $realParticipants = EventParticipant::with('participant', 'category')
            ->where('event_id', $event->id)
            ->get();

        $availableSpeakers = $realParticipants->map(fn ($ep) => [
            'id' => (string) $ep->id,
            'name' => $ep->participant?->name ?? 'Participant',
            'organization' => $ep->participant?->organization ?? ($ep->category?->name ?? 'Delegasi'),
        ])->values()->all();

        $availableParticipants = $realParticipants->map(fn ($ep) => [
            'id' => (string) $ep->id,
            'name' => $ep->participant?->name ?? 'Unknown',
            'category' => $ep->category?->name ?? 'Regular',
            'organization' => $ep->participant?->organization ?? '-',
            'reference' => $ep->registration_number,
        ])->values()->all();

        return Inertia::render('Agenda/Index', [
            'event' => [
                'id' => $event->id,
                'name' => $event->name,
            ],
            'events' => $allEvents->map(fn ($e) => [
                'id' => $e->id,
                'name' => $e->name,
                'slug' => $e->slug,
                'status' => $e->status instanceof \BackedEnum ? $e->status->value : (string) $e->status,
            ]),
            'initialActivities' => $activities,
            'availableSpeakers' => $availableSpeakers,
            'availableParticipants' => $availableParticipants,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'event_id' => 'nullable|exists:events,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'venue' => 'nullable|string|max:255',
            'speaker' => 'nullable|string|max:255',
            'starts_at' => 'required|date',
            'ends_at' => 'required|date|after_or_equal:starts_at',
            'capacity' => 'nullable|integer|min:1',
            'is_online' => 'nullable|boolean',
            'stream_url' => 'nullable|string|max:500',
        ]);

        $eventId = $validated['event_id'] ?? null;
        $event = $eventId ? Event::find($eventId) : (Event::where('status', 'live')->latest()->first() ?? Event::latest()->first());
        if (! $event) {
            return back()->withErrors(['event' => 'Tidak ada event aktif yang ditemukan.']);
        }

        Activity::create([
            'event_id' => $event->id,
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'venue' => $validated['venue'] ?? 'Main Stage',
            'speaker' => $validated['speaker'] ?? null,
            'starts_at' => $validated['starts_at'],
            'ends_at' => $validated['ends_at'],
            'capacity' => $validated['capacity'] ?? 100,
            'visibility' => 'public',
            'status' => 'published',
            'online_access' => ! empty($validated['is_online']) ? ($validated['stream_url'] ?? null) : null,
        ]);

        return back()->with('success', 'Sesi agenda berhasil ditambahkan ke database.');
    }

    public function enroll(Request $request, Activity $activity): RedirectResponse
    {
        $validated = $request->validate([
            'event_participant_id' => 'required|exists:event_participants,id',
        ]);

        return DB::transaction(function () use ($activity, $validated) {
            $locked = Activity::where('id', $activity->id)->lockForUpdate()->firstOrFail();

            if ($locked->capacity && $locked->enrollments()->count() >= $locked->capacity) {
                return back()->withErrors(['capacity' => 'Kapasitas sesi agenda ini sudah penuh.']);
            }

            $epId = (int) $validated['event_participant_id'];
            $hasOverlap = ActivityEnrollment::where('event_participant_id', $epId)
                ->whereHas('activity', function ($q) use ($locked) {
                    $q->where('id', '!=', $locked->id)
                        ->where(function ($sub) use ($locked) {
                            $sub->whereBetween('starts_at', [$locked->starts_at, $locked->ends_at])
                                ->orWhereBetween('ends_at', [$locked->starts_at, $locked->ends_at]);
                        });
                })
                ->exists();

            ActivityEnrollment::firstOrCreate([
                'activity_id' => $locked->id,
                'event_participant_id' => $epId,
            ], [
                'enrolled_at' => now(),
            ]);

            $msg = $hasOverlap
                ? 'Peserta berhasil didaftarkan (Peringatan: Terdapat potensi jadwal bentrok dengan sesi lain).'
                : 'Peserta berhasil didaftarkan ke sesi agenda.';

            return back()->with('success', $msg);
        });
    }

    /**
     * FR-A03: Reveal streaming URL/secret only to authorized eligible attendees or staff.
     */
    public function getOnlineAccess(Activity $activity, Request $request): JsonResponse
    {
        $user = $request->user();
        $participantId = $request->session()->get('portal_participant_id');

        $isAuthorizedStaff = $user && EventAuthorization::can($user, $activity->event, 'events.manage');
        $isEnrolledParticipant = false;

        if ($participantId) {
            $ep = EventParticipant::find($participantId);
            if ($ep && (int) $ep->event_id === (int) $activity->event_id) {
                $isEnrolledParticipant = ActivityEnrollment::where('activity_id', $activity->id)
                    ->where('event_participant_id', $participantId)
                    ->exists();
            }
        }

        if (! $isAuthorizedStaff && ! $isEnrolledParticipant) {
            return response()->json([
                'error' => 'Anda tidak memiliki hak akses atau belum terdaftar pada sesi ini.',
            ], 403);
        }

        return response()->json([
            'title' => $activity->title,
            'online_access' => $activity->online_access ?? 'https://stream.internal.alamtri.id/live/session-'.$activity->id,
            'starts_at' => $activity->starts_at?->toISOString(),
            'ends_at' => $activity->ends_at?->toISOString(),
        ]);
    }

    /**
     * FR-A04: Record participant portal online self-check-in.
     */
    public function selfCheckin(Activity $activity, Request $request): JsonResponse
    {
        $participantId = $request->session()->get('portal_participant_id');
        if (! $participantId) {
            return response()->json(['error' => 'Sesi portal tidak valid.'], 401);
        }

        $ep = EventParticipant::find($participantId);
        if (! $ep) {
            return response()->json(['error' => 'Data peserta tidak ditemukan.'], 404);
        }

        if ((int) $ep->event_id !== (int) $activity->event_id) {
            return response()->json(['error' => 'Kegiatan tidak sesuai dengan event peserta.'], 403);
        }

        $enrollment = ActivityEnrollment::where('activity_id', $activity->id)
            ->where('event_participant_id', $ep->id)
            ->first();

        if (! $enrollment) {
            return response()->json(['error' => 'Peserta belum terdaftar pada sesi agenda ini.'], 403);
        }

        $enrollment->update([
            'attended_at' => now(),
            'status' => 'confirmed',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Kehadiran online mandiri berhasil dicatat.',
            'attended_at' => $enrollment->attended_at->toISOString(),
        ]);
    }
}
