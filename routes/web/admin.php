<?php

declare(strict_types=1);

use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\RegistrationFormController;
use App\Http\Controllers\StaffAssignmentController;
use App\Http\Controllers\StaffController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Admin dashboard & event management
Route::get('/admin', [AdminDashboardController::class, 'index'])->name('admin.dashboard');

// Staff Management
Route::get('/staff', [StaffController::class, 'index'])->name('staff.index');
Route::post('/staff', [StaffController::class, 'store'])->name('staff.store');
Route::put('/staff/{user}', [StaffController::class, 'update'])->name('staff.update');
Route::post('/staff/{user}/assign', [StaffAssignmentController::class, 'store'])->name('staff.assign');
Route::delete('/staff/assignments/{assignment}', [StaffAssignmentController::class, 'destroy'])->name('staff.assign.revoke');

// Events Management
Route::get('/events', [EventController::class, 'index'])->name('events.index');
Route::post('/events', [EventController::class, 'store'])->name('events.store');
Route::put('/events/{event}', [EventController::class, 'update'])->name('events.update');
Route::delete('/events/{event}', [EventController::class, 'destroy'])->name('events.destroy');
Route::post('/events/{event}/status', [EventController::class, 'updateStatus'])->name('events.status.update');
Route::post('/events/{event}/duplicate', [EventController::class, 'duplicate'])->name('events.duplicate');
Route::post('/events/{event}/publish', [EventController::class, 'publish'])->name('events.publish');

// Registration Forms
Route::get('/events/{event}/forms', [RegistrationFormController::class, 'index'])->name('events.forms.index');
Route::post('/events/{event}/forms', [RegistrationFormController::class, 'store'])->name('events.forms.store');
Route::put('/events/{event}/forms/{form}', [RegistrationFormController::class, 'update'])->name('events.forms.update');
Route::post('/events/{event}/forms/{form}/toggle', [RegistrationFormController::class, 'toggle'])->name('events.forms.toggle');

// System Settings
Route::get('/settings', function () {
    return Inertia::render('Settings/Index');
})->name('settings.index');
