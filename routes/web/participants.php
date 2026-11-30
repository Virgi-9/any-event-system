<?php

declare(strict_types=1);

use App\Http\Controllers\ParticipantController;
use App\Http\Controllers\ParticipantImportController;
use Illuminate\Support\Facades\Route;

// Participants, import wizard & bulk operations (Module: participants)
Route::middleware('event.module:participants')->group(function (): void {
    Route::get('/participants', [ParticipantController::class, 'index'])->name('participants.index');
    Route::post('/participants', [ParticipantController::class, 'store'])->name('participants.store');
    Route::post('/participants/{eventParticipant}/token', [ParticipantController::class, 'issuePortalToken'])->name('participants.token');
    Route::post('/participants/{eventParticipant}/cancel', [ParticipantController::class, 'cancel'])->name('participants.cancel');
    Route::post('/participants/bulk-assign', [ParticipantController::class, 'bulkAssign'])->name('participants.bulk-assign');

    Route::get('/participants/import', [ParticipantImportController::class, 'create'])->name('participants.import');
    Route::post('/api/participants/import/upload', [ParticipantImportController::class, 'upload'])->name('api.participants.import.upload');
    Route::post('/api/participants/import/{batch}/map', [ParticipantImportController::class, 'map'])->name('api.participants.import.map');
    Route::post('/api/participants/import/{batch}/commit', [ParticipantImportController::class, 'commit'])->name('api.participants.import.commit');
    Route::post('/api/participants/import/commit-dataset', [ParticipantImportController::class, 'commitDirect'])->name('api.participants.import.commit-dataset');
});
