<?php

declare(strict_types=1);

use App\Http\Controllers\ActivityController;
use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CheckinScannerController;
use App\Http\Controllers\CommunicationController;
use App\Http\Controllers\CompetitionController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\LogisticsController;
use App\Http\Controllers\ParticipantController;
use App\Http\Controllers\ParticipantImportController;
use App\Http\Controllers\ParticipantPortalController;
use App\Http\Controllers\ReportController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Public Routes
Route::get('/', function () {
    return Inertia::render('Public/Landing');
})->name('home');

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

Route::get('/events', [EventController::class, 'index'])->name('events.index');
Route::post('/events', [EventController::class, 'store'])->name('events.store');
Route::put('/events/{event}', [EventController::class, 'update'])->name('events.update');
Route::delete('/events/{event}', [EventController::class, 'destroy'])->name('events.destroy');
Route::post('/events/{event}/status', [EventController::class, 'updateStatus'])->name('events.status.update');
Route::post('/events/{event}/duplicate', [EventController::class, 'duplicate'])->name('events.duplicate');

// Jonni's Domain 02: Participants & 5-Step Import
Route::get('/participants', [ParticipantController::class, 'index'])->name('participants.index');
Route::post('/participants', [ParticipantController::class, 'store'])->name('participants.store');
Route::post('/participants/{eventParticipant}/token', [ParticipantController::class, 'issuePortalToken'])->name('participants.token');

Route::get('/participants/import', [ParticipantImportController::class, 'create'])->name('participants.import');
Route::post('/api/participants/import/upload', [ParticipantImportController::class, 'upload'])->name('api.participants.import.upload');
Route::post('/api/participants/import/{batch}/map', [ParticipantImportController::class, 'map'])->name('api.participants.import.map');
Route::post('/api/participants/import/{batch}/commit', [ParticipantImportController::class, 'commit'])->name('api.participants.import.commit');
Route::post('/api/participants/import/commit-dataset', [ParticipantImportController::class, 'commitDirect'])->name('api.participants.import.commit-dataset');

// Jonni's Domain 03: Scanner & Check-in Point API
Route::get('/checkin', [CheckinScannerController::class, 'index'])->name('checkin.scanner');
Route::post('/api/checkin/scan', [CheckinScannerController::class, 'scan'])->name('api.checkin.scan');
Route::post('/api/checkin/attendance/{eventParticipant}/correct', [CheckinScannerController::class, 'correctAttendance'])->name('api.checkin.correct');

Route::get('/agenda', [ActivityController::class, 'index'])->name('agenda.index');
Route::post('/agenda', [ActivityController::class, 'store'])->name('agenda.store');
Route::post('/agenda/{activity}/enroll', [ActivityController::class, 'enroll'])->name('agenda.enroll');

// Jonni's Domain 08: Logistics
Route::get('/logistics', [LogisticsController::class, 'index'])->name('logistics.index');
Route::post('/logistics/assign-room', [LogisticsController::class, 'assignRoom'])->name('logistics.assign-room');
Route::post('/logistics/baggage', [LogisticsController::class, 'storeBaggage'])->name('logistics.baggage.store');
Route::post('/logistics/baggage/{baggage}/movement', [LogisticsController::class, 'logBaggage'])->name('logistics.baggage.movement');

// Raffa's Domain 05, 06, 07: Competitions, Communications, Reports
Route::get('/competitions', [CompetitionController::class, 'index'])->name('competitions.index');
Route::post('/competitions/matches/{match}/score', [CompetitionController::class, 'updateScore'])->name('competitions.matches.score');
Route::post('/competitions/matches/{match}/confirm', [CompetitionController::class, 'confirmResult'])->name('competitions.matches.confirm');

Route::get('/communications', [CommunicationController::class, 'index'])->name('communications.index');
Route::post('/communications', [CommunicationController::class, 'store'])->name('communications.store');

Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
Route::get('/reports/export', [ReportController::class, 'export'])->name('reports.export');

Route::get('/settings', function () {
    return Inertia::render('Settings/Index');
})->name('settings.index');
