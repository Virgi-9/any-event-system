<?php

declare(strict_types=1);

use App\Http\Controllers\ReportController;
use Illuminate\Support\Facades\Route;

// Reporting & Data Exports
Route::get('/reports', [ReportController::class, 'selectEvent'])->name('reports.select-event');

Route::prefix('/events/{event}/reports')->name('reports.')->group(function (): void {
    Route::get('/', [ReportController::class, 'index'])->name('index');
    Route::post('/exports', [ReportController::class, 'requestExport'])->name('request');
    Route::get('/exports/{report}/download', [ReportController::class, 'download'])->name('download');
});
