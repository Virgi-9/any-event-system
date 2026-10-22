<?php

declare(strict_types=1);

namespace App\Actions\Core;

use App\Enums\EventStatus;
use App\Models\CheckinPoint;
use App\Models\Event;
use App\Models\EventModule;
use App\Models\ParticipantCategory;
use Illuminate\Support\Str;

class DuplicateEventTemplateAction
{
    /**
     * Duplicates event configuration, categories, and checkin points WITHOUT copying participants.
     */
    public function execute(Event $sourceEvent, string $newName, string $newSlug, ?int $userId = null): Event
    {
        $newEvent = Event::create([
            'client_id' => $sourceEvent->client_id,
            'name' => $newName,
            'slug' => Str::slug($newSlug),
            'description' => $sourceEvent->description,
            'location' => $sourceEvent->location,
            'start_date' => now()->addDays(14),
            'end_date' => now()->addDays(17),
            'status' => EventStatus::Draft,
            'is_template' => false,
            'created_by' => $userId ?? $sourceEvent->created_by,
        ]);

        foreach ($sourceEvent->modules as $mod) {
            EventModule::create([
                'event_id' => $newEvent->id,
                'module_key' => $mod->module_key,
                'is_enabled' => $mod->is_enabled,
                'settings' => $mod->settings,
            ]);
        }

        foreach ($sourceEvent->categories as $cat) {
            ParticipantCategory::create([
                'event_id' => $newEvent->id,
                'name' => $cat->name,
                'code' => $cat->code,
                'color' => $cat->color,
            ]);
        }

        foreach ($sourceEvent->checkinPoints as $cp) {
            CheckinPoint::create([
                'event_id' => $newEvent->id,
                'name' => $cp->name,
                'location' => $cp->location,
                'device_identifier' => $cp->device_identifier,
                'is_active' => $cp->is_active,
            ]);
        }

        return $newEvent;
    }
}
