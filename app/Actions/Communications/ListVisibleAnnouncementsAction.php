<?php

declare(strict_types=1);

namespace App\Actions\Communications;

use App\Models\Announcement;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ListVisibleAnnouncementsAction
{
    /** @return Collection<int, Announcement> */
    public function execute(int $eventId, int $eventParticipantId): Collection
    {
        if (DB::table('events')->where('id', $eventId)->whereIn('status', ['cancelled', 'archived'])->exists()) {
            return collect();
        }

        $participant = DB::table('event_participants')
            ->where('event_id', $eventId)
            ->where('id', $eventParticipantId)
            ->whereNull('cancelled_at')
            ->first(['id', 'category_id']);

        if ($participant === null) {
            throw ValidationException::withMessages(['participant' => 'The participant is not active in this event.']);
        }

        $activityIds = DB::table('activity_enrollments')
            ->where('event_participant_id', $eventParticipantId)
            ->whereIn('status', ['assigned', 'confirmed'])
            ->pluck('activity_id')
            ->all();
        $competitionIds = DB::table('entry_members')
            ->join('competition_entries', 'competition_entries.id', '=', 'entry_members.entry_id')
            ->where('entry_members.event_participant_id', $eventParticipantId)
            ->where('competition_entries.status', 'approved')
            ->pluck('competition_entries.competition_id')
            ->all();

        return Announcement::query()
            ->where('event_id', $eventId)
            ->where('published_at', '<=', now('UTC'))
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->get()
            ->filter(function (Announcement $announcement) use ($participant, $activityIds, $competitionIds): bool {
                $audience = $announcement->audience;

                return match ($audience['type']) {
                    'all' => true,
                    'categories' => in_array((int) $participant->category_id, $audience['ids'], true),
                    'activities' => array_intersect($audience['ids'], $activityIds) !== [],
                    'competitions' => array_intersect($audience['ids'], $competitionIds) !== [],
                    default => false,
                };
            })
            ->values();
    }
}
