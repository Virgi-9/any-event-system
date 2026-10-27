<?php

declare(strict_types=1);

use App\Enums\EventStatus;
use App\Enums\MatchStatus;
use App\Http\Controllers\ActivityController;
use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CheckinScannerController;
use App\Http\Controllers\CommunicationController;
use App\Http\Controllers\CompetitionController;
use App\Http\Controllers\CompetitionRosterImportController;
use App\Http\Controllers\CompetitionSetupController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\LogisticsController;
use App\Http\Controllers\ParticipantController;
use App\Http\Controllers\ParticipantImportController;
use App\Http\Controllers\ParticipantPortalController;
use App\Http\Controllers\PublicEventController;
use App\Http\Controllers\RegistrationFormController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\StaffAssignmentController;
use App\Http\Controllers\StaffController;
use App\Models\Event;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Public Routes
Route::get('/', function () {
    try {
        /** @var Event|null $event */
        $eventQuery = fn () => Event::with([
            'activities' => fn ($q) => $q->orderBy('starts_at'),
            'competitions' => fn ($q) => $q->whereIn('status', ['ready', 'live', 'completed']),
            'competitions.stages.matches' => fn ($q) => $q->with([
                'slots.entry',
                'resultSubmissions.lines',
                'resultConfirmations',
            ])->orderByDesc('round_number')->orderBy('reference'),
        ]);

        $event = $eventQuery()
            ->where('status', EventStatus::Live)
            ->latest('id')
            ->first()
            ?? $eventQuery()
                ->whereIn('status', [EventStatus::Ready, EventStatus::Live])
                ->latest('id')
                ->first();
    } catch (Throwable) {
        $event = null;
    }

    if (! $event) {
        return Inertia::render('Public/Landing', [
            'event' => null,
            'activities' => [],
            'competitions' => [],
            'featuredMatches' => [],
        ]);
    }

    $featuredMatches = [];
    foreach ($event->competitions as $comp) {
        foreach ($comp->stages as $stage) {
            foreach ($stage->matches as $match) {
                $sub = $match->resultSubmissions->first();
                $slotA = $match->slots->firstWhere('slot_number', 1);
                $slotB = $match->slots->firstWhere('slot_number', 2);
                $entryA = $slotA?->entry;
                $entryB = $slotB?->entry;
                $lineA = $sub?->lines->firstWhere('entry_id', $entryA?->id);
                $lineB = $sub?->lines->firstWhere('entry_id', $entryB?->id);

                $roundLabel = match (true) {
                    str_starts_with($match->reference, 'FNL') => 'Grand Final',
                    str_starts_with($match->reference, 'P34') => 'Perebutan Juara 3 & 4',
                    str_starts_with($match->reference, 'SMF-01') => 'Semifinal 1',
                    str_starts_with($match->reference, 'SMF-02') => 'Semifinal 2',
                    default => 'Match '.$match->reference,
                };

                $featuredMatches[] = [
                    'id' => $match->id,
                    'reference' => $match->reference,
                    'competition_name' => $comp->name,
                    'game_label' => $comp->game_label,
                    'round_label' => $roundLabel,
                    'status' => $match->status instanceof MatchStatus ? $match->status->value : (string) $match->status,
                    'note' => $match->resultConfirmations->first()?->reason,
                    'team_a' => [
                        'name' => $entryA?->display_name ?? 'TBD',
                        'score' => $lineA ? (int) $lineA->points : null,
                        'is_winner' => $lineA?->outcome === 'win',
                    ],
                    'team_b' => [
                        'name' => $entryB?->display_name ?? 'TBD',
                        'score' => $lineB ? (int) $lineB->points : null,
                        'is_winner' => $lineB?->outcome === 'win',
                    ],
                ];
            }
        }
    }

    return Inertia::render('Public/Landing', [
        'event' => [
            'name' => $event->name,
            'slug' => $event->slug,
            'status' => $event->status,
            'location' => $event->location,
            'description' => $event->description,
            'start_date' => $event->start_date?->toIso8601String(),
            'end_date' => $event->end_date?->toIso8601String(),
        ],
        'activities' => $event->activities->map(fn ($a) => [
            'id' => $a->id,
            'title' => $a->title,
            'venue' => $a->venue,
            'speaker' => $a->speaker,
            'starts_at' => $a->starts_at?->toIso8601String(),
            'ends_at' => $a->ends_at?->toIso8601String(),
        ])->values(),
        'competitions' => $event->competitions->map(fn ($c) => [
            'id' => $c->id,
            'name' => $c->name,
            'game_label' => $c->game_label,
            'model' => $c->model,
            'status' => $c->status,
        ])->values(),
        'featuredMatches' => $featuredMatches,
    ]);
})->name('home');
Route::get('/e/{slug}', [PublicEventController::class, 'show'])->name('public.event');
Route::get('/e/{slug}/agenda', [PublicEventController::class, 'agenda'])->name('public.agenda');

