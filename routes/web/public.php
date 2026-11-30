<?php

declare(strict_types=1);

use App\Http\Controllers\AuthController;
use App\Http\Controllers\LandingController;
use App\Http\Controllers\PublicEventController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Public Landing & Event Information
Route::get('/', LandingController::class)->name('home');
Route::get('/e/{slug}', [PublicEventController::class, 'show'])->name('public.event');
Route::get('/e/{slug}/agenda', [PublicEventController::class, 'agenda'])->name('public.agenda');

// Authentication & Public Registration
// Catatan: PRD menyatakan pendaftaran staf publik dinonaktifkan, namun rute /register saat ini masih menyajikan halaman register publik; dipertahankan untuk keputusan user.
Route::get('/login', [AuthController::class, 'showLoginForm'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.attempt');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

Route::get('/register', function () {
    return Inertia::render('Public/Register');
})->name('register');
