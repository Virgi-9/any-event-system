<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Checkin\CorrectAttendanceAction;
use App\Actions\Checkin\ProcessCheckinScanAction;
use App\Authorization\EventAuthorization;
use App\Enums\AttendanceStatus;
use App\Models\CheckinPoint;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\User;
use DomainException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CheckinScannerController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $eventQuery = Event::where('status', 'live')->latest();
        if ($user) {
            $scopedIds = EventAuthorization::getScopedEventIds($user);
            if ($scopedIds !== null) {
                $eventQuery->whereIn('id', $scopedIds);
            }
        }

        $event = $eventQuery->first() ?? Event::latest()->first();

        $checkinPoints = collect();
        if ($event) {
            CheckinPoint::firstOrCreate(
                ['event_id' => $event->id, 'name' => 'Gate A - Main Hall Arrival'],
                ['location' => 'Main Entrance', 'is_active' => true]
            );
            $checkinPoints = CheckinPoint::where('event_id', $event->id)->where('is_active', true)->get();
        }

        return Inertia::render('Checkin/Scanner', [
            'event' => $event ? [
                'id' => (string) $event->id,
                'name' => $event->name,
                'slug' => $event->slug,
            ] : null,
            'checkinPoints' => $checkinPoints->map(fn ($cp) => [
                'id' => (string) $cp->id,
                'name' => $cp->name,
                'location' => $cp->location,
            ]),
        ]);
    }

    public function scan(Request $request, ProcessCheckinScanAction $action): JsonResponse
    {
        $validated = $request->validate([
            'pass_code' => 'required|string',
            'checkin_point_id' => 'nullable',
            'request_key' => 'nullable|string|max:255',
        ]);

        $checkinPoint = null;
        if (! empty($validated['checkin_point_id'])) {
            $checkinPoint = CheckinPoint::find($validated['checkin_point_id']);
        }

        if (! $checkinPoint) {
            $event = Event::where('status', 'live')->latest()->first() ?? Event::latest()->first();
            if ($event) {
                $checkinPoint = CheckinPoint::firstOrCreate(
                    ['event_id' => $event->id, 'name' => 'Gate A - Main Hall Arrival'],
                    ['location' => 'Main Entrance', 'is_active' => true]
                );
            }
        }

        if (! $checkinPoint) {
            return response()->json([
                'status' => 'invalid_pass',
                'message' => 'No active checkin gate configured.',
                'participant' => null,
                'scanned_at' => now()->toISOString(),
            ], 200);
        }

        $scanner = $request->user() ?? User::first() ?? User::create([
            'name' => 'Gate Operator',
            'email' => 'operator@alamtri.local',
            'password' => bcrypt('password123'),
        ]);

        $result = $action->execute(
            $validated['pass_code'],
            $checkinPoint,
            $scanner,
            $validated['request_key'] ?? null
        );

        return response()->json([
            'status' => $result['status']->value,
            'message' => $result['message'],
            'participant' => $result['participant'],
            'scanned_at' => $result['scanned_at'],
        ]);
    }

    /**
     * FR-C04: Void or correct attendance with mandatory reason and immutable audit log.
     */
    public function correctAttendance(
        EventParticipant $eventParticipant,
        Request $request,
        CorrectAttendanceAction $action
    ): JsonResponse {
        $staff = $request->user() ?? User::first();
        if ($staff) {
            EventAuthorization::authorize($staff, $eventParticipant->event, 'participants.manage');
        }

        $validated = $request->validate([
            'status' => 'required|string|in:not_checked_in,checked_in,cancelled',
            'reason' => 'required|string|min:3|max:500',
        ]);

        try {
            $newStatus = AttendanceStatus::from($validated['status']);
            $audit = $action->execute($eventParticipant, $newStatus, $validated['reason'], $staff);

            return response()->json([
                'success' => true,
                'message' => 'Status kehadiran berhasil dikoreksi dan dicatat ke audit log.',
                'attendance_status' => $eventParticipant->fresh()->attendance_status->value,
                'audit' => [
                    'id' => $audit->id,
                    'reason' => $audit->reason,
                    'performed_by' => $staff->name ?? 'Staff',
                    'timestamp' => $audit->created_at->toISOString(),
                ],
            ]);
        } catch (DomainException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    public function printList(CheckinPoint $checkinPoint, Request $request): Response
    {
        $event = $checkinPoint->event;

        $participants = EventParticipant::with(['participant', 'category', 'checkins' => function ($q) use ($checkinPoint) {
            $q->where('checkin_point_id', $checkinPoint->id)->latest('scanned_at');
        }])
            ->where('event_id', $event->id)
            ->get()
            ->map(fn (EventParticipant $ep) => [
                'id' => (string) $ep->id,
                'reference' => $ep->registration_number ?? "EP-{$ep->id}",
                'name' => $ep->participant?->name ?? 'Unknown',
                'organization' => $ep->participant?->organization ?? '-',
                'category' => $ep->category?->name ?? 'General',
                'checkedIn' => $ep->attendance_status === AttendanceStatus::CheckedIn,
                'checkedInAt' => $ep->checkins->first()?->scanned_at?->format('H:i') ?? null,
            ])
            ->sortBy([
                ['checkedIn', 'asc'],
                ['name', 'asc'],
            ])
            ->values()
            ->all();

        return Inertia::render('Checkin/PrintList', [
            'event' => [
                'name' => $event->name,
                'client' => $event->client?->name ?? 'Penyelenggara',
            ],
            'checkinPoint' => [
                'id' => (string) $checkinPoint->id,
                'name' => $checkinPoint->name,
                'location' => $checkinPoint->location ?? 'Main Entrance',
            ],
            'participants' => $participants,
            'printedAt' => now()->format('d M Y, H:i T'),
        ]);
    }
}
