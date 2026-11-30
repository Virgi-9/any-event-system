<?php

declare(strict_types=1);

use App\Http\Controllers\ParticipantPortalController;
use Illuminate\Support\Facades\Route;

// Participant Guest Portal (Isolated Session Token)
Route::get('/portal', [ParticipantPortalController::class, 'index'])->name('portal.index');
Route::get('/portal/redeem', [ParticipantPortalController::class, 'redeem'])->middleware('throttle:portal-redeem')->name('portal.redeem');
Route::post('/portal/rsvp', [ParticipantPortalController::class, 'rsvp'])->name('portal.rsvp');
Route::post('/portal/logout', [ParticipantPortalController::class, 'logout'])->name('portal.logout');