// Staff Authentication (PRD: Public staff registration is disabled)
Route::get('/login', [AuthController::class, 'showLoginForm'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.attempt');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

Route::get('/register', function () {
    return Inertia::render('Public/Register');
})->name('register');

// Participant Guest Portal (Isolated Session Token)
Route::get('/portal', [ParticipantPortalController::class, 'index'])->name('portal.index');
Route::get('/portal/redeem', [ParticipantPortalController::class, 'redeem'])->name('portal.redeem');
Route::post('/portal/rsvp', [ParticipantPortalController::class, 'rsvp'])->name('portal.rsvp');
Route::post('/portal/logout', [ParticipantPortalController::class, 'logout'])->name('portal.logout');

// Jonni's Domain 01: Core & Dashboard
Route::get('/admin', [AdminDashboardController::class, 'index'])->name('admin.dashboard');

// Staff Management
Route::get('/staff', [StaffController::class, 'index'])->name('staff.index');
Route::post('/staff', [StaffController::class, 'store'])->name('staff.store');
Route::put('/staff/{user}', [StaffController::class, 'update'])->name('staff.update');
Route::post('/staff/{user}/assign', [StaffAssignmentController::class, 'store'])->name('staff.assign');
Route::delete('/staff/assignments/{assignment}', [StaffAssignmentController::class, 'destroy'])->name('staff.assign.revoke');

Route::get('/events', [EventController::class, 'index'])->name('events.index');
Route::post('/events', [EventController::class, 'store'])->name('events.store');
Route::put('/events/{event}', [EventController::class, 'update'])->name('events.update');
Route::delete('/events/{event}', [EventController::class, 'destroy'])->name('events.destroy');
Route::post('/events/{event}/status', [EventController::class, 'updateStatus'])->name('events.status.update');
Route::post('/events/{event}/duplicate', [EventController::class, 'duplicate'])->name('events.duplicate');
Route::post('/events/{event}/publish', [EventController::class, 'publish'])->name('events.publish');
Route::get('/events/{event}/forms', [RegistrationFormController::class, 'index'])->name('events.forms.index');
Route::post('/events/{event}/forms', [RegistrationFormController::class, 'store'])->name('events.forms.store');
Route::put('/events/{event}/forms/{form}', [RegistrationFormController::class, 'update'])->name('events.forms.update');
Route::post('/events/{event}/forms/{form}/toggle', [RegistrationFormController::class, 'toggle'])->name('events.forms.toggle');

// Jonni's Domain 02: Participants & 5-Step Import
Route::get('/participants', [ParticipantController::class, 'index'])->name('participants.index')->middleware('event.module:participants');
Route::post('/participants', [ParticipantController::class, 'store'])->name('participants.store')->middleware('event.module:participants');
Route::post('/participants/{eventParticipant}/token', [ParticipantController::class, 'issuePortalToken'])->name('participants.token');
Route::post('/participants/{eventParticipant}/cancel', [ParticipantController::class, 'cancel'])->name('participants.cancel');
Route::post('/participants/bulk-assign', [ParticipantController::class, 'bulkAssign'])->name('participants.bulk-assign');

Route::get('/participants/import', [ParticipantImportController::class, 'create'])->name('participants.import')->middleware('event.module:participants');
Route::post('/api/participants/import/upload', [ParticipantImportController::class, 'upload'])->name('api.participants.import.upload')->middleware('event.module:participants');
Route::post('/api/participants/import/{batch}/map', [ParticipantImportController::class, 'map'])->name('api.participants.import.map')->middleware('event.module:participants');
Route::post('/api/participants/import/{batch}/commit', [ParticipantImportController::class, 'commit'])->name('api.participants.import.commit')->middleware('event.module:participants');
Route::post('/api/participants/import/commit-dataset', [ParticipantImportController::class, 'commitDirect'])->name('api.participants.import.commit-dataset')->middleware('event.module:participants');

// Jonni's Domain 03: Scanner & Check-in Point API
Route::get('/checkin', [CheckinScannerController::class, 'index'])->name('checkin.scanner')->middleware('event.module:checkin');
Route::get('/checkin/{checkinPoint}/print', [CheckinScannerController::class, 'printList'])->name('checkin.print');
Route::post('/api/checkin/scan', [CheckinScannerController::class, 'scan'])->name('api.checkin.scan')->middleware('event.module:checkin');
Route::post('/api/checkin/attendance/{eventParticipant}/correct', [CheckinScannerController::class, 'correctAttendance'])->name('api.checkin.correct')->middleware('event.module:checkin');

Route::get('/agenda', [ActivityController::class, 'index'])->name('agenda.index');
Route::post('/agenda', [ActivityController::class, 'store'])->name('agenda.store');
Route::post('/agenda/{activity}/enroll', [ActivityController::class, 'enroll'])->name('agenda.enroll');
Route::get('/agenda/{activity}/online-access', [ActivityController::class, 'getOnlineAccess'])->name('agenda.online-access');
Route::post('/agenda/{activity}/self-checkin', [ActivityController::class, 'selfCheckin'])->name('agenda.self-checkin');

Route::middleware('auth')->group(function (): void {
    Route::get('/logistics', [LogisticsController::class, 'selectEvent'])->name('logistics.select-event');
    Route::prefix('/events/{event}/logistics')->middleware('event.module:logistics')->name('logistics.')->group(function (): void {
        Route::get('/', [LogisticsController::class, 'index'])->name('index');
        Route::post('/travel', [LogisticsController::class, 'storeTravel'])->name('travel.store');
        Route::patch('/travel/{travel}', [LogisticsController::class, 'updateTravel'])->name('travel.update');
        Route::post('/transport-runs', [LogisticsController::class, 'storeRun'])->name('runs.store');
        Route::post('/transport-runs/{run}/passengers', [LogisticsController::class, 'assignPassenger'])->name('passengers.store');
        Route::post('/transport-runs/{run}/passengers/{passenger}/board', [LogisticsController::class, 'boardPassenger'])->name('passengers.board');
        Route::post('/rooms/assign', [LogisticsController::class, 'assignRoom'])->name('rooms.assign');
        Route::post('/baggage', [LogisticsController::class, 'storeBaggage'])->name('baggage.store');
        Route::post('/baggage/{baggage}/movement', [LogisticsController::class, 'logBaggage'])->name('baggage.movement');
    });
});

// Raffa's Domain 05, 06, 07: Competitions, Communications, Reports
Route::middleware('auth')->group(function (): void {
    Route::get('/competitions', [CompetitionController::class, 'selectEvent'])->name('competitions.select-event');
    Route::prefix('/events/{event}/competitions')->middleware('event.module:tournaments')->name('competitions.')->group(function (): void {
        Route::get('/', [CompetitionController::class, 'index'])->name('index');
        Route::post('/presets', [CompetitionSetupController::class, 'storePreset'])->name('presets.store');
        Route::post('/', [CompetitionSetupController::class, 'storeCompetition'])->name('store');
        Route::post('/{competition}/entries', [CompetitionSetupController::class, 'storeEntry'])->name('entries.store');
        Route::post('/{competition}/roster-imports', [CompetitionRosterImportController::class, 'upload'])->name('roster-imports.upload');
        Route::get('/{competition}/roster-imports/{batch}', [CompetitionRosterImportController::class, 'show'])->name('roster-imports.show');
        Route::post('/{competition}/roster-imports/{batch}/map', [CompetitionRosterImportController::class, 'map'])->name('roster-imports.map');
        Route::post('/{competition}/roster-imports/{batch}/commit', [CompetitionRosterImportController::class, 'commit'])->name('roster-imports.commit');
        Route::post('/entries/{entry}/roster', [CompetitionSetupController::class, 'updateRoster'])->name('entries.roster');
        Route::post('/{competition}/stages', [CompetitionSetupController::class, 'storeStage'])->name('stages.store');
        Route::get('/stages/{stage}/fixtures/preview', [CompetitionSetupController::class, 'previewFixtures'])->name('stages.preview');
        Route::post('/{competition}/fixtures/publish', [CompetitionSetupController::class, 'publishFixtures'])->name('fixtures.publish');
        Route::post('/{competition}/bracket/publish', [CompetitionSetupController::class, 'publishBracket'])->name('bracket.publish');
        Route::post('/matches/{match}/disputes', [CompetitionSetupController::class, 'openDispute'])->name('disputes.store');
        Route::post('/disputes/{dispute}/resolve', [CompetitionSetupController::class, 'resolveDispute'])->name('disputes.resolve');
        Route::post('/stages/{stage}/qualifications', [CompetitionSetupController::class, 'createQualification'])->name('qualifications.store');
        Route::post('/qualifications/{qualification}/advance', [CompetitionSetupController::class, 'advanceQualification'])->name('qualifications.advance');
        Route::post('/matches/{match}/draft', [CompetitionController::class, 'draft'])->name('matches.draft');
        Route::post('/matches/{match}/special-result', [CompetitionController::class, 'specialResult'])->name('matches.special-result');
        Route::post('/matches/{match}/submissions/{submission}/submit', [CompetitionController::class, 'submit'])->name('matches.submit');
        Route::post('/matches/{match}/submissions/{submission}/confirm', [CompetitionController::class, 'confirm'])->name('matches.confirm');
        Route::post('/matches/{match}/schedule', [CompetitionController::class, 'schedule'])->name('matches.schedule');
        Route::post('/stages/{stage}/fixtures', [CompetitionController::class, 'generateFixtures'])->name('stages.fixtures');
        Route::post('/standings/{snapshot}/publish', [CompetitionController::class, 'publishStandings'])->name('standings.publish');
    });
});

Route::middleware('auth')->group(function (): void {
    Route::get('/communications', [CommunicationController::class, 'selectEvent'])->name('communications.select-event');
    Route::prefix('/events/{event}/communications')->middleware('event.module:communications')->name('communications.')->group(function (): void {
        Route::get('/', [CommunicationController::class, 'index'])->name('index');
        Route::post('/campaigns', [CommunicationController::class, 'store'])->name('campaigns.store');
        Route::post('/campaigns/{campaign}/preview', [CommunicationController::class, 'preview'])->name('campaigns.preview');
        Route::post('/campaigns/{campaign}/approve', [CommunicationController::class, 'approve'])->name('campaigns.approve');
        Route::post('/campaigns/{campaign}/send', [CommunicationController::class, 'send'])->name('campaigns.send');
        Route::post('/announcements', [CommunicationController::class, 'publishAnnouncement'])->name('announcements.publish');
        Route::post('/schedule-changes', [CommunicationController::class, 'prepareScheduleChange'])->name('schedule-changes.store');
        Route::post('/schedule-changes/{announcement}/approve', [CommunicationController::class, 'approveScheduleChange'])->name('schedule-changes.approve');
        Route::post('/assets', [CommunicationController::class, 'uploadAsset'])->name('assets.store');
        Route::post('/links', [CommunicationController::class, 'storeExternalLink'])->name('links.store');
        Route::post('/assets/{asset}/publish', [CommunicationController::class, 'publishAsset'])->name('assets.publish');
        Route::get('/assets/{asset}/download', [CommunicationController::class, 'downloadAsset'])->name('assets.download');
    });
});

Route::middleware('auth')->group(function (): void {
    Route::get('/reports', [ReportController::class, 'selectEvent'])->name('reports.select-event');
    Route::prefix('/events/{event}/reports')->name('reports.')->group(function (): void {
        Route::get('/', [ReportController::class, 'index'])->name('index');
        Route::post('/exports', [ReportController::class, 'requestExport'])->name('request');
        Route::get('/exports/{report}/download', [ReportController::class, 'download'])->name('download');
    });
});

Route::get('/settings', function () {
    return Inertia::render('Settings/Index');
})->name('settings.index');
