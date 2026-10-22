<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\CompetitionEntryStatus;
use App\Enums\CompetitionEntryType;
use App\Enums\CompetitionModel;
use App\Enums\CompetitionStageFormat;
use App\Enums\CompetitionStageStatus;
use App\Enums\CompetitionStatus;
use App\Enums\CompetitionVisibility;
use App\Enums\MatchStatus;
use App\Enums\ResultSubmissionStatus;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionMatch;
use App\Models\CompetitionStage;
use App\Models\Event;
use App\Models\MatchGame;
use App\Models\MatchResultConfirmation;
use App\Models\MatchSlot;
use App\Models\ResultLine;
use App\Models\ResultSubmission;
use App\Models\Team;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Str;

class SeedAascTournamentDataAction
{
    public function execute(Event $event): void
    {
        $user = User::first();
        $this->seedBasketCompetition($event, $user);
        $this->seedBadmintonCompetition($event, $user);
        (new SeedAascScheduleAction)->execute($event);
    }

    private function seedBasketCompetition(Event $event, ?User $user): void
    {
        $comp = Competition::firstOrCreate(
            ['event_id' => $event->id, 'name' => 'AASC 2026 - Basket Putra'],
            [
                'game_label' => 'Basket Putra',
                'model' => CompetitionModel::HeadToHead->value,
                'entry_type' => CompetitionEntryType::Team->value,
                'configuration_version' => 1,
                'configuration_snapshot' => [
                    'scoring' => ['outcome_points' => ['win' => 3, 'draw' => 1, 'loss' => 0]],
                    'metrics' => ['score' => ['order' => 'desc']],
                ],
                'status' => CompetitionStatus::Live->value,
                'visibility' => CompetitionVisibility::Public->value,
                'roster_edit_enabled' => true,
                'captain_submission_enabled' => true,
                'captain_disputes_enabled' => true,
            ]
        );

        $stage = CompetitionStage::firstOrCreate(
            ['competition_id' => $comp->id, 'sequence' => 1],
            [
                'name' => 'Bagan Sistem Gugur (Knockout)',
                'format' => CompetitionStageFormat::SingleElimination->value,
                'configuration' => ['best_of' => 1],
                'status' => CompetitionStageStatus::Completed,
            ]
        );

        $basketTeams = ['TIM BASKET BLUE', 'TIM BASKET TOSCA', 'TIM BASKET GREEN', 'TIM BASKET ORANGE'];
        $entries = [];
        foreach ($basketTeams as $idx => $name) {
            $team = Team::firstOrCreate(['event_id' => $event->id, 'reference' => 'TEAM-'.Str::slug($name)], ['name' => $name]);
            $entries[$name] = CompetitionEntry::firstOrCreate(
                ['competition_id' => $comp->id, 'team_id' => $team->id],
                ['reference' => 'ENT-B-'.($idx + 1), 'display_name' => $name, 'seed' => $idx + 1, 'status' => CompetitionEntryStatus::Approved]
            );
        }

        $basketFixtures = [
            [
                'ref' => 'SMF-01', 'round' => 1, 'name' => 'Semifinals',
                'teamA' => 'TIM BASKET BLUE', 'teamB' => 'TIM BASKET TOSCA',
                'scoreA' => 55, 'scoreB' => 16, 'court' => 'Lapangan Basket Court 1',
                'time' => '09:00 - 10:00 WIB', 'date' => '2026-10-03 09:00:00',
                'note' => 'Skor resmi semifinal 1 Basket Putra disahkan wasit Perbasi.',
            ],
            [
                'ref' => 'SMF-02', 'round' => 1, 'name' => 'Semifinals',
                'teamA' => 'TIM BASKET GREEN', 'teamB' => 'TIM BASKET ORANGE',
                'scoreA' => 20, 'scoreB' => 8, 'court' => 'Lapangan Basket Court 1',
                'time' => '12:00 - 13:00 WIB', 'date' => '2026-10-03 12:00:00',
                'note' => 'Skor resmi semifinal 2 Basket Putra disahkan wasit Perbasi.',
            ],
            [
                'ref' => 'P34-01', 'round' => 2, 'name' => 'Perebutan Juara 3 & 4',
                'teamA' => 'TIM BASKET TOSCA', 'teamB' => 'TIM BASKET ORANGE',
                'scoreA' => 21, 'scoreB' => 8, 'court' => 'Lapangan Basket Court 1',
                'time' => '11:00 - 12:00 WIB', 'date' => '2026-10-17 11:00:00',
                'note' => 'TIM BASKET TOSCA Juara 3, TIM BASKET ORANGE Juara 4.',
            ],
            [
                'ref' => 'FNL-01', 'round' => 2, 'name' => 'Grand Finals',
                'teamA' => 'TIM BASKET BLUE', 'teamB' => 'TIM BASKET GREEN',
                'scoreA' => 42, 'scoreB' => 28, 'court' => 'Lapangan Utama Arena',
                'time' => '14:00 - 15:30 WIB', 'date' => '2026-10-17 14:00:00',
                'note' => 'TIM BASKET BLUE Juara 1 AASC 2026, TIM BASKET GREEN Juara 2.',
            ],
        ];

        $this->saveFixtures($stage->id, $entries, $basketFixtures, $user);
    }

