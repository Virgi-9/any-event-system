<?php

declare(strict_types=1);

namespace App\Support;

use App\Authorization\EventAuthorization;
use App\Models\Event;
use App\Models\StaffAssignment;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;

class EventDomainAccess
{
    public function authorize(Request $request, Event $event, string $domain): void
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        $hasRoleAccess = $this->assignmentQuery($user, $domain)
            ->where('event_id', $event->getKey())
            ->exists();
        abort_unless($hasRoleAccess || EventAuthorization::can($user, $event, $this->permissionFor($domain)), 403);

        $module = match ($domain) {
            'competition' => 'tournaments',
            'logistics', 'communications' => $domain,
            default => null,
        };

        if ($module !== null) {
            $enabled = $event->modules()->where('module_key', $module)->value('is_enabled');
            abort_unless($enabled === null || $enabled, 404);
        }
    }

    /**
     * @return Collection<int, Event>
     */
    public function availableEvents(User $user, string $domain): Collection
    {
        if (EventAuthorization::getScopedEventIds($user) === null) {
            return Event::query()->orderBy('name')->get(['id', 'name']);
        }

        return Event::query()
            ->whereIn('id', $this->assignmentQuery($user, $domain)->pluck('event_id'))
            ->orderBy('name')
            ->get(['id', 'name']);
    }

    private function assignmentQuery(User $user, string $domain): Builder
    {
        $roles = match ($domain) {
            'logistics' => ['super-admin', 'event-organizer', 'logistics-officer'],
            'competition', 'communications', 'reports' => ['super-admin', 'event-organizer'],
            default => [],
        };

        return StaffAssignment::query()
            ->where('user_id', $user->getKey())
            ->where(function ($query) use ($roles, $domain): void {
                $query->whereHas('role', fn ($roleQuery) => $roleQuery->whereIn('slug', $roles))
                    ->orWhereHas('role.permissions', fn ($permissionQuery) => $permissionQuery->where('slug', $this->permissionFor($domain)));
            });
    }

    private function permissionFor(string $domain): string
    {
        return match ($domain) {
            'competition' => 'competition.manage',
            'logistics' => 'logistics.manage',
            'communications' => 'communications.manage',
            'reports' => 'reports.export',
            default => abort(403),
        };
    }
}
