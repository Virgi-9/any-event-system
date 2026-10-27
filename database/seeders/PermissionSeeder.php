<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Roles
        $rolesData = [
            ['name' => 'Super Administrator', 'slug' => 'super-admin', 'description' => 'Full system access'],
            ['name' => 'Event Organizer', 'slug' => 'event-organizer', 'description' => 'Manage event operations'],
            ['name' => 'Registration Staff', 'slug' => 'registration-staff', 'description' => 'Manage participant intake'],
            ['name' => 'Checkin Operator', 'slug' => 'checkin-operator', 'description' => 'Scan passes at gates'],
            ['name' => 'Logistics Officer', 'slug' => 'logistics-officer', 'description' => 'Manage rooms and shuttles'],
            ['name' => 'Competition Official', 'slug' => 'competition-official', 'description' => 'Manage fixtures, approve results, record disputes'],
        ];

        $roles = [];
        foreach ($rolesData as $r) {
            $roles[$r['slug']] = Role::firstOrCreate(['slug' => $r['slug']], $r);
        }

        // 2. Permissions definition
        $permissions = [
            'events.manage' => 'Manage events, publishing, and settings',
            'events.view' => 'View event dashboards and metadata',
            'participants.manage' => 'Register, edit, and cancel participants',
            'participants.import' => 'Upload and commit participant import batches',
            'participants.view' => 'View participants and pass details',
            'agenda.manage' => 'Manage activities, speakers, and enrollments',
            'checkin.scan' => 'Scan attendee passes at check-in points',
            'checkin.manage' => 'Manage check-in points and attendance corrections',
            'competitions.manage' => 'Manage fixtures, schedules, and disputes',
            'competitions.score' => 'Input scores and confirm results',
            'logistics.manage' => 'Manage rooms, shuttles, and baggage items',
            'reports.view' => 'View and export operational reports',
            'staff.manage' => 'Create users and assign event staff',
        ];

        $permModels = [];
        foreach ($permissions as $slug => $name) {
            $permModels[$slug] = Permission::firstOrCreate(['slug' => $slug], [
                'name' => $name,
            ]);
        }

        // 3. Role Permission Mapping
        $rolePermissions = [
            'event-organizer' => [
                'events.manage', 'events.view', 'participants.manage', 'participants.import',
                'participants.view', 'agenda.manage', 'checkin.manage', 'checkin.scan',
                'reports.view', 'logistics.manage', 'staff.manage',
            ],
            'registration-staff' => [
                'events.view', 'participants.manage', 'participants.import', 'participants.view',
            ],
            'checkin-operator' => [
                'events.view', 'checkin.scan', 'participants.view',
            ],
            'logistics-officer' => [
                'events.view', 'logistics.manage', 'participants.view',
            ],
            'competition-official' => [
                'events.view', 'competitions.manage', 'competitions.score',
            ],
        ];

        foreach ($rolePermissions as $roleSlug => $permSlugs) {
            if (isset($roles[$roleSlug])) {
                $ids = array_map(fn ($slug) => $permModels[$slug]->id, $permSlugs);
                $roles[$roleSlug]->permissions()->syncWithoutDetaching($ids);
            }
        }
    }
}
