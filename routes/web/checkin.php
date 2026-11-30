<?php

declare(strict_types=1);

use App\Http\Controllers\CheckinScannerController;
use Illuminate\Support\Facades\Route;

// Check-in scanner & attendance correction (Module: checkin)
Route::middleware('event.module:checkin')->group(function (): void {
    Route::get('/checkin', [CheckinScannerController::class, 'index'])->name('checkin.scanner');
    Route::get('/checkin/{checkinPoint}/print', [CheckinScannerController::class, 'printList'])->name('checkin.print');
    Route::post('/api/checkin/scan', [CheckinScannerController::class, 'scan'])->name('api.checkin.scan');
    Route::post('/api/checkin/attendance/{eventParticipant}/correct', [CheckinScannerController::class, 'correctAttendance'])->name('api.checkin.correct');
});