    private function seedBadmintonCompetition(Event $event, ?User $user): void
    {
        $comp = Competition::firstOrCreate(
            ['event_id' => $event->id, 'name' => 'AASC 2026 - Badminton Ganda Putra'],
            [
                'game_label' => 'Badminton Ganda Putra',
                'model' => CompetitionModel::HeadToHead->value,
                'entry_type' => CompetitionEntryType::Team->value,
                'configuration_version' => 1,
                'configuration_snapshot' => [
                    'scoring' => ['outcome_points' => ['win' => 3, 'draw' => 0, 'loss' => 0]],
                    'metrics' => ['score' => ['order' => 'desc']],
                ],
                'status' => CompetitionStatus::Live->value,
                'visibility' => CompetitionVisibility::Public->value,
                'roster_edit_enabled' => true,
                'captain_submission_enabled' => true,
                'captain_disputes_enabled' => true,
            ]
        );

        $stage = CompetitionStage::firstOrCreate(
            ['competition_id' => $comp->id, 'sequence' => 1],
            [
                'name' => 'Bagan Sistem Gugur (Knockout)',
                'format' => CompetitionStageFormat::SingleElimination->value,
                'configuration' => ['best_of' => 3],
                'status' => CompetitionStageStatus::Completed,
            ]
        );

        $badmintonPairs = [
            'FAHMI ZUL FIKRI / NUR MUHAMMAD JULIAN (SIS)',
            'YOYOK ADI PRASTYO / FAELASUF (SIS)',
            'ANGGI APRILLIYANTO  / SUHENDAR (SIS)',
            'M. RICO BUDI SAPUTRA / KELASWARA CITRA (AMC)',
        ];

        $entries = [];
        foreach ($badmintonPairs as $idx => $name) {
            $cleanName = trim($name);
            $team = Team::firstOrCreate(['event_id' => $event->id, 'reference' => 'TEAM-BAD-'.Str::slug($cleanName)], ['name' => $cleanName]);
            $entries[$cleanName] = CompetitionEntry::firstOrCreate(
                ['competition_id' => $comp->id, 'team_id' => $team->id],
                ['reference' => 'ENT-BAD-'.($idx + 1), 'display_name' => $cleanName, 'seed' => $idx + 1, 'status' => CompetitionEntryStatus::Approved]
            );
        }

        $badmintonFixtures = [
            [
                'ref' => 'SMF-01', 'round' => 1, 'name' => 'Semifinals',
                'teamA' => 'FAHMI ZUL FIKRI / NUR MUHAMMAD JULIAN (SIS)',
                'teamB' => 'ANGGI APRILLIYANTO  / SUHENDAR (SIS)',
                'scoreA' => 2, 'scoreB' => 0, 'court' => 'Court Badminton 1',
                'time' => '09:00 - 10:30 WIB', 'date' => '2026-10-17 09:00:00',
                'note' => 'Skor set: 21-18, 21-14. Fahmi/Julian melaju ke Babak Final.',
            ],
            [
                'ref' => 'SMF-02', 'round' => 1, 'name' => 'Semifinals',
                'teamA' => 'YOYOK ADI PRASTYO / FAELASUF (SIS)',
                'teamB' => 'M. RICO BUDI SAPUTRA / KELASWARA CITRA (AMC)',
                'scoreA' => 2, 'scoreB' => 0, 'court' => 'Court Badminton 2',
                'time' => '09:00 - 10:30 WIB', 'date' => '2026-10-17 09:00:00',
                'note' => 'Skor set: 21-11, 21-11. Yoyok/Faelasuf melaju ke Babak Final.',
            ],
            [
                'ref' => 'P34-01', 'round' => 2, 'name' => 'Perebutan Juara 3 & 4',
                'teamA' => 'ANGGI APRILLIYANTO  / SUHENDAR (SIS)',
                'teamB' => 'M. RICO BUDI SAPUTRA / KELASWARA CITRA (AMC)',
                'scoreA' => 2, 'scoreB' => 0, 'court' => 'Court Badminton 1',
                'time' => '11:00 - 12:00 WIB', 'date' => '2026-10-17 11:00:00',
                'note' => 'Skor set: 21-17, 21-15. Anggi/Suhendar Juara 3, Rico/Kelaswara Juara 4.',
            ],
            [
                'ref' => 'FNL-01', 'round' => 2, 'name' => 'Grand Finals',
                'teamA' => 'FAHMI ZUL FIKRI / NUR MUHAMMAD JULIAN (SIS)',
                'teamB' => 'YOYOK ADI PRASTYO / FAELASUF (SIS)',
                'scoreA' => 2, 'scoreB' => 0, 'court' => 'Court Badminton Utama',
                'time' => '15:30 - 17:00 WIB', 'date' => '2026-10-17 15:30:00',
                'note' => 'Skor set: 21-11, 21-17. Fahmi/Julian Juara 1 Badminton Ganda Putra.',
            ],
        ];

        $this->saveFixtures($stage->id, $entries, $badmintonFixtures, $user);
    }

