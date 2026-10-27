<?php

declare(strict_types=1);

namespace App\Actions\Core;

use App\Enums\EventStatus;
use App\Models\Client;
use App\Models\Competition;
use App\Models\Event;
use App\Models\EventModule;
use DomainException;
use Illuminate\Support\Str;

class UpdateEventAction
{
    /**
     * @param array{
     *     name: string,
     *     slug?: string,
     *     description?: string|null,
     *     location?: string|null,
     *     start_date?: string|null,
     *     end_date?: string|null,
     *     status?: string|null,
     *     client_name?: string|null,
     *     modules?: array<string, bool>
     * } $data
     */
    public function execute(Event $event, array $data): Event
    {
        if (! empty($data['client_name'])) {
            $clientSlug = Str::slug($data['client_name']);
            $client = Client::firstOrCreate(
                ['slug' => $clientSlug],
                ['name' => $data['client_name'], 'status' => 'active']
            );
            $event->client_id = $client->id;
        }

        if (! empty($data['name'])) {
            $event->name = $data['name'];
        }

        if (! empty($data['slug'])) {
            $event->slug = Str::slug($data['slug']);
        }

        if (array_key_exists('description', $data)) {
            $event->description = $data['description'];
        }

        if (array_key_exists('location', $data)) {
            $event->location = $data['location'];
        }

        if (! empty($data['start_date'])) {
            $event->start_date = $data['start_date'];
        }

        if (! empty($data['end_date'])) {
            $event->end_date = $data['end_date'];
        }

        if (! empty($data['status'])) {
            $event->status = EventStatus::from($data['status']);
        }

        if (! empty($data['timezone'])) {
            $event->timezone = $data['timezone'];
        }

        if (isset($data['branding']) && is_array($data['branding'])) {
            $event->branding = $data['branding'];
        }

        $event->save();

        if (isset($data['modules']) && is_array($data['modules'])) {
            $moduleMapping = [
                'registration' => 'registration',
                'onlineAccess' => 'checkin',
                'checkin' => 'checkin',
                'tournaments' => 'tournaments',
                'logistics' => 'logistics',
                'communications' => 'communications',
            ];

            foreach ($moduleMapping as $frontendKey => $dbKey) {
                if (isset($data['modules'][$frontendKey])) {
                    $enabled = (bool) $data['modules'][$frontendKey];
                    if (! $enabled && ! $this->canDisableModule($event, $dbKey)) {
                        throw new DomainException("Modul [{$dbKey}] tidak dapat dinonaktifkan karena sedang memiliki operasi atau data aktif.");
                    }

                    EventModule::updateOrCreate(
                        ['event_id' => $event->id, 'module_key' => $dbKey],
                        ['is_enabled' => $enabled]
                    );
                }
            }
        }

        return $event;
    }

    private function canDisableModule(Event $event, string $moduleKey): bool
    {
        return match ($moduleKey) {
            'checkin' => ! $event->checkins()->exists(),
            'tournaments' => ! Competition::where('event_id', $event->id)->where('status', '!=', 'draft')->exists(),
            default => true,
        };
    }
}
