<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\AttendanceStatus;
use App\Enums\ImportBatchStatus;
use App\Models\Activity;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\ImportBatch;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(): Response
    {
        $activeEvent = Event::with(['client'])->where('status', 'live')->latest()->first()
            ?? Event::with(['client'])->latest()->first();

        $totalParticipants = EventParticipant::count();
        $checkedInCount = EventParticipant::where('attendance_status', AttendanceStatus::CheckedIn)->count();
        $checkInPercentage = $totalParticipants > 0 ? (int) round(($checkedInCount / $totalParticipants) * 100) : 0;
        $pendingImports = ImportBatch::whereIn('status', [ImportBatchStatus::Uploaded, ImportBatchStatus::Validating, ImportBatchStatus::ReadyToCommit])->count();

        $metrics = [
            'totalParticipants' => $totalParticipants,
            'checkedInCount' => $checkedInCount,
            'checkInPercentage' => $checkInPercentage,
            'pendingImports' => $pendingImports,
            'unresolvedMatches' => 0,
            'activeDisputes' => 0,
            'pendingApprovals' => EventParticipant::where('approval_status', 'pending')->count(),
        ];

        $recentActivities = Activity::with('event')
            ->orderBy('starts_at')
            ->take(5)
            ->get()
            ->map(fn (Activity $act) => [
                'id' => (string) $act->id,
                'title' => $act->title,
                'timeRange' => $act->starts_at->format('H:i').' - '.$act->ends_at->format('H:i').' WIB',
                'dayFormatted' => $act->starts_at->format('d M Y'),
                'startsAt' => $act->starts_at->toISOString(),
                'venue' => $act->venue ?? 'Main Stage',
                'speaker' => $act->speaker ?? '-',
                'status' => now()->between($act->starts_at, $act->ends_at) ? 'ongoing' : 'scheduled',
            ]);

        return Inertia::render('Dashboard/Index', [
            'activeEvent' => $activeEvent ? [
                'id' => (string) $activeEvent->id,
                'name' => $activeEvent->name,
                'slug' => $activeEvent->slug,
                'client' => $activeEvent->client?->name ?? 'Default Organization',
                'status' => $activeEvent->status->value,
                'startsAt' => $activeEvent->start_date?->toISOString(),
                'endsAt' => $activeEvent->end_date?->toISOString(),
            ] : null,
            'metrics' => $metrics,
            'recentActivities' => $recentActivities,
        ]);
    }
}
