<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Activity;
use App\Models\ActivityEnrollment;
use App\Models\Event;
use App\Models\EventParticipant;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ActivityController extends Controller
{
    public function index(): Response
    {
        $event = Event::where('status', 'live')->latest()->first() ?? Event::latest()->first();

        if (! $event) {
            return Inertia::render('Agenda/Index', [
                'event' => null,
                'activities' => [],
                'availableSpeakers' => [],
            ]);
        }

        $this->ensureDefaultActivities($event);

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
                    'description' => $act->description ?? 'Sesi kegiatan resmi dalam rangkaian agenda acara.',
                    'day' => $start->day > 10 ? 2 : 1,
                    'date' => $start->format('Y-m-d'),
                    'startTime' => $start->format('H:i'),
                    'endTime' => $end->format('H:i'),
                    'location' => $act->venue ?? 'Main Stage',
                    'type' => str_contains(strtolower($act->title), 'basket') ? 'tournament' : (str_contains(strtolower($act->title), 'workshop') ? 'workshop' : 'keynote'),
                    'capacity' => $act->capacity ?? 100,
                    'enrolledCount' => $act->enrollments->count(),
                    'waitlistCount' => 0,
                    'isOnline' => false,
                    'streamUrl' => null,
                    'isEncryptedSecret' => false,
                    'attendanceMethod' => 'staff_verified',
                    'publicationStatus' => 'published',
                    'speakers' => $act->speaker ? [
                        [
                            'id' => 'spk_'.$act->id,
                            'name' => $act->speaker,
                            'organization' => 'Komite Pelaksana Acara',
                        ],
                    ] : [],
                    'enrolledGuests' => $act->enrollments->map(fn ($enr) => [
                        'id' => (string) $enr->id,
                        'name' => $enr->eventParticipant?->participant?->name ?? 'Peserta '.$enr->event_participant_id,
                        'category' => $enr->eventParticipant?->category?->name ?? 'Kontingen',
                        'organization' => $enr->eventParticipant?->participant?->organization ?? 'AASC 2026',
                        'status' => 'confirmed',
                    ])->values()->all(),
                ];
            });

        return Inertia::render('Agenda/Index', [
            'event' => [
                'id' => $event->id,
                'name' => $event->name,
            ],
            'initialActivities' => $activities,
            'availableSpeakers' => [
                ['id' => 'spk_01', 'name' => 'Budi Santoso', 'organization' => 'Ketua Panitia Pelaksana AASC 2026'],
                ['id' => 'spk_02', 'name' => 'Wasit Resmi Perbasi', 'organization' => 'Komisi Wasit & Perangkat Pertandingan'],
                ['id' => 'spk_03', 'name' => 'Coach Alex Pratama', 'organization' => 'Pelatih Kepala & Evaluator Taktik'],
                ['id' => 'spk_04', 'name' => 'dr. Dian Permata', 'organization' => 'Koordinator Medis Lapangan'],
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'venue' => 'nullable|string|max:255',
            'speaker' => 'nullable|string|max:255',
            'starts_at' => 'required|date',
            'ends_at' => 'required|date|after_or_equal:starts_at',
            'capacity' => 'nullable|integer|min:1',
        ]);

        $event = Event::where('status', 'live')->latest()->first() ?? Event::latest()->first();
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

    private function ensureDefaultActivities(Event $event): void
    {
        if (Activity::where('event_id', $event->id)->count() > 0) {
            return;
        }

        $now = now()->setTime(9, 0);

        $defaultSchedule = [
            [
                'title' => 'Opening Ceremony & Registrasi Kontingen',
                'description' => 'Pembukaan resmi AASC 2026, sambutan dewan juri, dan verifikasi berkas kontingen.',
                'speaker' => 'Budi Santoso',
                'venue' => 'Main Stage',
                'starts_at' => $now->copy(),
                'ends_at' => $now->copy()->addMinutes(90),
                'capacity' => 200,
            ],
            [
                'title' => 'Semifinal Turnamen Basket AASC (SF-01 & SF-02)',
                'description' => 'Babak gugur semifinal mempertemukan 4 tim terbaik ke babak final.',
                'speaker' => 'Wasit Resmi Perbasi',
                'venue' => 'Arena Stage',
                'starts_at' => $now->copy()->addHours(2),
                'ends_at' => $now->copy()->addHours(5),
                'capacity' => 150,
            ],
            [
                'title' => 'Workshop Strategi Pertandingan & Sportivitas',
                'description' => 'Sesi taktik dan pendalaman aturan FIBA untuk kapten tim dan pelatih.',
                'speaker' => 'Coach Alex Pratama',
                'venue' => 'Breakout Room A',
                'starts_at' => $now->copy()->addHours(5)->addMinutes(30),
                'ends_at' => $now->copy()->addHours(7),
                'capacity' => 60,
            ],
            [
                'title' => 'Grand Final Basket & Awarding Ceremony',
                'description' => 'Pertandingan puncak perebutan juara 1 dan penyerahan piala serta medali.',
                'speaker' => 'Budi Santoso',
                'venue' => 'Main Stage',
                'starts_at' => $now->copy()->addHours(7)->addMinutes(30),
                'ends_at' => $now->copy()->addHours(9)->addMinutes(30),
                'capacity' => 250,
            ],
        ];

        foreach ($defaultSchedule as $act) {
            $created = Activity::create([
                'event_id' => $event->id,
                ...$act,
            ]);

            // Auto-enroll a few participants for real count
            $participants = EventParticipant::where('event_id', $event->id)->take(8)->get();
            foreach ($participants as $ep) {
                ActivityEnrollment::firstOrCreate([
                    'activity_id' => $created->id,
                    'event_participant_id' => $ep->id,
                ], [
                    'enrolled_at' => now(),
                ]);
            }
        }
    }
}
