<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Actions\Competitions\SeedAascTournamentDataAction;
use App\Models\Activity;
use App\Models\ActivityEnrollment;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Room;
use App\Models\RoomAssignment;
use Illuminate\Database\Seeder;

class AascAgendaAndCompetitionsSeeder extends Seeder
{
    public function run(): void
    {
        $event = Event::where('slug', 'aasc-alamtri')->first();
        if (! $event) {
            return;
        }

        $activitiesData = [
            [
                'title' => 'Opening Ceremony AASC 2026',
                'description' => 'Upacara pembukaan resmi Alamtri All Stars Championship 2026 dan defile atlet.',
                'starts_at' => '2026-10-03 08:00:00',
                'ends_at' => '2026-10-03 09:00:00',
                'venue' => 'Main Arena Alamtri',
                'kind' => 'keynote',
                'speaker' => 'Direktur Utama & Komite Olahraga Alamtri',
                'capacity' => 500,
            ],
            [
                'title' => 'Pertandingan Basket Putra SMF-01 (TIM BASKET BLUE vs TOSCA)',
                'description' => 'Babak semifinal pembuka turnamen Basket Putra AASC 2026.',
                'starts_at' => '2026-10-03 09:00:00',
                'ends_at' => '2026-10-03 10:00:00',
                'venue' => 'Lapangan Basket Court 1',
                'kind' => 'tournament',
                'speaker' => 'Wasit Utama Perbasi',
                'capacity' => 200,
            ],
            [
                'title' => 'Badminton Ganda Putra - Round of 32 & 16',
                'description' => 'Pertandingan serentak babak penyisihan 32 besar dan 16 besar ganda putra.',
                'starts_at' => '2026-10-03 09:00:00',
                'ends_at' => '2026-10-03 14:30:00',
                'venue' => 'Hall Bulutangkis Alamtri',
                'kind' => 'tournament',
                'speaker' => 'Tim Wasit PBSI',
                'capacity' => 250,
            ],
            [
                'title' => 'Badminton Ganda Putri - Round of 16 & Quarter Finals',
                'description' => 'Pertandingan babak 16 besar dan perempat final ganda putri.',
                'starts_at' => '2026-10-03 10:30:00',
                'ends_at' => '2026-10-03 14:30:00',
                'venue' => 'Hall Bulutangkis Court 2',
                'kind' => 'tournament',
                'speaker' => 'Tim Wasit PBSI',
                'capacity' => 200,
            ],
            [
                'title' => 'Pertandingan Basket Putra SMF-02 (GREEN vs ORANGE)',
                'description' => 'Babak semifinal kedua perebutan tiket ke partai puncak Grand Final.',
                'starts_at' => '2026-10-03 12:00:00',
                'ends_at' => '2026-10-03 13:00:00',
                'venue' => 'Lapangan Basket Court 1',
                'kind' => 'tournament',
                'speaker' => 'Wasit Utama Perbasi',
                'capacity' => 200,
            ],
            [
                'title' => 'Badminton Ganda Putra & Putri - Semifinals',
                'description' => 'Babak semifinal penentuan juara ganda putra dan putri AASC 2026.',
                'starts_at' => '2026-10-17 08:30:00',
                'ends_at' => '2026-10-17 10:30:00',
                'venue' => 'Main Arena Alamtri',
                'kind' => 'tournament',
                'speaker' => 'Tim Wasit PBSI',
                'capacity' => 300,
            ],
            [
                'title' => 'Perebutan Juara 3 & 4 (Basket & Badminton)',
                'description' => 'Laga perebutan medali perunggu cabang Basket dan Badminton.',
                'starts_at' => '2026-10-17 11:00:00',
                'ends_at' => '2026-10-17 12:30:00',
                'venue' => 'Main Arena Alamtri',
                'kind' => 'tournament',
                'speaker' => 'Dave Tandra (Wasit Utama)',
                'capacity' => 300,
            ],
            [
                'title' => 'Grand Final Basket Putra (TIM BASKET BLUE vs GREEN)',
                'description' => 'Pertandingan puncak perebutan gelar Juara 1 Basket Putra AASC 2026.',
                'starts_at' => '2026-10-17 14:00:00',
                'ends_at' => '2026-10-17 15:30:00',
                'venue' => 'Main Arena Alamtri',
                'kind' => 'tournament',
                'speaker' => 'Wasit Utama Perbasi',
                'capacity' => 300,
            ],
            [
                'title' => 'Grand Final Badminton Ganda Putra & Putri & Awarding Ceremony',
                'description' => 'Partai puncak dilanjutkan seremonial penyerahan piala dan medali Juara 1-4.',
                'starts_at' => '2026-10-17 15:30:00',
                'ends_at' => '2026-10-17 18:30:00',
                'venue' => 'Main Arena Alamtri',
                'kind' => 'keynote',
                'speaker' => 'Manajemen Alamtri & Dewan Juri',
                'capacity' => 350,
            ],
        ];

        $activities = [];
        foreach ($activitiesData as $act) {
            $activities[] = Activity::updateOrCreate(
                ['event_id' => $event->id, 'title' => $act['title']],
                array_merge($act, ['status' => 'published', 'visibility' => 'public'])
            );
        }

        // Bulk insert activity enrollments
        $participants = EventParticipant::where('event_id', $event->id)->get();
        $existingEnrollments = ActivityEnrollment::whereIn('activity_id', collect($activities)->pluck('id'))
            ->get(['activity_id', 'event_participant_id'])
            ->map(fn ($e) => "{$e->activity_id}_{$e->event_participant_id}")
            ->flip();

        $enrollmentsToInsert = [];
        $now = now();
        foreach ($participants as $ep) {
            foreach ($activities as $act) {
                $key = "{$act->id}_{$ep->id}";
                if (! isset($existingEnrollments[$key])) {
                    $enrollmentsToInsert[] = [
                        'activity_id' => $act->id,
                        'event_participant_id' => $ep->id,
                        'status' => 'confirmed',
                        'enrolled_at' => $now,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }
        }
        if (! empty($enrollmentsToInsert)) {
            ActivityEnrollment::insert($enrollmentsToInsert);
        }

        // Hotel Rooms
        $room1 = Room::updateOrCreate(
            ['event_id' => $event->id, 'room_number' => '301'],
            [
                'hotel_name' => 'Hotel Santika Premiere Alamtri',
                'room_type' => 'Deluxe Twin Bed',
                'capacity' => 2,
            ]
        );
        $room2 = Room::updateOrCreate(
            ['event_id' => $event->id, 'room_number' => '302'],
            [
                'hotel_name' => 'Hotel Santika Premiere Alamtri',
                'room_type' => 'Deluxe Twin Bed',
                'capacity' => 2,
            ]
        );

        $blueTeam = EventParticipant::where('registration_number', 'EP-WXRJPX5P')->first();
        if ($blueTeam) {
            RoomAssignment::updateOrCreate(
                ['event_participant_id' => $blueTeam->id],
                [
                    'room_id' => $room1->id,
                    'check_in_date' => '2026-10-02',
                    'check_out_date' => '2026-10-18',
                    'status' => 'confirmed',
                    'notes' => 'Akomodasi Atlet Tim Basket Blue',
                ]
            );
        }

        $greenTeam = EventParticipant::where('registration_number', 'EP-BMWY5ILR')->first();
        if ($greenTeam) {
            RoomAssignment::updateOrCreate(
                ['event_participant_id' => $greenTeam->id],
                [
                    'room_id' => $room2->id,
                    'check_in_date' => '2026-10-02',
                    'check_out_date' => '2026-10-18',
                    'status' => 'confirmed',
                    'notes' => 'Akomodasi Atlet Tim Basket Green',
                ]
            );
        }

        // Execute tournament fixture seeding action from CSV bagan
        (new SeedAascTournamentDataAction)->execute($event);
    }
}
