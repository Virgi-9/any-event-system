<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\EventStatus;
use App\Models\Activity;
use App\Models\ActivityEnrollment;
use App\Models\CheckinPoint;
use App\Models\Client;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Participant;
use App\Models\RegistrationForm;
use App\Models\Role;
use App\Models\Room;
use App\Models\RoomAssignment;
use App\Models\StaffAssignment;
use App\Models\User;
use Database\Seeders\PermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JonniPlanCompletionTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected Event $event;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(PermissionSeeder::class);

        $this->admin = User::factory()->create([
            'email' => 'admin-jonni@test.local',
        ]);

        $superAdminRole = Role::where('slug', 'super-admin')->first();
        StaffAssignment::create([
            'user_id' => $this->admin->id,
            'role_id' => $superAdminRole->id,
            'scope_key' => 'system',
            'active' => true,
        ]);

        $client = Client::create([
            'name' => 'PT Test Client',
            'slug' => 'test-client',
        ]);

        $this->event = Event::create([
            'client_id' => $client->id,
            'name' => 'Alamtri Championship 2026',
            'slug' => 'alamtri-championship-2026',
            'status' => EventStatus::Live,
            'start_date' => now(),
            'end_date' => now()->addDays(3),
            'timezone' => 'Asia/Jakarta',
            'branding' => ['published_sections' => ['landing', 'agenda']],
        ]);
    }

    public function test_can_create_staff_user_and_assign_to_event(): void
    {
        $role = Role::where('slug', 'event-organizer')->first();

        $response = $this->actingAs($this->admin)->post('/staff', [
            'name' => 'Budi Staff',
            'email' => 'budi@test.local',
            'password' => 'secret123',
            'role_id' => $role->id,
            'event_id' => $this->event->id,
        ]);

        $response->assertSessionHas('success');
        $this->assertDatabaseHas('users', ['email' => 'budi@test.local']);
        $this->assertDatabaseHas('staff_assignments', [
            'role_id' => $role->id,
            'event_id' => $this->event->id,
            'scope_key' => "event:{$this->event->id}",
        ]);
    }

    public function test_can_toggle_event_section_publish(): void
    {
        $response = $this->actingAs($this->admin)->post("/events/{$this->event->id}/publish", [
            'section' => 'bracket',
            'state' => true,
        ]);

        $response->assertSessionHas('success');
        $this->event->refresh();
        $this->assertContains('bracket', $this->event->branding['published_sections']);
    }

    public function test_public_can_view_agenda_without_authentication(): void
    {
        Activity::create([
            'event_id' => $this->event->id,
            'title' => 'Opening Keynote Speech',
            'starts_at' => now()->addHours(2),
            'ends_at' => now()->addHours(4),
            'venue' => 'Main Stage',
            'kind' => 'keynote',
            'visibility' => 'public',
        ]);

        $response = $this->get("/e/{$this->event->slug}/agenda");
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Public/Agenda')
            ->has('activities', 1)
        );
    }

    public function test_can_create_and_toggle_registration_form(): void
    {
        $response = $this->actingAs($this->admin)->post("/events/{$this->event->id}/forms", [
            'name' => 'Form Pendaftaran Utama',
            'access_mode' => 'public',
        ]);

        $response->assertSessionHas('success');
        $form = RegistrationForm::where('name', 'Form Pendaftaran Utama')->first();
        $this->assertNotNull($form);
        $this->assertTrue($form->enabled);

        // Toggle form
        $toggleRes = $this->actingAs($this->admin)->post("/events/{$this->event->id}/forms/{$form->id}/toggle");
        $toggleRes->assertSessionHas('success');
        $this->assertFalse($form->fresh()->enabled);
    }

    public function test_can_render_print_list_for_checkin_point(): void
    {
        $point = CheckinPoint::create([
            'event_id' => $this->event->id,
            'name' => 'Gate Alpha',
            'location' => 'Lobby Utama',
            'is_active' => true,
        ]);

        $participant = Participant::create([
            'client_id' => $this->event->client_id,
            'name' => 'Dewi Peserta',
            'email' => 'dewi@test.local',
        ]);

        EventParticipant::create([
            'event_id' => $this->event->id,
            'participant_id' => $participant->id,
            'registration_number' => 'EP-TESTPRINT',
        ]);

        $response = $this->actingAs($this->admin)->get("/checkin/{$point->id}/print");
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Checkin/PrintList')
            ->has('participants', 1)
        );
    }

    public function test_portal_displays_enrolled_activities_and_room(): void
    {
        $participant = Participant::create([
            'client_id' => $this->event->client_id,
            'name' => 'Ahmad Delegasi',
            'email' => 'ahmad@test.local',
        ]);

        $ep = EventParticipant::create([
            'event_id' => $this->event->id,
            'participant_id' => $participant->id,
            'registration_number' => 'EP-PORTALINFO',
        ]);

        $activity = Activity::create([
            'event_id' => $this->event->id,
            'title' => 'Workshop Agentic AI',
            'starts_at' => now()->addDay(),
            'ends_at' => now()->addDay()->addHours(2),
            'venue' => 'Room 302',
            'kind' => 'workshop',
        ]);

        ActivityEnrollment::create([
            'activity_id' => $activity->id,
            'event_participant_id' => $ep->id,
            'enrolled_at' => now(),
            'status' => 'confirmed',
        ]);

        $room = Room::create([
            'event_id' => $this->event->id,
            'hotel_name' => 'Grand Mercure',
            'room_number' => '808',
            'capacity' => 2,
        ]);

        RoomAssignment::create([
            'event_participant_id' => $ep->id,
            'room_id' => $room->id,
            'check_in_date' => now()->toDateString(),
            'check_out_date' => now()->addDays(2)->toDateString(),
            'status' => 'confirmed',
        ]);

        $response = $this->withSession(['portal_participant_id' => $ep->id])->get('/portal');
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Portal/Index')
            ->where('isAuthenticated', true)
            ->has('enrolledActivities', 1)
            ->where('roomAssignment.roomNumber', '808')
        );
    }
}
