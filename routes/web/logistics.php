<?php

declare(strict_types=1);

use App\Http\Controllers\LogisticsController;
use Illuminate\Support\Facades\Route;

// Logistics & Hospitality
Route::get('/logistics', [LogisticsController::class, 'selectEvent'])->name('logistics.select-event');

Route::prefix('/events/{event}/logistics')
    ->middleware('event.module:logistics')
    ->name('logistics.')
    ->group(function (): void {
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
