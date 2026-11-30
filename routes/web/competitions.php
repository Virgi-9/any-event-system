<?php

declare(strict_types=1);

use App\Http\Controllers\CompetitionController;
use App\Http\Controllers\CompetitionRosterImportController;
use App\Http\Controllers\CompetitionSetupController;
use Illuminate\Support\Facades\Route;

// Competitions & Tournament Management
Route::get('/competitions', [CompetitionController::class, 'selectEvent'])->name('competitions.select-event');

Route::prefix('/events/{event}/competitions')
    ->middleware('event.module:tournaments')
    ->name('competitions.')
    ->group(function (): void {
        Route::get('/', [CompetitionController::class, 'index'])->name('index');
        Route::post('/presets', [CompetitionSetupController::class, 'storePreset'])->name('presets.store');
        Route::post('/', [CompetitionSetupController::class, 'storeCompetition'])->name('store');

        Route::scopeBindings()->group(function (): void {
            Route::post('/{competition}/entries', [CompetitionSetupController::class, 'storeEntry'])->name('entries.store');
            Route::post('/{competition}/roster-imports', [CompetitionRosterImportController::class, 'upload'])->name('roster-imports.upload');
            Route::get('/{competition}/roster-imports/{batch}', [CompetitionRosterImportController::class, 'show'])->name('roster-imports.show');
            Route::post('/{competition}/roster-imports/{batch}/map', [CompetitionRosterImportController::class, 'map'])->name('roster-imports.map');
            Route::post('/{competition}/roster-imports/{batch}/commit', [CompetitionRosterImportController::class, 'commit'])->name('roster-imports.commit');
            Route::post('/{competition}/stages', [CompetitionSetupController::class, 'storeStage'])->name('stages.store');
            Route::post('/{competition}/fixtures/publish', [CompetitionSetupController::class, 'publishFixtures'])->name('fixtures.publish');
            Route::post('/{competition}/bracket/publish', [CompetitionSetupController::class, 'publishBracket'])->name('bracket.publish');
        });

        Route::post('/entries/{entry}/roster', [CompetitionSetupController::class, 'updateRoster'])->name('entries.roster');
        Route::get('/stages/{stage}/fixtures/preview', [CompetitionSetupController::class, 'previewFixtures'])->name('stages.preview');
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
