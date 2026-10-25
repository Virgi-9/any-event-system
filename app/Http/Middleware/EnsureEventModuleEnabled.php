<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\Event;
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
        $eventId = $request->route('event')?->id
            ?? $request->input('event_id')
            ?? Event::where('status', 'live')->latest()->value('id')
            ?? Event::latest()->value('id');

        if (! $eventId) {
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
}
