<?php

declare(strict_types=1);

namespace App\Actions\Core;

use App\Enums\EventStatus;
use App\Models\Client;
use App\Models\Event;
use App\Models\EventModule;
use Illuminate\Support\Str;

class CreateEventAction
{
    /**
     * @param array{
     *     name: string,
     *     slug?: string,
     *     description?: string|null,
     *     location?: string|null,
     *     start_date: string,
     *     end_date: string,
     *     client_id?: int|null,
     *     created_by?: int|null,
     *     modules?: array<string, bool>
     * } $data
     */
    public function execute(array $data): Event
    {
        if (! empty($data['client_name'])) {
            $clientSlug = Str::slug($data['client_name']);
            $client = Client::firstOrCreate(
                ['slug' => $clientSlug],
                ['name' => $data['client_name'], 'status' => 'active']
            );
            $clientId = $client->id;
        } elseif (! empty($data['client_id'])) {
            $clientId = (int) $data['client_id'];
        } else {
            $client = Client::firstOrCreate(
                ['slug' => 'alamtri'],
                ['name' => 'Alamtri Group', 'status' => 'active']
            );
            $clientId = $client->id;
        }

        $slug = ! empty($data['slug']) ? Str::slug($data['slug']) : Str::slug($data['name']);

        $event = Event::create([
            'client_id' => $clientId,
            'name' => $data['name'],
            'slug' => $slug,
            'description' => $data['description'] ?? null,
            'location' => $data['location'] ?? null,
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'status' => EventStatus::Draft,
            'is_template' => false,
            'created_by' => $data['created_by'] ?? null,
        ]);

        $defaultModules = ['registration', 'checkin', 'tournaments', 'logistics', 'communications'];
        $enabledModules = $data['modules'] ?? [];

        foreach ($defaultModules as $mod) {
            EventModule::create([
                'event_id' => $event->id,
                'module_key' => $mod,
                'is_enabled' => $enabledModules[$mod] ?? true,
                'settings' => [],
            ]);
        }

        return $event;
    }
}
