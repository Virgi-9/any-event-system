<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\CompetitionEntryType;
use App\Enums\CompetitionModel;
use App\Enums\CompetitionStatus;
use App\Enums\CompetitionVisibility;
use App\Enums\EventStatus;
use App\Enums\MatchStatus;
use App\Http\Controllers\LandingController;
use App\Models\Activity;
use App\Models\Client;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionMatch;
use App\Models\CompetitionStage;
use App\Models\Event;
use App\Models\MatchGame;
use App\Models\MatchSlot;
use App\Models\ResultLine;
use App\Models\ResultSubmission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LandingTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_page_renders_without_any_event(): void
    {
        $response = $this->get(route('home'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Landing')
            ->where('event', null)
            ->where('activities', [])
            ->where('competitions', [])
            ->where('featuredMatches', [])
        );
    }

    public function test_landing_page_renders_with_live_event(): void
    {
        $client = Client::create(['name' => 'Test Client', 'slug' => 'test-client']);
        $admin = User::factory()->create();

        $event = Event::create([
            'client_id' => $client->id,
            'created_by' => $admin->id,
            'name' => 'Championship 2026',
            'slug' => 'championship-2026',
            'status' => EventStatus::Live,
            'location' => 'Jakarta Arena',
            'description' => 'Main Event 2026',
            'start_date' => now(),
            'end_date' => now()->addDays(2),
        ]);

        $activity = Activity::create([
            'event_id' => $event->id,
            'title' => 'Opening Ceremony',
            'venue' => 'Main Stage',
            'speaker' => 'Host A',
            'starts_at' => now(),
            'ends_at' => now()->addHours(1),
        ]);

        $competition = Competition::create([
            'event_id' => $event->id,
            'name' => 'Valorant Invitational',
            'game_label' => 'Valorant',
            'model' => CompetitionModel::HeadToHead,
            'status' => CompetitionStatus::Live,
            'visibility' => CompetitionVisibility::Public,
            'entry_type' => CompetitionEntryType::Team,
            'roster_edit_enabled' => false,
            'captain_submission_enabled' => false,
            'captain_disputes_enabled' => false,
            'configuration_version' => 1,
            'configuration_snapshot' => [],
        ]);

        $stage = CompetitionStage::create([
            'competition_id' => $competition->id,
            'name' => 'Playoffs',
            'sequence' => 1,
            'format' => 'single_elimination',
            'configuration' => [],
            'status' => 'in_progress',
        ]);

        $match = CompetitionMatch::create([
            'stage_id' => $stage->id,
            'reference' => 'FNL-01',
            'round_number' => 3,
            'status' => MatchStatus::InProgress,
            'series_length' => 1,
            'version' => 1,
        ]);

        $entryA = CompetitionEntry::create([
            'competition_id' => $competition->id,
            'reference' => 'ENTRY-A',
            'display_name' => 'Team Alpha',
            'status' => 'approved',
        ]);
        $entryB = CompetitionEntry::create([
            'competition_id' => $competition->id,
            'reference' => 'ENTRY-B',
            'display_name' => 'Team Beta',
            'status' => 'approved',
        ]);

        MatchSlot::create([
            'match_id' => $match->id,
            'slot_number' => 1,
            'entry_id' => $entryA->id,
            'is_bye' => false,
        ]);
        MatchSlot::create([
            'match_id' => $match->id,
            'slot_number' => 2,
            'entry_id' => $entryB->id,
            'is_bye' => false,
        ]);

        $game = MatchGame::create([
            'match_id' => $match->id,
            'sequence' => 1,
            'status' => MatchStatus::Completed,
        ]);

        $submission = ResultSubmission::create([
            'match_id' => $match->id,
            'revision' => 1,
            'submitted_by_user_id' => $admin->id,
            'status' => 'accepted',
            'configuration_version' => 1,
        ]);

        ResultLine::create([
            'submission_id' => $submission->id,
            'game_id' => $game->id,
            'entry_id' => $entryA->id,
            'points' => '2',
            'metrics' => [],
            'outcome' => 'win',
        ]);
        ResultLine::create([
            'submission_id' => $submission->id,
            'game_id' => $game->id,
            'entry_id' => $entryB->id,
            'points' => '1',
            'metrics' => [],
            'outcome' => 'loss',
        ]);

        $response = $this->get(route('home'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Landing')
            ->has('event', fn (Assert $ev) => $ev
                ->where('name', 'Championship 2026')
                ->where('slug', 'championship-2026')
                ->where('status', 'live')
                ->where('location', 'Jakarta Arena')
                ->where('description', 'Main Event 2026')
                ->etc()
            )
            ->has('activities', 1, fn (Assert $act) => $act
                ->where('id', $activity->id)
                ->where('title', 'Opening Ceremony')
                ->etc()
            )
            ->has('competitions', 1, fn (Assert $comp) => $comp
                ->where('id', $competition->id)
                ->where('name', 'Valorant Invitational')
                ->where('game_label', 'Valorant')
                ->etc()
            )
            ->has('featuredMatches', 1, fn (Assert $fm) => $fm
                ->where('id', $match->id)
                ->where('reference', 'FNL-01')
                ->where('competition_name', 'Valorant Invitational')
                ->where('round_label', 'Grand Final')
                ->where('team_a.name', 'Team Alpha')
                ->where('team_a.score', 2)
                ->where('team_a.is_winner', true)
                ->where('team_b.name', 'Team Beta')
                ->where('team_b.score', 1)
                ->where('team_b.is_winner', false)
                ->etc()
            )
        );
    }

    public function test_round_label_resolver_formats_all_patterns_correctly(): void
    {
        $this->assertSame('Grand Final', LandingController::resolveRoundLabel('FNL'));
        $this->assertSame('Grand Final', LandingController::resolveRoundLabel('FNL-01'));
        $this->assertSame('Perebutan Juara 3 & 4', LandingController::resolveRoundLabel('P34'));
        $this->assertSame('Perebutan Juara 3 & 4', LandingController::resolveRoundLabel('P34-01'));
        $this->assertSame('Semifinal 1', LandingController::resolveRoundLabel('SMF-01'));
        $this->assertSame('Semifinal 2', LandingController::resolveRoundLabel('SMF-02'));
        $this->assertSame('Match UB-R1', LandingController::resolveRoundLabel('UB-R1'));
        $this->assertSame('Match LB-01', LandingController::resolveRoundLabel('LB-01'));
    }
}
