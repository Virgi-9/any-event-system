<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Event;
use App\Models\Role;
use App\Models\StaffAssignment;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AascAccountsSeeder extends Seeder
{
    public function run(): void
    {
        $defaultPassword = Hash::make('password123');

        $usersData = [
            [
                'name' => 'Jonni Administrator',
                'email' => 'admin@adaro-alamtri.id',
                'role' => 'super-admin',
            ],
            [
                'name' => 'Admin Ganteng',
                'email' => 'adminganteng@gmail.com',
                'role' => 'super-admin',
            ],
            [
                'name' => 'Budi Santoso (Event Manager)',
                'email' => 'manager@alamtri.local',
                'role' => 'event-organizer',
            ],
            [
                'name' => 'Rian Operation Staff',
                'email' => 'staff@alamtri.local',
                'role' => 'checkin-operator',
            ],
            [
                'name' => 'Siti Logistics Officer',
                'email' => 'logistics@alamtri.local',
                'role' => 'logistics-officer',
            ],
            [
                'name' => 'Dave Tandra (Wasit Utama)',
                'email' => 'wasit@alamtri.local',
                'role' => 'competition-official',
            ],
            [
                'name' => 'Kapten Tim Basket Blue',
                'email' => 'kapten.basket@alamtri.local',
                'role' => 'registration-staff',
            ],
            [
                'name' => 'Fahmi Zul Fikri (Kapten Ganda Putra)',
                'email' => 'kapten.badminton@alamtri.local',
                'role' => 'registration-staff',
            ],
            [
                'name' => 'Inez Christhien (Kapten Ganda Putri)',
                'email' => 'kapten.putri@alamtri.local',
                'role' => 'registration-staff',
            ],
            [
                'name' => 'Andi Regular User',
                'email' => 'user@alamtri.local',
                'role' => null,
            ],
        ];

        $event = Event::where('slug', 'aasc-alamtri')->first();

        foreach ($usersData as $data) {
            $user = User::updateOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => $defaultPassword,
                    'email_verified_at' => now(),
                ]
            );

            if ($data['role']) {
                $role = Role::where('slug', $data['role'])->first();
                if ($role && $event) {
                    StaffAssignment::updateOrCreate(
                        [
                            'user_id' => $user->id,
                            'event_id' => $event->id,
                            'role_id' => $role->id,
                        ],
                        [
                            'scope_key' => "event:{$event->id}",
                            'active' => true,
                        ]
                    );
                }
            }
        }
    }
}
