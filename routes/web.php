<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Public/Landing');
})->name('home');

Route::get('/admin', function () {
    return Inertia::render('Dashboard/Index');
})->name('admin.dashboard');

Route::get('/participants', function () {
    return Inertia::render('Participants/Index');
})->name('participants.index');

Route::get('/participants/import', function () {
    return Inertia::render('Participants/ImportWizard');
})->name('participants.import');

Route::get('/agenda', function () {
    return Inertia::render('Agenda/Index');
})->name('agenda.index');

Route::get('/checkin', function () {
    return Inertia::render('Checkin/Scanner');
})->name('checkin.scanner');

Route::get('/competitions', function () {
    return Inertia::render('Tournaments/Index');
})->name('competitions.index');

Route::get('/logistics', function () {
    return Inertia::render('Logistics/Index');
})->name('logistics.index');

Route::get('/communications', function () {
    return Inertia::render('Communications/Index');
})->name('communications.index');

Route::get('/portal', function () {
    return Inertia::render('Portal/Index');
})->name('portal.index');

Route::get('/settings', function () {
    return Inertia::render('Settings/Index');
})->name('settings.index');

Route::get('/reports', function () {
    return Inertia::render('Reports/Index');
})->name('reports.index');

Route::get('/events', function () {
    return Inertia::render('Events/Index');
})->name('events.index');

Route::get('/register', function () {
    return Inertia::render('Public/Register');
})->name('register');
