<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\MatchStatus;
use App\Models\CompetitionMatch;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ScheduleCompetitionMatchAction
{
    public function execute(
        CompetitionMatch $match,
        CarbonImmutable $startsAt,
        CarbonImmutable $endsAt,
        ?int $venueId,
        int $minimumRestMinutes = 0,
    ): CompetitionMatch {
        if ($endsAt->lessThanOrEqualTo($startsAt) || $minimumRestMinutes < 0) {
            throw ValidationException::withMessages([
                'schedule' => 'The end time must follow the start time and rest must not be negative.',
            ]);
        }

        return DB::transaction(function () use (
            $match,
            $startsAt,
            $endsAt,
            $venueId,
            $minimumRestMinutes,
        ): CompetitionMatch {
            $eventId = DB::table('competition_stages')
                ->join('competitions', 'competitions.id', '=', 'competition_stages.competition_id')
                ->where('competition_stages.id', $match->stage_id)
                ->value('competitions.event_id');

            if (! is_int($eventId)) {
                throw ValidationException::withMessages(['match' => 'The match event could not be resolved.']);
            }

            DB::table('events')->where('id', $eventId)->lockForUpdate()->first();
            $lockedMatch = CompetitionMatch::query()
                ->whereKey($match->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if (! in_array($lockedMatch->status, [MatchStatus::Scheduled, MatchStatus::Ready], true)) {
                throw ValidationException::withMessages(['match' => 'Only an unstarted match may be scheduled.']);
            }

            if ($lockedMatch->slots()->where('is_bye', true)->exists()) {
                throw ValidationException::withMessages(['match' => 'A bye does not need a schedule.']);
            }

            $this->validateVenue($eventId, $venueId, $lockedMatch, $startsAt, $endsAt);
            $entryIds = $this->resolvedEntryIds($lockedMatch);
            $this->validateParticipantSchedule(
                $eventId,
                $lockedMatch,
                $entryIds,
                $startsAt,
                $endsAt,
                $minimumRestMinutes,
            );

            $lockedMatch->update([
                'venue_id' => $venueId,
                'starts_at' => $startsAt->utc(),
                'ends_at' => $endsAt->utc(),
                'status' => MatchStatus::Ready,
                'version' => $lockedMatch->version + 1,
            ]);

            return $lockedMatch->refresh();
        });
    }

    private function validateVenue(
        int $eventId,
        ?int $venueId,
        CompetitionMatch $match,
        CarbonImmutable $startsAt,
        CarbonImmutable $endsAt,
    ): void {
        if ($venueId === null) {
            return;
        }

        $venueBelongsToEvent = DB::table('venues')
            ->where('id', $venueId)
            ->where('event_id', $eventId)
            ->exists();

        if (! $venueBelongsToEvent) {
            throw ValidationException::withMessages(['venue_id' => 'The venue does not belong to this event.']);
        }

        $venueConflict = DB::table('matches')
            ->where('venue_id', $venueId)
            ->where('id', '!=', $match->getKey())
            ->where('status', '!=', MatchStatus::Cancelled->value)
            ->where('starts_at', '<', $endsAt->utc())
            ->where('ends_at', '>', $startsAt->utc())
            ->exists();

        if ($venueConflict) {
            throw ValidationException::withMessages(['schedule' => 'The venue is already occupied in this interval.']);
        }
    }

    /** @return list<int> */
    private function resolvedEntryIds(CompetitionMatch $match): array
    {
        $hasUnresolvedSlot = $match->slots()
            ->whereNull('entry_id')
            ->where('is_bye', false)
            ->exists();

        if ($hasUnresolvedSlot) {
            throw ValidationException::withMessages([
                'schedule' => 'The match has unresolved roster slots.',
            ]);
        }

        return array_values($match->slots()->whereNotNull('entry_id')->pluck('entry_id')->all());
    }

    /** @param list<int> $entryIds */
    private function validateParticipantSchedule(
        int $eventId,
        CompetitionMatch $match,
        array $entryIds,
        CarbonImmutable $startsAt,
        CarbonImmutable $endsAt,
        int $minimumRestMinutes,
    ): void {
        $participantIds = DB::table('entry_members')
            ->whereIn('entry_id', $entryIds)
            ->pluck('event_participant_id')
            ->all();

        if ($participantIds === []) {
            return;
        }

        $participantConflict = DB::table('matches')
            ->join('competition_stages', 'competition_stages.id', '=', 'matches.stage_id')
            ->join('competitions', 'competitions.id', '=', 'competition_stages.competition_id')
            ->join('match_slots', 'match_slots.match_id', '=', 'matches.id')
            ->join('entry_members', 'entry_members.entry_id', '=', 'match_slots.entry_id')
            ->where('competitions.event_id', $eventId)
            ->where('matches.id', '!=', $match->getKey())
            ->where('matches.status', '!=', MatchStatus::Cancelled->value)
            ->whereIn('entry_members.event_participant_id', $participantIds)
            ->where('matches.starts_at', '<', $endsAt->addMinutes($minimumRestMinutes)->utc())
            ->where('matches.ends_at', '>', $startsAt->subMinutes($minimumRestMinutes)->utc())
            ->exists();

        if ($participantConflict) {
            throw ValidationException::withMessages([
                'schedule' => 'A participant has an overlapping match or insufficient rest time.',
            ]);
        }
    }
}
