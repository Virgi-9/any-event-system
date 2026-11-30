<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;

require __DIR__.'/web/public.php';
require __DIR__.'/web/portal.php';
require __DIR__.'/web/agenda.php';

Route::middleware('auth')->group(function (): void {
    require __DIR__.'/web/admin.php';
    require __DIR__.'/web/participants.php';
    require __DIR__.'/web/checkin.php';
    require __DIR__.'/web/logistics.php';
    require __DIR__.'/web/competitions.php';
    require __DIR__.'/web/communications.php';
    require __DIR__.'/web/reports.php';
});
