<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\CheckinPoint;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\ImportBatch;
use App\Models\StaffAssignment;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureEventModuleEnabled
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string $moduleKey): Response
    {
        $eventId = $this->resolveEventId($request);

        if (! $eventId) {
            if (! $request->isMethodSafe()) {
                abort(422, 'Konteks event diperlukan untuk operasi ini.');
            }

            return $next($request);
        }

        $event = Event::with('modules')->find($eventId);
        if (! $event) {
            return $next($request);
        }

        $module = $event->modules->firstWhere('module_key', $moduleKey);
        $isEnabled = $module ? (bool) $module->is_enabled : true;

        if (! $isEnabled) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => "The [{$moduleKey}] module is disabled for this event.",
                ], 403);
            }

            return redirect()->route('events.index')->with(
                'error',
                "Modul [{$moduleKey}] dinonaktifkan pada event ini."
            );
        }

        return $next($request);
    }

    private function resolveEventId(Request $request): ?int
    {
        $eventParam = $request->route('event');
        if ($eventParam instanceof Event) {
            return (int) $eventParam->id;
        }
        if ($eventParam) {
            return (int) $eventParam;
        }

        $epParam = $request->route('eventParticipant');
        if ($epParam instanceof EventParticipant) {
            return (int) $epParam->event_id;
        }
        if ($epParam) {
            $epEventId = EventParticipant::where('id', $epParam)->value('event_id');
            if ($epEventId) {
                return (int) $epEventId;
            }
        }

        $cpParam = $request->route('checkinPoint');
        if ($cpParam instanceof CheckinPoint) {
            return (int) $cpParam->event_id;
        }
        if ($cpParam) {
            $cpEventId = CheckinPoint::where('id', $cpParam)->value('event_id');
            if ($cpEventId) {
                return (int) $cpEventId;
            }
        }

        $batchParam = $request->route('batch');
        if ($batchParam instanceof ImportBatch) {
            return (int) $batchParam->event_id;
        }
        if ($batchParam) {
            $batchEventId = ImportBatch::where('id', $batchParam)->value('event_id');
            if ($batchEventId) {
                return (int) $batchEventId;
            }
        }

        $participantIds = $request->input('participant_ids');
        if (is_array($participantIds) && ! empty($participantIds)) {
            $eventIds = EventParticipant::whereIn('id', $participantIds)
                ->distinct()
                ->pluck('event_id');

            abort_if($eventIds->count() > 1, 422, 'Semua peserta dalam operasi ini harus berasal dari event yang sama.');

            if ($eventIds->isNotEmpty()) {
                $epEventId = (int) $eventIds->first();
                $this->validateUserEventAccess($request, $epEventId);

                if ($request->filled('event_id')) {
                    $inputEventId = (int) $request->input('event_id');
                    abort_if($inputEventId !== $epEventId, 422, 'Event ID tidak cocok dengan event peserta.');
                    $this->validateUserEventAccess($request, $inputEventId);
                }

                return $epEventId;
            }
        }

        if ($request->filled('event_id')) {
            $inputEventId = (int) $request->input('event_id');
            $this->validateUserEventAccess($request, $inputEventId);

            return $inputEventId;
        }

        if ($request->isMethodSafe()) {
            return (int) (Event::where('status', 'live')->latest()->value('id')
                ?? Event::latest()->value('id'));
        }

        return null;
    }

    private function validateUserEventAccess(Request $request, int $eventId): void
    {
        $user = $request->user();
        if (! $user) {
            return;
        }

        $hasAccess = StaffAssignment::where('user_id', $user->id)
            ->where(function ($query) use ($eventId): void {
                $query->where('event_id', $eventId)
                    ->orWhereHas('role', fn ($roleQuery) => $roleQuery->where('slug', 'super-admin'));
            })
            ->exists();

        abort_unless($hasAccess, 403, 'Anda tidak memiliki penugasan staf pada event ini.');
    }
}