    private function saveFixtures(int $stageId, array $entries, array $fixtures, ?User $user): void
    {
        foreach ($fixtures as $fix) {
            $m = CompetitionMatch::updateOrCreate(
                ['stage_id' => $stageId, 'reference' => $fix['ref']],
                [
                    'round_number' => $fix['round'], 'series_length' => 1, 'version' => 2,
                    'status' => MatchStatus::Completed, 'starts_at' => Carbon::parse($fix['date']),
                ]
            );

            $entryA = $entries[trim($fix['teamA'])] ?? null;
            $entryB = $entries[trim($fix['teamB'])] ?? null;

            MatchSlot::updateOrCreate(['match_id' => $m->id, 'slot_number' => 1], ['entry_id' => $entryA?->id, 'is_bye' => false]);
            MatchSlot::updateOrCreate(['match_id' => $m->id, 'slot_number' => 2], ['entry_id' => $entryB?->id, 'is_bye' => false]);

            $game = MatchGame::firstOrCreate(['match_id' => $m->id, 'sequence' => 1], ['status' => MatchStatus::Completed, 'label' => 'Game 1']);
            $sub = ResultSubmission::firstOrCreate(['match_id' => $m->id, 'revision' => 1], ['status' => ResultSubmissionStatus::Submitted, 'configuration_version' => 1]);

            if ($entryA) {
                ResultLine::updateOrCreate(
                    ['submission_id' => $sub->id, 'game_id' => $game->id, 'entry_id' => $entryA->id],
                    ['points' => $fix['scoreA'], 'outcome' => $fix['scoreA'] > $fix['scoreB'] ? 'win' : 'loss', 'metrics' => []]
                );
            }
            if ($entryB) {
                ResultLine::updateOrCreate(
                    ['submission_id' => $sub->id, 'game_id' => $game->id, 'entry_id' => $entryB->id],
                    ['points' => $fix['scoreB'], 'outcome' => $fix['scoreB'] > $fix['scoreA'] ? 'win' : 'loss', 'metrics' => []]
                );
            }

            MatchResultConfirmation::updateOrCreate(
                ['match_id' => $m->id, 'submission_id' => $sub->id],
                ['confirmed_by' => $user?->id ?? 1, 'reason' => $fix['note'], 'confirmed_at' => Carbon::parse($fix['date'])->addMinutes(60)]
            );
        }
    }
}
