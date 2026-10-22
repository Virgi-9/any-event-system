<?php

declare(strict_types=1);

namespace App\Actions\Communications;

use App\Models\Announcement;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PublishAnnouncementAction
{
    /** @param list<int> $audienceIds */
    public function execute(
        int $eventId,
        int $staffUserId,
        string $title,
        string $body,
        string $audienceType,
        array $audienceIds = [],
    ): Announcement {
        if (trim($title) === '' || trim($body) === '') {
            throw ValidationException::withMessages(['announcement' => 'Title and body are required.']);
        }

        $tables = [
            'categories' => 'participant_categories',
            'activities' => 'activities',
            'competitions' => 'competitions',
        ];

        if ($audienceType !== 'all' && ! array_key_exists($audienceType, $tables)) {
            throw ValidationException::withMessages(['audience' => 'Unsupported announcement audience.']);
        }

        $ids = array_values(array_unique(array_map('intval', $audienceIds)));

        if (($audienceType === 'all' && $ids !== []) || ($audienceType !== 'all' && ($ids === [] || min($ids) < 1))) {
            throw ValidationException::withMessages(['audience' => 'Select valid audience IDs for this event.']);
        }

        return DB::transaction(function () use ($eventId, $staffUserId, $title, $body, $audienceType, $ids, $tables): Announcement {
            if (DB::table('events')->where('id', $eventId)->whereIn('status', ['cancelled', 'archived'])->exists()) {
                throw ValidationException::withMessages(['event' => 'Announcements cannot be published for this event.']);
            }

            if (! DB::table('staff_assignments')
                ->where('event_id', $eventId)
                ->where('user_id', $staffUserId)
                ->where('active', true)
                ->exists()) {
                throw ValidationException::withMessages(['actor' => 'The user is not assigned to this event.']);
            }

            if ($audienceType !== 'all' && DB::table($tables[$audienceType])
                ->where('event_id', $eventId)
                ->whereIn('id', $ids)
                ->count() !== count($ids)) {
                throw ValidationException::withMessages(['audience' => 'Some audience IDs do not belong to this event.']);
            }

            return Announcement::query()->create([
                'event_id' => $eventId,
                'title' => trim($title),
                'body' => trim($body),
                'audience' => ['type' => $audienceType, 'ids' => $ids],
                'published_at' => now('UTC'),
                'created_by' => $staffUserId,
            ]);
        });
    }
}
