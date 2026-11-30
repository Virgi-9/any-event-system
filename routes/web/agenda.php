<?php

declare(strict_types=1);

use App\Http\Controllers\ActivityController;
use Illuminate\Support\Facades\Route;

// Participant online session access & self-checkin (session-based)
Route::get('/agenda/{activity}/online-access', [ActivityController::class, 'getOnlineAccess'])
    ->middleware('throttle:portal-participant')
    ->name('agenda.online-access');
Route::post('/agenda/{activity}/self-checkin', [ActivityController::class, 'selfCheckin'])
    ->middleware('throttle:portal-participant')
    ->name('agenda.self-checkin');

// Staff Agenda Management (Authenticated)
Route::middleware('auth')->group(function (): void {
    Route::get('/agenda', [ActivityController::class, 'index'])->name('agenda.index');
    Route::post('/agenda', [ActivityController::class, 'store'])->name('agenda.store');
    Route::post('/agenda/{activity}/enroll', [ActivityController::class, 'enroll'])->name('agenda.enroll');
});
