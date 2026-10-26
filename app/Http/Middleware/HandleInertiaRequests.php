<?php

namespace App\Http\Middleware;

use App\Enums\EventStatus;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $currentEvent = null;
        try {
            if (Schema::hasTable('events')) {
                $event = Event::with('client')
                    ->where('status', EventStatus::Live)
                    ->latest()
                    ->first()
                    ?? Event::with('client')->latest()->first();

                if ($event) {
                    $currentEvent = [
                        'id' => (string) $event->id,
                        'name' => $event->name,
                        'slug' => $event->slug,
                        'client' => $event->client?->name ?? 'Internal Ops',
                        'status' => $event->status->value,
                        'timezone' => $event->timezone ?? 'Asia/Jakarta (UTC+7)',
                    ];
                }
            }
        } catch (\Throwable) {
            // Safely fallback when tables are not yet migrated
        }

        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ] : null,
            ],
            'currentEvent' => $currentEvent,
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
        ];
    }
}
