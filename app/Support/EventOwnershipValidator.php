<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionMatch;
use App\Models\CompetitionStage;
use App\Models\Dispute;
use App\Models\Event;
use App\Models\Qualification;
use App\Models\ResultSubmission;
use App\Models\StandingSnapshot;

class EventOwnershipValidator
{
    public static function assertCompetition(Competition $competition, Event $event): void
    {
        abort_unless((int) $competition->event_id === (int) $event->id, 404);
    }

    public static function assertStage(CompetitionStage $stage, Event $event): void
    {
        abort_unless($stage->competition && (int) $stage->competition->event_id === (int) $event->id, 404);
    }

    public static function assertEntry(CompetitionEntry $entry, Event $event): void
    {
        abort_unless($entry->competition && (int) $entry->competition->event_id === (int) $event->id, 404);
    }

    public static function assertMatch(CompetitionMatch $match, Event $event): void
    {
        abort_unless(
            $match->stage && $match->stage->competition && (int) $match->stage->competition->event_id === (int) $event->id,
            404
        );
    }

    public static function assertSubmission(ResultSubmission $submission, CompetitionMatch $match): void
    {
        abort_unless((int) $submission->match_id === (int) $match->id, 404);
    }

    public static function assertDispute(Dispute $dispute, Event $event): void
    {
        abort_unless(
            $dispute->match && $dispute->match->stage && $dispute->match->stage->competition
            && (int) $dispute->match->stage->competition->event_id === (int) $event->id,
            404
        );
    }

    public static function assertQualification(Qualification $qualification, Event $event): void
    {
        abort_unless(
            $qualification->fromStage && $qualification->fromStage->competition
            && (int) $qualification->fromStage->competition->event_id === (int) $event->id,
            404
        );
    }

    public static function assertSnapshot(StandingSnapshot $snapshot, Event $event): void
    {
        abort_unless(
            $snapshot->stage && $snapshot->stage->competition
            && (int) $snapshot->stage->competition->event_id === (int) $event->id,
            404
        );
    }
}
