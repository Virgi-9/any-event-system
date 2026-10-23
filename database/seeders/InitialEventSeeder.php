<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\EventStatus;
use App\Models\CheckinPoint;
use App\Models\Client;
use App\Models\Event;
use App\Models\EventModule;
use App\Models\ParticipantCategory;
use App\Models\Role;
use App\Models\StaffAssignment;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class InitialEventSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => 'admin@adaro-alamtri.id'],
            [
                'name' => 'Jonni Administrator',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );

        $superAdmin = User::updateOrCreate(
            ['email' => 'adminganteng@gmail.com'],
            [
                'name' => 'Admin Ganteng',
                'password' => Hash::make('sirheriganteng'),
                'email_verified_at' => now(),
            ]
        );

        $roles = [
            ['name' => 'Super Administrator', 'slug' => 'super-admin', 'description' => 'Full system access'],
            ['name' => 'Event Organizer', 'slug' => 'event-organizer', 'description' => 'Manage event operations'],
            ['name' => 'Registration Staff', 'slug' => 'registration-staff', 'description' => 'Manage participant intake'],
            ['name' => 'Checkin Operator', 'slug' => 'checkin-operator', 'description' => 'Scan passes at gates'],
            ['name' => 'Logistics Officer', 'slug' => 'logistics-officer', 'description' => 'Manage rooms and shuttles'],
        ];

        foreach ($roles as $r) {
            Role::firstOrCreate(['slug' => $r['slug']], $r);
        }

        $client = Client::firstOrCreate(
            ['slug' => 'adaro-alamtri'],
            [
                'name' => 'PT Adaro-Alamtri',
                'contact_email' => 'contact@adaro-alamtri.id',
                'contact_phone' => '+6281234567890',
                'status' => 'active',
            ]
        );

        $event = Event::firstOrCreate(
            ['slug' => 'nusantara-championship-2026'],
            [
                'client_id' => $client->id,
                'name' => 'Nusantara Championship 2026',
                'description' => 'Annual national level competitive esports and tech exhibition.',
                'location' => 'Jakarta Convention Center (JCC) Senayan',
                'start_date' => now()->addDays(7)->setTime(9, 0),
                'end_date' => now()->addDays(10)->setTime(21, 0),
                'status' => EventStatus::Ready,
                'is_template' => false,
                'created_by' => $admin->id,
            ]
        );

        $modules = ['participants', 'checkin', 'tournaments', 'logistics', 'communications'];
        foreach ($modules as $m) {
            EventModule::firstOrCreate(
                ['event_id' => $event->id, 'module_key' => $m],
                ['is_enabled' => true, 'settings' => []]
            );
        }

        $categories = [
            ['name' => 'VIP / Special Guest', 'code' => 'VIP', 'color' => '#8b5cf6'],
            ['name' => 'Player / Competitor', 'code' => 'PLAYER', 'color' => '#3b82f6'],
            ['name' => 'Official Media', 'code' => 'MEDIA', 'color' => '#10b981'],
            ['name' => 'General Attendee', 'code' => 'GENERAL', 'color' => '#6b7280'],
        ];

        foreach ($categories as $cat) {
            ParticipantCategory::firstOrCreate(
                ['event_id' => $event->id, 'code' => $cat['code']],
                ['name' => $cat['name'], 'color' => $cat['color']]
            );
        }

        CheckinPoint::firstOrCreate(
            ['event_id' => $event->id, 'name' => 'Main Gate Entrance'],
            [
                'location' => 'Lobby A JCC',
                'device_identifier' => 'SCAN-GATE-01',
                'is_active' => true,
            ]
        );

        $superAdminRole = Role::where('slug', 'super-admin')->first();
        if ($superAdminRole && $event) {
            StaffAssignment::firstOrCreate([
                'user_id' => $superAdmin->id,
                'event_id' => $event->id,
                'role_id' => $superAdminRole->id,
            ]);
            StaffAssignment::firstOrCreate([
                'user_id' => $admin->id,
                'event_id' => $event->id,
                'role_id' => $superAdminRole->id,
            ]);
        }
    }
}
