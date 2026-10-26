<?php

declare(strict_types=1);

namespace App\Authorization;

use App\Models\Event;
use App\Models\StaffAssignment;
use App\Models\User;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class EventAuthorization
{
    /**
     * Determine if the user has a specific permission for the given event or system-wide.
     */
    public static function can(User $user, ?Event $event, string $permission): bool
    {
        // Check if user is super-admin with system scope
        $isSuperAdmin = StaffAssignment::where('user_id', $user->id)
            ->whereHas('role', function ($q) {
                $q->where('slug', 'super-admin');
            })
            ->exists();

        if ($isSuperAdmin) {
            return true;
        }

        if (! $event) {
            return false;
        }

        // Check if user has staff assignment for this event with the requested permission
        return StaffAssignment::where('user_id', $user->id)
            ->where('event_id', $event->id)
            ->whereHas('role.permissions', function ($query) use ($permission) {
                $query->where('slug', $permission);
            })
            ->exists();
    }

    /**
     * Determine if user has permission and specific resource scope (e.g. checkin_points).
     */
    public static function canAccessResource(User $user, Event $event, string $permission, string $resourceType, int $resourceId): bool
    {
        if (! self::can($user, $event, $permission)) {
            return false;
        }

        $isSuperAdmin = StaffAssignment::where('user_id', $user->id)
            ->whereHas('role', fn ($q) => $q->where('slug', 'super-admin'))
            ->exists();

        if ($isSuperAdmin) {
            return true;
        }

        $assignment = StaffAssignment::where('user_id', $user->id)
            ->where('event_id', $event->id)
            ->first();

        if (! $assignment || empty($assignment->resource_scope)) {
            return true;
        }

        $permitted = $assignment->resource_scope[$resourceType] ?? null;
        if ($permitted === null) {
            return true;
        }

        return in_array($resourceId, (array) $permitted, true);
    }

    /**
     * Throws an AccessDeniedHttpException if the user lacks the permission.
     */
    public static function authorize(User $user, ?Event $event, string $permission): void
    {
        if (! self::can($user, $event, $permission)) {
            throw new AccessDeniedHttpException("You do not have permission [{$permission}] for this event operation.");
        }
    }

    /**
     * Returns an array of accessible event IDs for the user, or null if user has full access.
     *
     * @return array<int>|null
     */
    public static function getScopedEventIds(User $user): ?array
    {
        $hasGlobalAccess = StaffAssignment::where('user_id', $user->id)
            ->whereHas('role', function ($q) {
                $q->where('slug', 'super-admin');
            })
            ->exists();

        if ($hasGlobalAccess) {
            return null;
        }

        return StaffAssignment::where('user_id', $user->id)
            ->whereNotNull('event_id')
            ->pluck('event_id')
            ->unique()
            ->all();
    }
}
