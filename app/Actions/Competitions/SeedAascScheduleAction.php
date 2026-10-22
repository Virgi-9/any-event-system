<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Models\Activity;
use App\Models\ActivityEnrollment;
use App\Models\Event;
use App\Models\EventParticipant;
use Carbon\Carbon;

class SeedAascScheduleAction
{
    public function execute(Event $event): void
    {
        ActivityEnrollment::whereHas('activity', fn ($q) => $q->where('event_id', $event->id))->delete();
        Activity::where('event_id', $event->id)->delete();

        $schedule = [
            [
                'title' => 'Pertandingan Basket Putra SMF-01 (BLUE vs TOSCA)',
                'description' => 'Babak semifinal pembuka turnamen Basket Putra AASC 2026.',
                'speaker' => 'Wasit Resmi Perbasi',
                'venue' => 'Lapangan Basket Court 1',
                'starts_at' => Carbon::parse('2026-10-03 09:00:00'),
                'ends_at' => Carbon::parse('2026-10-03 10:00:00'),
                'capacity' => 150,
            ],
            [
                'title' => 'Badminton Ganda Putra - Round of 32 & 16',
                'description' => 'Pertandingan serentak babak penyisihan 32 besar dan 16 besar ganda putra.',
                'speaker' => 'Wasit Resmi PBSI',
                'venue' => 'Hall Bulutangkis Alamtri',
                'starts_at' => Carbon::parse('2026-10-03 09:00:00'),
                'ends_at' => Carbon::parse('2026-10-03 14:30:00'),
                'capacity' => 200,
            ],
            [
                'title' => 'Pertandingan Basket Putra SMF-02 (GREEN vs ORANGE)',
                'description' => 'Babak semifinal kedua perebutan tiket ke partai puncak Grand Final.',
                'speaker' => 'Wasit Resmi Perbasi',
                'venue' => 'Lapangan Basket Court 1',
                'starts_at' => Carbon::parse('2026-10-03 12:00:00'),
                'ends_at' => Carbon::parse('2026-10-03 13:00:00'),
                'capacity' => 150,
            ],
            [
                'title' => 'Badminton Ganda Putra - Quarter Finals',
                'description' => 'Perebutan tiket 4 besar semifinal Badminton Ganda Putra.',
                'speaker' => 'Wasit Resmi PBSI',
                'venue' => 'Hall Bulutangkis Alamtri',
                'starts_at' => Carbon::parse('2026-10-03 15:00:00'),
                'ends_at' => Carbon::parse('2026-10-03 16:30:00'),
                'capacity' => 200,
            ],
            [
                'title' => 'Badminton Ganda Putra - Semifinals (SMF-01 & SMF-02)',
                'description' => 'Babak semifinal penentuan juara ganda putra AASC 2026.',
                'speaker' => 'Wasit Resmi PBSI',
                'venue' => 'Court Badminton Utama',
                'starts_at' => Carbon::parse('2026-10-17 09:00:00'),
                'ends_at' => Carbon::parse('2026-10-17 10:30:00'),
                'capacity' => 250,
            ],
            [
                'title' => 'Perebutan Juara 3 & 4 (Basket & Badminton)',
                'description' => 'Laga perebutan medali perunggu cabang Basket dan Badminton.',
                'speaker' => 'Wasit Resmi Perbasi & PBSI',
                'venue' => 'Main Arena Alamtri',
                'starts_at' => Carbon::parse('2026-10-17 11:00:00'),
                'ends_at' => Carbon::parse('2026-10-17 12:30:00'),
                'capacity' => 250,
            ],
            [
                'title' => 'Grand Final Basket Putra (TIM BASKET BLUE vs GREEN)',
                'description' => 'Pertandingan puncak perebutan gelar Juara 1 Basket Putra AASC 2026.',
                'speaker' => 'Wasit Utama Perbasi',
                'venue' => 'Main Arena Alamtri',
                'starts_at' => Carbon::parse('2026-10-17 14:00:00'),
                'ends_at' => Carbon::parse('2026-10-17 15:30:00'),
                'capacity' => 300,
            ],
            [
                'title' => 'Grand Final Badminton Ganda Putra & Awarding Ceremony',
                'description' => 'Partai puncak ganda putra dilanjutkan seremonial penyerahan piala dan medali.',
                'speaker' => 'Budi Santoso & Dewan Juri',
                'venue' => 'Main Arena Alamtri',
                'starts_at' => Carbon::parse('2026-10-17 15:30:00'),
                'ends_at' => Carbon::parse('2026-10-17 18:30:00'),
                'capacity' => 350,
            ],
        ];

        $participants = EventParticipant::where('event_id', $event->id)->get();

        foreach ($schedule as $act) {
            $created = Activity::create(['event_id' => $event->id, ...$act]);
            foreach ($participants->take(12) as $ep) {
                ActivityEnrollment::firstOrCreate(['activity_id' => $created->id, 'event_participant_id' => $ep->id], ['enrolled_at' => now()]);
            }
        }
    }
}
