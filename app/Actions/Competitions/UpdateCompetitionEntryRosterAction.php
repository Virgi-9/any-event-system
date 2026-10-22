<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\RosterMemberRole;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UpdateCompetitionEntryRosterAction
{
    public function __construct(
        private readonly ValidateCompetitionEntryRosterAction $validateRoster,
    ) {}

    /**
     * @param  list<array{event_participant_id: int, role: string, game_identity?: array<string, mixed>|null}>  $members
     */
    public function execute(
        CompetitionEntry $entry,
        array $members,
        ?int $actorUserId,
        ?int $actorParticipantId,
        ?string $reason = null,
        ?string $requestKey = null,
    ): CompetitionEntry {
        $this->validateActor($actorUserId, $actorParticipantId);

        return DB::transaction(function () use (
            $entry,
            $members,
            $actorUserId,
            $actorParticipantId,
            $reason,
            $requestKey,
        ): CompetitionEntry {
            $competition = Competition::query()
                ->whereKey($entry->competition_id)
                ->lockForUpdate()
                ->firstOrFail();
            $lockedEntry = CompetitionEntry::query()
                ->whereKey($entry->getKey())
                ->where('competition_id', $competition->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            $pastDeadline = $competition->roster_deadline !== null
                && now()->isAfter($competition->roster_deadline);

            if ($actorParticipantId !== null) {
                $this->authorizeCaptainEdit(
                    $competition,
                    $lockedEntry,
                    $actorParticipantId,
                    $pastDeadline,
                );
            } elseif (($lockedEntry->locked_at !== null || $pastDeadline) && blank($reason)) {
                throw ValidationException::withMessages([
                    'reason' => 'A reason is required for a staff roster change after deadline or lock.',
                ]);
            }

            $normalizedMembers = $this->validateRoster->execute(
                $competition,
                $members,
                $lockedEntry->team_id,
                $lockedEntry->getKey(),
            );
            $before = $lockedEntry->members()
                ->orderBy('id')
                ->get(['event_participant_id', 'role', 'game_identity'])
                ->toArray();

            $lockedEntry->members()->delete();
            $lockedEntry->members()->createMany($normalizedMembers);
            $updatedEntry = $lockedEntry->load('members');

            DB::table('audit_logs')->insert([
                'event_id' => $competition->event_id,
                'actor_user_id' => $actorUserId,
                'actor_participant_id' => $actorParticipantId,
                'action' => 'competition_entry.roster_updated',
                'subject_type' => 'competition_entry',
                'subject_id' => $lockedEntry->getKey(),
                'before' => json_encode($before, JSON_THROW_ON_ERROR),
                'after' => json_encode($updatedEntry->members->toArray(), JSON_THROW_ON_ERROR),
                'reason' => $reason,
                'request_key' => $requestKey,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return $updatedEntry;
        });
    }

    private function validateActor(?int $actorUserId, ?int $actorParticipantId): void
    {
        if (($actorUserId === null) === ($actorParticipantId === null)) {
            throw ValidationException::withMessages([
                'actor' => 'Exactly one staff or participant actor is required.',
            ]);
        }
    }

    private function authorizeCaptainEdit(
        Competition $competition,
        CompetitionEntry $entry,
        int $actorParticipantId,
        bool $pastDeadline,
    ): void {
        $isCaptain = $entry->members()
            ->where('event_participant_id', $actorParticipantId)
            ->where('role', RosterMemberRole::Captain->value)
            ->exists();

        if (! $isCaptain) {
            throw ValidationException::withMessages([
                'actor' => 'Only the captain of this entry may edit its roster.',
            ]);
        }

        if (! $competition->roster_edit_enabled || $pastDeadline || $entry->locked_at !== null) {
            throw ValidationException::withMessages([
                'members' => 'Captain roster editing is unavailable or closed.',
            ]);
        }
    }
}
