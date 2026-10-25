<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Actions\Checkin\CorrectAttendanceAction;
use App\Actions\Checkin\ProcessCheckinScanAction;
use App\Actions\Participants\IssueParticipantAccessTokenAction;
use App\Actions\Participants\Process5StepImportAction;
use App\Enums\AttendanceStatus;
use App\Enums\ScanResultStatus;
use App\Models\Checkin;
use App\Models\CheckinPoint;
use App\Models\Client;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\Role;
use App\Models\StaffAssignment;
use App\Models\User;
use DomainException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JonniBackendDomainTest extends TestCase
{
    use RefreshDatabase;

    protected Event $event;

    protected User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $client = Client::create([
            'name' => 'PT Adaro-Alamtri',
            'slug' => 'adaro-alamtri',
        ]);

        $this->user = User::create([
            'name' => 'Jonni Dev',
            'email' => 'jonni@alamtri.local',
            'password' => bcrypt('password'),
        ]);

        $this->event = Event::create([
            'client_id' => $client->id,
            'name' => 'AASC 2026 Test',
            'slug' => 'aasc-2026-test',
            'start_date' => now()->addDays(2),
            'end_date' => now()->addDays(5),
            'status' => 'live',
        ]);

        $superRole = Role::firstOrCreate(
            ['slug' => 'super-admin'],
            ['name' => 'Super Administrator', 'description' => 'Full system access']
        );

        StaffAssignment::create([
            'user_id' => $this->user->id,
            'event_id' => $this->event->id,
            'role_id' => $superRole->id,
        ]);
    }

    public function test_participants_without_email_can_be_imported_safely(): void
    {
        $action = app(Process5StepImportAction::class);

        $rows = [
            [
                'name' => 'Agus Tanpa Email',
                'email' => '',
                'phone' => '08123456789',
                'organization' => 'Kontingen A',
                'category' => 'BASKET PUTRA',
            ],
            [
                'name' => 'Bambang Tanpa Email',
                'email' => null,
                'phone' => '08987654321',
                'organization' => 'Kontingen B',
                'category' => 'BADMINTON GANDA PUTRA',
            ],
        ];

        $result = $action->commitDirectRows($this->event, $this->user, $rows);

        $this->assertSame(2, $result['imported_count']);
        $this->assertDatabaseHas('participants', ['name' => 'Agus Tanpa Email']);
        $this->assertDatabaseHas('participants', ['name' => 'Bambang Tanpa Email']);
        $this->assertDatabaseCount('event_participants', 2);
        $this->assertDatabaseCount('passes', 2);
    }

    public function test_import_updates_existing_participant_by_reference_and_selected_fields(): void
    {
        $action = app(Process5StepImportAction::class);

        // Initial Import
        $action->commitDirectRows($this->event, $this->user, [
            [
                'name' => 'Charlie Roster',
                'email' => 'charlie@test.com',
                'phone' => '0811111111',
                'organization' => 'Old Club',
                'category' => 'BASKET PUTRA',
            ],
        ]);

        $ep = EventParticipant::first();
        $this->assertNotNull($ep);

        // Update with reference
        $updateRows = [
            [
                'reference' => $ep->registration_number,
                'name' => 'Charlie Roster Updated',
                'email' => 'charlie@test.com',
                'phone' => '0899999999',
                'organization' => 'New Champion Club',
                'category' => 'VIP',
            ],
        ];

        $action->commitDirectRows($this->event, $this->user, $updateRows, ['organization', 'phone']);

        $this->assertDatabaseHas('participants', [
            'id' => $ep->participant_id,
            'phone' => '0899999999',
            'organization' => 'New Champion Club',
        ]);
        // Category was not in overwrite fields, so it remains original
        $this->assertSame($ep->category_id, $ep->fresh()->category_id);
    }

    public function test_portal_only_accessible_via_valid_session_not_raw_pass_code(): void
    {
        $action = app(Process5StepImportAction::class);
        $action->commitDirectRows($this->event, $this->user, [
            ['name' => 'Dedi Player', 'email' => 'dedi@test.com'],
        ]);

        $ep = EventParticipant::first();
        $passCode = $ep->pass->pass_code;

        // Attempting to access portal with raw pass code does not authenticate session
        $response = $this->get("/portal?token={$passCode}");
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Portal/Index')
            ->where('isAuthenticated', false)
            ->where('guest', null)
        );
    }

    public function test_portal_token_redemption_atomically_marks_used_and_creates_session(): void
    {
        $importAction = app(Process5StepImportAction::class);
        $importAction->commitDirectRows($this->event, $this->user, [
            ['name' => 'Eko Player', 'email' => 'eko@test.com'],
        ]);

        $ep = EventParticipant::first();
        $issueAction = app(IssueParticipantAccessTokenAction::class);
        $tokenData = $issueAction->execute($ep);

        // First redemption succeeds and sets session
        $redeemResponse = $this->get("/portal/redeem?token={$tokenData['token']}");
        $redeemResponse->assertRedirect('/portal');
        $redeemResponse->assertSessionHas('portal_participant_id', $ep->id);

        // Second redemption fails because token was single-use
        $secondRedeem = $this->get("/portal/redeem?token={$tokenData['token']}");
        $secondRedeem->assertRedirect('/portal');
        $secondRedeem->assertSessionHas('error');
    }

    public function test_duplicate_scans_do_not_produce_duplicate_attendance_rows(): void
    {
        $importAction = app(Process5StepImportAction::class);
        $importAction->commitDirectRows($this->event, $this->user, [
            ['name' => 'Fajar Player', 'email' => 'fajar@test.com'],
        ]);

        $ep = EventParticipant::first();
        $point = CheckinPoint::create([
            'event_id' => $this->event->id,
            'name' => 'Main Gate',
            'is_active' => true,
        ]);

        $scanAction = app(ProcessCheckinScanAction::class);

        // First Scan: Accepted
        $result1 = $scanAction->execute($ep->pass->pass_code, $point, $this->user);
        $this->assertSame(ScanResultStatus::Accepted, $result1['status']);
        $this->assertSame(AttendanceStatus::CheckedIn, $ep->fresh()->attendance_status);

        // Second Scan: AlreadyCheckedIn
        $result2 = $scanAction->execute($ep->pass->pass_code, $point, $this->user);
        $this->assertSame(ScanResultStatus::AlreadyCheckedIn, $result2['status']);

        // Check that only ONE successful attendance exists
        $acceptedCount = Checkin::where('event_participant_id', $ep->id)
            ->where('scan_result', ScanResultStatus::Accepted->value)
            ->count();
        $this->assertSame(1, $acceptedCount);
    }

    public function test_attendance_can_be_corrected_with_mandatory_reason_and_audit_trail(): void
    {
        $importAction = app(Process5StepImportAction::class);
        $importAction->commitDirectRows($this->event, $this->user, [
            ['name' => 'Gilang Player', 'email' => 'gilang@test.com'],
        ]);

        $ep = EventParticipant::first();
        $ep->update(['attendance_status' => AttendanceStatus::CheckedIn]);

        $correctAction = app(CorrectAttendanceAction::class);

        // Missing reason throws DomainException
        $this->expectException(DomainException::class);
        $correctAction->execute($ep, AttendanceStatus::NotCheckedIn, '', $this->user);
    }

    public function test_attendance_correction_records_audit(): void
    {
        $importAction = app(Process5StepImportAction::class);
        $importAction->commitDirectRows($this->event, $this->user, [
            ['name' => 'Hendra Player', 'email' => 'hendra@test.com'],
        ]);

        $ep = EventParticipant::first();
        $ep->update(['attendance_status' => AttendanceStatus::CheckedIn]);

        $correctAction = app(CorrectAttendanceAction::class);
        $audit = $correctAction->execute($ep, AttendanceStatus::NotCheckedIn, 'Koreksi kesalahan tap oleh operator', $this->user);

        $this->assertSame(AttendanceStatus::NotCheckedIn, $ep->fresh()->attendance_status);
        $this->assertDatabaseHas('attendance_audits', [
            'id' => $audit->id,
            'event_participant_id' => $ep->id,
            'previous_status' => AttendanceStatus::CheckedIn->value,
            'new_status' => AttendanceStatus::NotCheckedIn->value,
            'reason' => 'Koreksi kesalahan tap oleh operator',
        ]);
    }
}
