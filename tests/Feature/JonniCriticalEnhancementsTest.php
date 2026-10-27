<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Actions\Checkin\ProcessCheckinScanAction;
use App\Actions\Core\UpdateEventAction;
use App\Actions\Participants\IssueParticipantAccessTokenAction;
use App\Actions\Participants\Process5StepImportAction;
use App\Enums\AttendanceStatus;
use App\Enums\ScanResultStatus;
use App\Models\Activity;
use App\Models\ActivityEnrollment;
use App\Models\CheckinPoint;
use App\Models\Client;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\ParticipantCategory;
use App\Models\ParticipantSession;
use App\Models\Permission;
use App\Models\Role;
use App\Models\StaffAssignment;
use App\Models\User;
use DomainException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JonniCriticalEnhancementsTest extends TestCase
{
    use RefreshDatabase;

    protected Event $event;

    protected User $superAdmin;

    protected User $operator;

    protected CheckinPoint $point1;

    protected CheckinPoint $point2;

    protected function setUp(): void
    {
        parent::setUp();

        $client = Client::create(['name' => 'PT Adaro-Alamtri', 'slug' => 'adaro-alamtri']);
        $this->superAdmin = User::create(['name' => 'Jonni Admin', 'email' => 'super@alamtri.local', 'password' => bcrypt('password')]);
        $this->operator = User::create(['name' => 'Gate Op 1', 'email' => 'gate1@alamtri.local', 'password' => bcrypt('password')]);

        $this->event = Event::create([
            'client_id' => $client->id,
            'name' => 'AASC 2026 Test',
            'slug' => 'aasc-2026-test',
            'timezone' => 'Asia/Jakarta',
            'start_date' => now()->addDays(2),
            'end_date' => now()->addDays(5),
            'status' => 'live',
        ]);

        $superRole = Role::firstOrCreate(['slug' => 'super-admin'], ['name' => 'Super Administrator']);
        $checkinRole = Role::firstOrCreate(['slug' => 'checkin-operator'], ['name' => 'Checkin Operator']);
        $scanPerm = Permission::firstOrCreate(['slug' => 'checkin.scan'], ['name' => 'Scan Passes']);
        $checkinRole->permissions()->syncWithoutDetaching([$scanPerm->id]);

        StaffAssignment::create(['user_id' => $this->superAdmin->id, 'event_id' => $this->event->id, 'role_id' => $superRole->id]);
        $this->point1 = CheckinPoint::create(['event_id' => $this->event->id, 'name' => 'Gate 1 VIP', 'is_active' => true]);
        $this->point2 = CheckinPoint::create(['event_id' => $this->event->id, 'name' => 'Gate 2 Regular', 'is_active' => true]);

        StaffAssignment::create([
            'user_id' => $this->operator->id,
            'event_id' => $this->event->id,
            'role_id' => $checkinRole->id,
            'resource_scope' => ['checkin_points' => [$this->point1->id]],
        ]);
    }

    private function createParticipant(string $name, string $email): EventParticipant
    {
        app(Process5StepImportAction::class)->commitDirectRows($this->event, $this->superAdmin, [['name' => $name, 'email' => $email]]);

        return EventParticipant::whereHas('participant', fn ($q) => $q->where('email', $email))->first();
    }

    public function test_resource_scope_restricts_operator_to_assigned_points(): void
    {
        $ep = $this->createParticipant('Guest Alpha', 'alpha@test.com');
        $scanAction = app(ProcessCheckinScanAction::class);

        $res1 = $scanAction->execute($ep->pass->pass_code, $this->point1, $this->operator);
        $this->assertSame(ScanResultStatus::Accepted, $res1['status']);

        $res2 = $scanAction->execute($ep->pass->pass_code, $this->point2, $this->operator);
        $this->assertSame(ScanResultStatus::PermissionDenied, $res2['status']);
    }

    public function test_checkin_window_validates_outside_window(): void
    {
        $ep = $this->createParticipant('Guest Beta', 'beta@test.com');
        $expiredPoint = CheckinPoint::create([
            'event_id' => $this->event->id,
            'name' => 'Closed Gate',
            'is_active' => true,
            'opens_at' => now()->subHours(3),
            'closes_at' => now()->subHour(),
        ]);

        $res = app(ProcessCheckinScanAction::class)->execute($ep->pass->pass_code, $expiredPoint, $this->superAdmin);
        $this->assertSame(ScanResultStatus::OutsideWindow, $res['status']);
    }

    public function test_scan_attempt_idempotency_with_request_key(): void
    {
        $ep = $this->createParticipant('Guest Gamma', 'gamma@test.com');
        $scanAction = app(ProcessCheckinScanAction::class);
        $requestKey = 'req_unique_12345';

        $res1 = $scanAction->execute($ep->pass->pass_code, $this->point1, $this->superAdmin, $requestKey);
        $this->assertSame(ScanResultStatus::Accepted, $res1['status']);

        $res2 = $scanAction->execute($ep->pass->pass_code, $this->point1, $this->superAdmin, $requestKey);
        $this->assertSame(ScanResultStatus::Accepted, $res2['status']);
        $this->assertStringContainsString('idempotent', $res2['message']);
        $this->assertSame(1, $ep->checkins()->count());
    }

    public function test_participant_session_revocation_denies_portal_access(): void
    {
        $ep = $this->createParticipant('Guest Delta', 'delta@test.com');
        $tokenData = app(IssueParticipantAccessTokenAction::class)->execute($ep);

        $this->get("/portal/redeem?token={$tokenData['token']}");
        $session = ParticipantSession::where('event_participant_id', $ep->id)->first();
        $this->assertNotNull($session);
        $this->assertTrue($session->isValid());

        $session->update(['revoked_at' => now()]);
        $response = $this->get('/portal');
        $response->assertInertia(fn ($page) => $page->where('isAuthenticated', false));
    }

    public function test_cancel_participation_revokes_pass_and_denies_future_scans(): void
    {
        $ep = $this->createParticipant('Guest Epsilon', 'epsilon@test.com');
        $this->actingAs($this->superAdmin);

        $response = $this->post("/participants/{$ep->id}/cancel");
        $response->assertRedirect();

        $this->assertSame(AttendanceStatus::Cancelled, $ep->fresh()->attendance_status);
        $this->assertTrue($ep->fresh()->pass->is_revoked);

        $res = app(ProcessCheckinScanAction::class)->execute($ep->pass->pass_code, $this->point1, $this->superAdmin);
        $this->assertTrue(in_array($res['status'], [ScanResultStatus::Revoked, ScanResultStatus::Cancelled], true));
    }

    public function test_bulk_assign_participants_to_category_and_activity(): void
    {
        $this->createParticipant('Bulk 1', 'b1@test.com');
        $this->createParticipant('Bulk 2', 'b2@test.com');

        $category = ParticipantCategory::create(['event_id' => $this->event->id, 'name' => 'All Star VIP', 'code' => 'ALLSTAR']);
        $activity = Activity::create([
            'event_id' => $this->event->id,
            'title' => 'VIP Meet & Greet',
            'starts_at' => now()->addDays(2),
            'ends_at' => now()->addDays(2)->addHours(2),
            'capacity' => 50,
        ]);

        $eps = EventParticipant::all();
        $this->actingAs($this->superAdmin);

        $this->post('/participants/bulk-assign', [
            'participant_ids' => $eps->pluck('id')->all(),
            'action' => 'category',
            'target_id' => $category->id,
        ]);
        foreach ($eps as $ep) {
            $this->assertSame($category->id, $ep->fresh()->category_id);
        }

        $this->post('/participants/bulk-assign', [
            'participant_ids' => $eps->pluck('id')->all(),
            'action' => 'activity',
            'target_id' => $activity->id,
        ]);
        $this->assertSame(2, ActivityEnrollment::where('activity_id', $activity->id)->count());
    }

    public function test_disabling_checkin_module_fails_when_attendance_records_exist(): void
    {
        $ep = $this->createParticipant('Active Checkin Guest', 'active@test.com');
        app(ProcessCheckinScanAction::class)->execute($ep->pass->pass_code, $this->point1, $this->superAdmin);

        $this->expectException(DomainException::class);
        app(UpdateEventAction::class)->execute($this->event, [
            'name' => $this->event->name,
            'modules' => ['checkin' => false],
        ]);
    }
}
