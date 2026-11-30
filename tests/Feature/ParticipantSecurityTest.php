<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\EventStatus;
use App\Models\Activity;
use App\Models\ActivityEnrollment;
use App\Models\Client;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Participant;
use App\Models\ParticipantCategory;
use App\Models\Role;
use App\Models\StaffAssignment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ParticipantSecurityTest extends TestCase
{
    use RefreshDatabase;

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

    private function createEvent(string $slug): Event
    {
        $client = Client::create(['name' => 'Client '.$slug, 'slug' => 'client-'.$slug]);

        return Event::create([
            'client_id' => $client->id,
            'name' => 'Event '.$slug,
            'slug' => $slug,
            'status' => EventStatus::Live,
            'start_date' => now(),
            'end_date' => now()->addDays(2),
        ]);
    }

    public function test_bulk_assign_with_mixed_event_participants_is_rejected_and_rolls_back(): void
    {
        $admin = $this->createSuperAdmin();

        $eventA = $this->createEvent('ev-bulk-a');
        $eventB = $this->createEvent('ev-bulk-b');

        $catA = ParticipantCategory::create(['event_id' => $eventA->id, 'name' => 'VIP A', 'code' => 'VIP-A']);
        $catB = ParticipantCategory::create(['event_id' => $eventB->id, 'name' => 'VIP B', 'code' => 'VIP-B']);

        $rawP1 = Participant::create(['client_id' => $eventA->client_id, 'name' => 'P1', 'email' => 'p1@test.com']);
        $rawP2 = Participant::create(['client_id' => $eventB->client_id, 'name' => 'P2', 'email' => 'p2@test.com']);

        $epA = EventParticipant::create([
            'event_id' => $eventA->id,
            'participant_id' => $rawP1->id,
            'registration_number' => 'EP-A-1',
            'category_id' => null,
        ]);
        $epB = EventParticipant::create([
            'event_id' => $eventB->id,
            'participant_id' => $rawP2->id,
            'registration_number' => 'EP-B-1',
            'category_id' => null,
        ]);

        // Mixed participant_ids across event A and event B
        $response = $this->actingAs($admin)->post('/participants/bulk-assign', [
            'participant_ids' => [$epA->id, $epB->id],
            'action' => 'category',
            'target_id' => $catA->id,
        ]);

        $response->assertStatus(422);

        // Verify neither record was modified
        $this->assertNull($epA->fresh()->category_id);
        $this->assertNull($epB->fresh()->category_id);
    }

    public function test_bulk_assign_activity_with_mixed_event_participants_creates_no_enrollments(): void
    {
        $admin = $this->createSuperAdmin();

        $eventA = $this->createEvent('ev-bulk-act-a');
        $eventB = $this->createEvent('ev-bulk-act-b');

        $actA = Activity::create([
            'event_id' => $eventA->id,
            'title' => 'Workshop A',
            'starts_at' => now(),
            'ends_at' => now()->addHour(),
        ]);

        $rawP1 = Participant::create(['client_id' => $eventA->client_id, 'name' => 'P1', 'email' => 'p1@test.com']);
        $rawP2 = Participant::create(['client_id' => $eventB->client_id, 'name' => 'P2', 'email' => 'p2@test.com']);

        $epA = EventParticipant::create([
            'event_id' => $eventA->id,
            'participant_id' => $rawP1->id,
            'registration_number' => 'EP-AA-1',
        ]);
        $epB = EventParticipant::create([
            'event_id' => $eventB->id,
            'participant_id' => $rawP2->id,
            'registration_number' => 'EP-BB-1',
        ]);

        $response = $this->actingAs($admin)->post('/participants/bulk-assign', [
            'participant_ids' => [$epA->id, $epB->id],
            'action' => 'activity',
            'target_id' => $actA->id,
        ]);

        $response->assertStatus(422);

        $this->assertSame(0, ActivityEnrollment::whereIn('event_participant_id', [$epA->id, $epB->id])->count());
    }

    public function test_bulk_assign_with_target_id_from_another_event_is_rejected(): void
    {
        $admin = $this->createSuperAdmin();

        $eventA = $this->createEvent('ev-target-a');
        $eventB = $this->createEvent('ev-target-b');

        $catB = ParticipantCategory::create(['event_id' => $eventB->id, 'name' => 'VIP B', 'code' => 'VIP-B']);

        $rawP1 = Participant::create(['client_id' => $eventA->client_id, 'name' => 'P1', 'email' => 'p1@test.com']);
        $epA = EventParticipant::create([
            'event_id' => $eventA->id,
            'participant_id' => $rawP1->id,
            'registration_number' => 'EP-TGT-1',
            'category_id' => null,
        ]);

        // Target category belongs to event B, but participant belongs to event A
        $response = $this->actingAs($admin)->post('/participants/bulk-assign', [
            'participant_ids' => [$epA->id],
            'action' => 'category',
            'target_id' => $catB->id,
        ]);

        $response->assertStatus(422);
        $this->assertNull($epA->fresh()->category_id);
    }
}
