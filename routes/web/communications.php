<?php

declare(strict_types=1);

use App\Http\Controllers\CommunicationController;
use Illuminate\Support\Facades\Route;

// Event Communications & Broadcasts
Route::get('/communications', [CommunicationController::class, 'selectEvent'])->name('communications.select-event');

Route::prefix('/events/{event}/communications')
    ->middleware('event.module:communications')
    ->name('communications.')
    ->group(function (): void {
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
