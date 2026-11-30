<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\CampaignStatus;
use App\Enums\CompetitionEntryStatus;
use App\Enums\CompetitionEntryType;
use App\Enums\CompetitionModel;
use App\Enums\CompetitionStageFormat;
use App\Enums\CompetitionStatus;
use App\Enums\CompetitionVisibility;
use App\Enums\EventStatus;
use App\Enums\ReportExportStatus;
use App\Models\CheckinPoint;
use App\Models\Client;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionMatch;
use App\Models\CompetitionStage;
use App\Models\Dispute;
use App\Models\Event;
use App\Models\EventModule;
use App\Models\EventParticipant;
use App\Models\MessageCampaign;
use App\Models\Participant;
use App\Models\ReportExport;
use App\Models\Role;
use App\Models\StaffAssignment;
use App\Models\TravelRecord;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EventScopeSecurityTest extends TestCase
{
    use RefreshDatabase;

    private function createEvent(string $slug = 'event-test'): Event
    {
        $client = Client::create([
            'name' => 'Client '.$slug,
            'slug' => 'client-'.$slug,
        ]);

        return Event::create([
            'client_id' => $client->id,
            'name' => 'Event '.$slug,
            'slug' => $slug,
            'status' => EventStatus::Live,
            'start_date' => now(),
            'end_date' => now()->addDays(2),
            'timezone' => 'Asia/Jakarta',
        ]);
    }

    private function createSuperAdmin(): User
    {
        $user = User::factory()->create();
        $role = Role::firstOrCreate(['slug' => 'super-admin'], ['name' => 'Super Admin']);
        StaffAssignment::create([
            'user_id' => $user->id,
            'role_id' => $role->id,
            'scope_key' => 'system',
            'active' => true,
        ]);

        return $user;
    }

    public function test_idor_cross_event_access_returns_404(): void
    {
        $admin = $this->createSuperAdmin();

        $eventA = $this->createEvent('event-idor-a');
        $eventB = $this->createEvent('event-idor-b');

        $compB = Competition::create([
            'event_id' => $eventB->id,
            'name' => 'Comp B',
            'game_label' => 'Valorant',
            'model' => CompetitionModel::HeadToHead,
            'entry_type' => CompetitionEntryType::Team,
            'configuration_version' => 1,
            'configuration_snapshot' => [],
            'roster_edit_enabled' => false,
            'captain_submission_enabled' => false,
            'captain_disputes_enabled' => false,
            'status' => CompetitionStatus::Ready,
            'visibility' => CompetitionVisibility::Public,
        ]);

        $stageB = CompetitionStage::create([
            'competition_id' => $compB->id,
            'name' => 'Stage B',
            'sequence' => 1,
            'format' => CompetitionStageFormat::SingleElimination,
            'configuration' => [],
            'status' => 'ready',
        ]);

        $entryB = CompetitionEntry::create([
            'competition_id' => $compB->id,
            'reference' => 'ENTRY-B1',
            'display_name' => 'Team B',
            'status' => CompetitionEntryStatus::Approved,
        ]);

        $matchB = CompetitionMatch::create([
            'stage_id' => $stageB->id,
            'reference' => 'M-B1',
            'round_number' => 1,
            'status' => 'scheduled',
            'series_length' => 1,
            'version' => 1,
        ]);

        $disputeB = Dispute::create([
            'match_id' => $matchB->id,
            'description' => 'Test Dispute B',
            'status' => 'open',
            'raised_by_user_id' => $admin->id,
        ]);

        // Accessing Match B via Event A URL -> 404
        $this->actingAs($admin)
            ->post("/events/{$eventA->id}/competitions/matches/{$matchB->id}/draft", [
                'expected_version' => 1,
                'lines' => [],
            ])->assertStatus(404);

        // Previewing Stage B via Event A URL -> 404
        $this->actingAs($admin)
            ->getJson("/events/{$eventA->id}/competitions/stages/{$stageB->id}/fixtures/preview")
            ->assertStatus(404);

        // Updating Entry B roster via Event A URL -> 404
        $this->actingAs($admin)
            ->post("/events/{$eventA->id}/competitions/entries/{$entryB->id}/roster", [
                'members' => [],
            ])->assertStatus(404);

        // Resolving Dispute B via Event A URL -> 404
        $this->actingAs($admin)
            ->post("/events/{$eventA->id}/competitions/disputes/{$disputeB->id}/resolve", [
                'decision' => 'resolved',
                'reason' => 'Test',
            ])->assertStatus(404);
    }

    public function test_staff_not_assigned_to_event_receives_403_on_event_scoped_route(): void
    {
        $eventA = $this->createEvent('event-perm-a');
        $eventB = $this->createEvent('event-perm-b');

        $staffUser = User::factory()->create();
        $role = Role::firstOrCreate(['slug' => 'event-organizer'], ['name' => 'Event Organizer']);

        StaffAssignment::create([
            'user_id' => $staffUser->id,
            'role_id' => $role->id,
            'event_id' => $eventB->id,
            'scope_key' => "event:{$eventB->id}",
            'active' => true,
        ]);

        $response = $this->actingAs($staffUser)->get("/events/{$eventA->id}/competitions");
        $response->assertStatus(403);
    }

    public function test_disabled_module_blocks_access(): void
    {
        $admin = $this->createSuperAdmin();
        $event = $this->createEvent('event-module-disabled');

        EventModule::updateOrCreate(
            ['event_id' => $event->id, 'module_key' => 'participants'],
            ['is_enabled' => false]
        );
        EventModule::updateOrCreate(
            ['event_id' => $event->id, 'module_key' => 'checkin'],
            ['is_enabled' => false]
        );

        $participant = Participant::create([
            'client_id' => $event->client_id,
            'name' => 'Peserta Disabled',
            'email' => 'disabled@example.com',
        ]);

        $ep = EventParticipant::create([
            'event_id' => $event->id,
            'participant_id' => $participant->id,
            'registration_number' => 'EP-DIS-01',
        ]);

        $cp = CheckinPoint::create([
            'event_id' => $event->id,
            'name' => 'Gate Disabled',
            'location' => 'Lobby',
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->postJson("/participants/{$ep->id}/token")
            ->assertStatus(403);

        $response = $this->actingAs($admin)
            ->post("/participants/{$ep->id}/cancel");
        $this->assertTrue(in_array($response->status(), [302, 403], true));

        $response = $this->actingAs($admin)
            ->get("/checkin/{$cp->id}/print");
        $this->assertTrue(in_array($response->status(), [302, 403], true));
    }

    public function test_idor_logistics_communications_reports_cross_event_access_returns_404(): void
    {
        $admin = $this->createSuperAdmin();
        $eventA = $this->createEvent('idor-mod-a');
        $eventB = $this->createEvent('idor-mod-b');

        $participant = Participant::create(['client_id' => $eventB->client_id, 'name' => 'PB', 'email' => 'pb@test.id']);
        $epB = EventParticipant::create(['event_id' => $eventB->id, 'participant_id' => $participant->id, 'registration_number' => 'EP-B']);
        $travelB = TravelRecord::create([
            'event_participant_id' => $epB->id,
            'type' => 'arrival',
            'mode' => 'flight',
            'scheduled_at' => now(),
            'status' => 'scheduled',
        ]);

        $campaignB = MessageCampaign::create([
            'event_id' => $eventB->id,
            'name' => 'Camp B',
            'channel' => 'email',
            'template' => ['subject' => 'S', 'body' => 'B'],
            'status' => CampaignStatus::Draft,
        ]);

        $reportB = ReportExport::create([
            'event_id' => $eventB->id,
            'requested_by' => $admin->id,
            'kind' => 'participants',
            'filters' => [],
            'format' => 'csv',
            'status' => ReportExportStatus::Ready,
            'path' => 'exports/test.csv',
        ]);

        // Cross-event Logistics Travel update -> 404
        $this->actingAs($admin)
            ->patch("/events/{$eventA->id}/logistics/travel/{$travelB->id}", ['status' => 'arrived'])
            ->assertStatus(404);

        // Cross-event Campaign send -> 404
        $this->actingAs($admin)
            ->post("/events/{$eventA->id}/communications/campaigns/{$campaignB->id}/send")
            ->assertStatus(404);

        // Cross-event Report download -> 404
        $this->actingAs($admin)
            ->get("/events/{$eventA->id}/reports/exports/{$reportB->id}/download")
            ->assertStatus(404);
    }

    public function test_module_bypass_attempt_and_unassigned_event_id_input_rejected(): void
    {
        $admin = $this->createSuperAdmin();
        $eventDisabled = $this->createEvent('mod-dis');
        $eventActive = $this->createEvent('mod-act');

        EventModule::updateOrCreate(['event_id' => $eventDisabled->id, 'module_key' => 'participants'], ['is_enabled' => false]);
        EventModule::updateOrCreate(['event_id' => $eventActive->id, 'module_key' => 'participants'], ['is_enabled' => true]);

        $participant = Participant::create(['client_id' => $eventDisabled->client_id, 'name' => 'PX', 'email' => 'px@test.id']);
        $epDisabled = EventParticipant::create(['event_id' => $eventDisabled->id, 'participant_id' => $participant->id, 'registration_number' => 'EP-X']);

        // Staff without assignment to eventActive accesses with ?event_id=eventActive -> 403
        $unassignedStaff = User::factory()->create();
        $this->actingAs($unassignedStaff)
            ->post('/participants', ['event_id' => $eventActive->id, 'name' => 'Test'])
            ->assertStatus(403);

        // Participant from eventDisabled cannot be bulk-assigned even if ?event_id=eventActive is injected -> rejected (422)
        $this->actingAs($admin)
            ->postJson("/participants/bulk-assign?event_id={$eventActive->id}", [
                'participant_ids' => [$epDisabled->id],
                'action' => 'category',
                'target_id' => 1,
            ])
            ->assertStatus(422);
    }
}
