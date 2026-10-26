<?php

declare(strict_types=1);

namespace App\Actions\Staff;

use App\Models\Event;
use App\Models\Role;
use App\Models\StaffAssignment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class AssignStaffToEventAction
{
    /**
     * Assign or update a staff assignment for an event or system scope.
     *
     * @param array{
     *     user_id: int,
     *     role_id: int,
     *     event_id?: int|null,
     *     resource_scope?: array<string, mixed>|null
     * } $data
     */
    public function execute(array $data, ?User $assigner = null): StaffAssignment
    {
        return DB::transaction(function () use ($data, $assigner): StaffAssignment {
            $user = User::findOrFail($data['user_id']);
            $role = Role::findOrFail($data['role_id']);
            $eventId = ! empty($data['event_id']) ? (int) $data['event_id'] : null;

            if ($eventId) {
                Event::findOrFail($eventId);
            }

            $scopeKey = $eventId ? "event:{$eventId}" : 'system';

            return StaffAssignment::updateOrCreate(
                [
                    'user_id' => $user->id,
                    'role_id' => $role->id,
                    'scope_key' => $scopeKey,
                ],
                [
                    'event_id' => $eventId,
                    'resource_scope' => $data['resource_scope'] ?? null,
                    'active' => true,
                    'assigned_by' => $assigner?->id,
                ]
            );
        });
    }
}
