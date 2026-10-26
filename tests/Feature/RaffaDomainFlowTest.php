<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Actions\Communications\DispatchCampaignAction;
use App\Actions\Competitions\RecordSpecialMatchResultAction;
use App\Actions\Logistics\AssignRoomWithOverlapCheckAction;
use App\Actions\Reports\ExportSanitizedReportAction;
use App\Enums\CampaignStatus;
use App\Enums\CompetitionEntryType;
use App\Enums\CompetitionModel;
use App\Enums\CompetitionStageFormat;
use App\Enums\CompetitionStageStatus;
use App\Enums\CompetitionStatus;
use App\Enums\CompetitionVisibility;
use App\Enums\ReportExportStatus;
use App\Jobs\GenerateEventReportJob;
use App\Models\Client;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionMatch;
use App\Models\CompetitionOfficial;
use App\Models\CompetitionStage;
use App\Models\Event;
use App\Models\EventModule;
use App\Models\EventParticipant;
use App\Models\MatchSlot;
use App\Models\MessageCampaign;
use App\Models\Participant;
use App\Models\ReportExport;
use App\Models\Role;
use App\Models\Room;
use App\Models\StaffAssignment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Tests\TestCase;

class RaffaDomainFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_report_request_requires_assignment_to_its_event(): void
    {
        $user = User::factory()->create();
        $client = Client::query()->create(['name' => 'Client', 'slug' => 'client']);
        $first = $this->event($client, 'first');
        $second = $this->event($client, 'second');
        $role = Role::query()->create(['name' => 'Organizer', 'slug' => 'event-organizer']);
        StaffAssignment::query()->create(['user_id' => $user->getKey(), 'event_id' => $first->getKey(), 'role_id' => $role->getKey()]);
        Queue::fake();

        $this->actingAs($user)->post("/events/{$second->getKey()}/reports/exports", [
            'dataset' => 'participants', 'format' => 'csv',
        ])->assertForbidden();

        $this->actingAs($user)->post("/events/{$first->getKey()}/reports/exports", [
            'dataset' => 'participants', 'format' => 'xlsx',
        ])->assertRedirect();
        $this->assertDatabaseHas('report_exports', [
            'event_id' => $first->getKey(), 'requested_by' => $user->getKey(),
            'kind' => 'participants', 'format' => 'xlsx', 'status' => 'queued',
        ]);
    }

    public function test_global_super_admin_can_request_report_for_another_event(): void
    {
        $user = User::factory()->create();
        $client = Client::query()->create(['name' => 'Client', 'slug' => 'client']);
        $assignedEvent = $this->event($client, 'assigned');
        $targetEvent = $this->event($client, 'target');
        $role = Role::query()->create(['name' => 'Super Administrator', 'slug' => 'super-admin']);
        StaffAssignment::query()->create([
            'user_id' => $user->getKey(),
            'event_id' => $assignedEvent->getKey(),
            'role_id' => $role->getKey(),
        ]);
        Queue::fake();

        $this->actingAs($user)->post("/events/{$targetEvent->getKey()}/reports/exports", [
            'dataset' => 'participants', 'format' => 'csv',
        ])->assertRedirect();

        $this->assertDatabaseHas('report_exports', [
            'event_id' => $targetEvent->getKey(),
            'requested_by' => $user->getKey(),
            'kind' => 'participants',
            'format' => 'csv',
        ]);
    }

    public function test_room_capacity_counts_overlapping_guests(): void
    {
        $client = Client::query()->create(['name' => 'Client', 'slug' => 'client']);
        $event = $this->event($client, 'first');
        $room = Room::query()->create([
            'event_id' => $event->getKey(), 'hotel_name' => 'Hotel', 'room_number' => '101', 'capacity' => 2,
        ]);
        $guests = collect(['one', 'two', 'three'])->map(function (string $name) use ($client, $event): EventParticipant {
            $person = Participant::query()->create([
                'client_id' => $client->getKey(), 'name' => $name, 'email' => $name.'@example.test',
            ]);

            return EventParticipant::query()->create([
                'event_id' => $event->getKey(), 'participant_id' => $person->getKey(),
            ]);
        });

        $action = app(AssignRoomWithOverlapCheckAction::class);
        $action->execute($room, $guests[0], '2026-11-01', '2026-11-03');
        $action->execute($room, $guests[1], '2026-11-02', '2026-11-04');

        $this->expectException(ValidationException::class);
        $action->execute($room, $guests[2], '2026-11-02', '2026-11-03');
    }

    public function test_log_mail_transport_cannot_mark_campaign_sent(): void
    {
        config()->set('mail.default', 'log');
        $campaign = new MessageCampaign(['status' => CampaignStatus::Approved]);

        $this->expectException(ValidationException::class);
        app(DispatchCampaignAction::class)->execute($campaign, 1);
    }

    public function test_csv_escapes_formula_prefixes(): void
    {
        $stream = fopen('php://temp', 'w+');
        app(ExportSanitizedReportAction::class)->execute(['Name'], [['=SUM(1,1)'], [' +cmd']], $stream);
        rewind($stream);
        $contents = stream_get_contents($stream);
        fclose($stream);

        $this->assertStringContainsString("'=SUM(1,1)", $contents);
        $this->assertStringContainsString("' +cmd", $contents);
    }

    public function test_async_report_writes_private_csv_and_literal_xlsx_cells(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $client = Client::query()->create(['name' => 'Client', 'slug' => 'client']);
        $event = $this->event($client, 'first');
        $person = Participant::query()->create([
            'client_id' => $client->getKey(), 'name' => '=2+2', 'email' => 'formula@example.test',
        ]);
        EventParticipant::query()->create(['event_id' => $event->getKey(), 'participant_id' => $person->getKey()]);

        foreach (['csv', 'xlsx'] as $format) {
            $report = ReportExport::query()->create([
                'event_id' => $event->getKey(), 'requested_by' => $user->getKey(),
                'kind' => 'participants', 'format' => $format, 'filters' => [],
                'status' => ReportExportStatus::Queued, 'expires_at' => now()->addDay(),
            ]);
            app(GenerateEventReportJob::class, ['exportId' => $report->getKey()])->handle(app(ExportSanitizedReportAction::class));
            $report->refresh();
            $this->assertSame(ReportExportStatus::Ready, $report->status);
            $this->assertSame(1, (int) $report->row_count);
            Storage::disk('local')->assertExists($report->path);

            if ($format === 'csv') {
                $this->assertStringContainsString("'=2+2", Storage::disk('local')->get($report->path));
            } else {
                $sheet = IOFactory::load(Storage::disk('local')->path($report->path))->getActiveSheet();
                $this->assertSame('=2+2', $sheet->getCell('B2')->getValue());
                $this->assertSame(DataType::TYPE_STRING, $sheet->getCell('B2')->getDataType());
            }
        }
    }

    public function test_roster_import_requires_review_before_commit(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $client = Client::query()->create(['name' => 'Client', 'slug' => 'client']);
        $event = $this->event($client, 'first');
        $role = Role::query()->create(['name' => 'Organizer', 'slug' => 'event-organizer']);
        StaffAssignment::query()->create(['user_id' => $user->getKey(), 'event_id' => $event->getKey(), 'role_id' => $role->getKey()]);
        $person = Participant::query()->create([
            'client_id' => $client->getKey(), 'name' => 'Alice', 'email' => 'alice@example.test',
        ]);
        EventParticipant::query()->create([
            'event_id' => $event->getKey(), 'participant_id' => $person->getKey(),
            'registration_number' => 'REG-001', 'registration_status' => 'confirmed',
        ]);
        $competition = Competition::query()->create([
            'event_id' => $event->getKey(), 'name' => 'Chess', 'game_label' => 'Chess',
            'model' => CompetitionModel::HeadToHead, 'entry_type' => CompetitionEntryType::Individual,
            'configuration_version' => 1, 'configuration_snapshot' => ['roster' => ['minimum' => 1, 'maximum' => 1]],
            'status' => CompetitionStatus::Ready, 'visibility' => CompetitionVisibility::Private,
            'roster_edit_enabled' => false, 'captain_submission_enabled' => false,
        ]);
        $base = "/events/{$event->getKey()}/competitions/{$competition->getKey()}/roster-imports";
        $csv = "reference,display_name,registration_number,role\nCH-1,Alice,REG-001,member\n";

        $this->actingAs($user)->post($base, ['file' => UploadedFile::fake()->createWithContent('roster.csv', $csv)])->assertRedirect();
        $batchId = (int) DB::table('competition_roster_import_batches')->value('id');
        $this->assertGreaterThan(0, $batchId);
        $this->actingAs($user)->post("{$base}/{$batchId}/commit", ['commit_valid_only' => false])->assertSessionHasErrors('batch');
        $this->actingAs($user)->post("{$base}/{$batchId}/map", [
            'mapping' => ['reference' => 0, 'display_name' => 1, 'registration_number' => 2, 'role' => 3],
        ])->assertRedirect();
        $this->assertDatabaseHas('competition_roster_import_batches', ['id' => $batchId, 'valid_rows' => 1, 'invalid_rows' => 0, 'status' => 'reviewed']);
        $this->actingAs($user)->post("{$base}/{$batchId}/commit", ['commit_valid_only' => false])->assertRedirect();
        $this->assertDatabaseHas('competition_entries', ['competition_id' => $competition->getKey(), 'reference' => 'CH-1']);
        $this->assertDatabaseHas('competition_roster_import_batches', ['id' => $batchId, 'status' => 'committed']);
    }

    public function test_walkover_is_recorded_without_artificial_score_lines(): void
    {
        $user = User::factory()->create();
        $client = Client::query()->create(['name' => 'Client', 'slug' => 'client']);
        $event = $this->event($client, 'first');
        $role = Role::query()->create(['name' => 'Official', 'slug' => 'event-organizer']);
        $competition = Competition::query()->create([
            'event_id' => $event->getKey(), 'name' => 'Chess', 'game_label' => 'Chess',
            'model' => CompetitionModel::HeadToHead, 'entry_type' => CompetitionEntryType::Individual,
            'configuration_version' => 1, 'configuration_snapshot' => [],
            'status' => CompetitionStatus::Ready, 'visibility' => CompetitionVisibility::Private,
            'roster_edit_enabled' => false, 'captain_submission_enabled' => false,
        ]);
        CompetitionOfficial::query()->create(['competition_id' => $competition->getKey(), 'user_id' => $user->getKey(), 'role_id' => $role->getKey()]);
        $stage = CompetitionStage::query()->create([
            'competition_id' => $competition->getKey(), 'name' => 'Final', 'sequence' => 1,
            'format' => CompetitionStageFormat::SingleElimination, 'configuration' => [], 'status' => CompetitionStageStatus::Ready,
        ]);
        $first = CompetitionEntry::query()->create(['competition_id' => $competition->getKey(), 'reference' => 'A', 'display_name' => 'Alice', 'status' => 'approved']);
        $second = CompetitionEntry::query()->create(['competition_id' => $competition->getKey(), 'reference' => 'B', 'display_name' => 'Bob', 'status' => 'approved']);
        $match = CompetitionMatch::query()->create(['stage_id' => $stage->getKey(), 'reference' => 'F-1', 'round_number' => 1, 'status' => 'scheduled', 'series_length' => 1, 'version' => 1]);
        MatchSlot::query()->create(['match_id' => $match->getKey(), 'slot_number' => 1, 'entry_id' => $first->getKey(), 'is_bye' => false]);
        MatchSlot::query()->create(['match_id' => $match->getKey(), 'slot_number' => 2, 'entry_id' => $second->getKey(), 'is_bye' => false]);

        $submission = app(RecordSpecialMatchResultAction::class)->execute($match, $user->getKey(), 1, 'walkover', 'Tidak hadir', $first->getKey());

        $this->assertSame('walkover', $submission->exception_type);
        $this->assertSame($first->getKey(), $submission->exception_payload['winner_entry_id']);
        $this->assertDatabaseMissing('result_lines', ['submission_id' => $submission->getKey()]);
    }

    private function event(Client $client, string $slug): Event
    {
        $event = Event::query()->create([
            'client_id' => $client->getKey(), 'name' => $slug, 'slug' => $slug,
            'start_date' => now()->addDay(), 'end_date' => now()->addDays(2),
        ]);
        EventModule::query()->create(['event_id' => $event->getKey(), 'module_key' => 'logistics', 'is_enabled' => true]);
        EventModule::query()->create(['event_id' => $event->getKey(), 'module_key' => 'tournaments', 'is_enabled' => true]);

        return $event;
    }
}
