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
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RouteSecurityTest extends TestCase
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

    private function createActivity(Event $event, string $title = 'Sesi Agenda'): Activity
    {
        return Activity::create([
            'event_id' => $event->id,
            'title' => $title,
            'starts_at' => now()->addHour(),
            'ends_at' => now()->addHours(2),
            'venue' => 'Main Stage',
            'kind' => 'keynote',
        ]);
    }

    public function test_guest_is_redirected_or_rejected_on_sensitive_staff_endpoints(): void
    {
        $event = $this->createEvent('event-staff-test');

        $this->get('/admin')->assertRedirect(route('login'));

        $this->post('/staff', [
            'name' => 'Intruder',
            'email' => 'intruder@test.com',
            'password' => 'secret123',
        ])->assertRedirect(route('login'));

        $this->delete("/events/{$event->id}")->assertRedirect(route('login'));

        $response = $this->postJson('/api/checkin/scan', [
            'pass_code' => 'INVALID_CODE',
        ]);
        $this->assertTrue(in_array($response->status(), [302, 401], true));
    }

    public function test_self_checkin_requires_valid_portal_session(): void
    {
        $event = $this->createEvent('event-session-test');
        $activity = $this->createActivity($event);

        $response = $this->postJson("/agenda/{$activity->id}/self-checkin");
        $response->assertStatus(401);
    }

    public function test_self_checkin_rejects_participant_from_different_event(): void
    {
        $eventA = $this->createEvent('event-a');
        $eventB = $this->createEvent('event-b');

        $activityEventA = $this->createActivity($eventA);

        $participant = Participant::create([
            'client_id' => $eventB->client_id,
            'name' => 'Peserta B',
            'email' => 'peserta_b@example.com',
        ]);

        $epEventB = EventParticipant::create([
            'event_id' => $eventB->id,
            'participant_id' => $participant->id,
            'registration_number' => 'EP-TEST-002',
        ]);

        $response = $this->withSession(['portal_participant_id' => $epEventB->id])
            ->postJson("/agenda/{$activityEventA->id}/self-checkin");

        $response->assertStatus(403);
        $response->assertJson(['error' => 'Kegiatan tidak sesuai dengan event peserta.']);
    }

    public function test_self_checkin_rejects_participant_not_enrolled(): void
    {
        $event = $this->createEvent('event-enroll-test');
        $activity = $this->createActivity($event);

        $participant = Participant::create([
            'client_id' => $event->client_id,
            'name' => 'Peserta A',
            'email' => 'peserta_a@example.com',
        ]);

        $ep = EventParticipant::create([
            'event_id' => $event->id,
            'participant_id' => $participant->id,
            'registration_number' => 'EP-TEST-001',
        ]);

        $response = $this->withSession(['portal_participant_id' => $ep->id])
            ->postJson("/agenda/{$activity->id}/self-checkin");

        $response->assertStatus(403);
        $response->assertJson(['error' => 'Peserta belum terdaftar pada sesi agenda ini.']);
    }

    public function test_self_checkin_succeeds_for_enrolled_participant_in_same_event(): void
    {
        $event = $this->createEvent('event-success-test');
        $activity = $this->createActivity($event);

        $participant = Participant::create([
            'client_id' => $event->client_id,
            'name' => 'Peserta Sah',
            'email' => 'peserta_sah@example.com',
        ]);

        $ep = EventParticipant::create([
            'event_id' => $event->id,
            'participant_id' => $participant->id,
            'registration_number' => 'EP-TEST-003',
        ]);

        ActivityEnrollment::create([
            'activity_id' => $activity->id,
            'event_participant_id' => $ep->id,
            'enrolled_at' => now(),
            'status' => 'confirmed',
        ]);

        $response = $this->withSession(['portal_participant_id' => $ep->id])
            ->postJson("/agenda/{$activity->id}/self-checkin");

        $response->assertStatus(200);
        $response->assertJson(['success' => true]);
    }
}
