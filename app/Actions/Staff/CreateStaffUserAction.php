<?php

declare(strict_types=1);

namespace App\Actions\Staff;

use App\Models\Role;
use App\Models\StaffAssignment;
use App\Models\User;
use DomainException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class CreateStaffUserAction
{
    /**
     * Create an internal staff user and optionally assign a system or event role.
     *
     * @param array{
     *     name: string,
     *     email: string,
     *     password: string,
     *     role_id?: int|string|null,
     *     event_id?: int|string|null
     * } $data
     */
    public function execute(array $data, ?User $creator = null): User
    {
        return DB::transaction(function () use ($data, $creator): User {
            if (User::where('email', $data['email'])->exists()) {
                throw new DomainException('User dengan email ini sudah terdaftar.');
            }

            $user = User::create([
                'name' => trim($data['name']),
                'email' => strtolower(trim($data['email'])),
                'password' => Hash::make($data['password']),
                'email_verified_at' => now(),
            ]);

            if (! empty($data['role_id'])) {
                $role = Role::findOrFail($data['role_id']);
                $eventId = ! empty($data['event_id']) ? (int) $data['event_id'] : null;

                StaffAssignment::create([
                    'user_id' => $user->id,
                    'role_id' => $role->id,
                    'event_id' => $eventId,
                    'scope_key' => $eventId ? "event:{$eventId}" : 'system',
                    'active' => true,
                    'assigned_by' => $creator?->id,
                ]);
            }

            return $user;
        });
    }
}
