<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\CompetitionEntryType;
use App\Enums\RosterMemberRole;
use App\Models\Competition;
use App\Models\Team;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ValidateCompetitionEntryRosterAction
{
    /**
     * @param  list<array{event_participant_id: int, role: string, game_identity?: array<string, mixed>|null}>  $members
     * @return list<array{event_participant_id: int, role: string, game_identity: array<string, mixed>|null}>
     */
    public function execute(Competition $competition, array $members, ?int $teamId, ?int $excludedEntryId = null): array
    {
        $normalizedMembers = $this->normalizeMembers($members);

        $this->validateTeam($competition, $teamId);
        $this->validateRosterBounds($competition, $normalizedMembers);
        $this->validateParticipantScope($competition, $normalizedMembers);
        $this->validateNoExistingMembership($competition, $normalizedMembers, $excludedEntryId);

        return $normalizedMembers;
    }

    /**
     * @param  list<array{event_participant_id: int, role: string, game_identity?: array<string, mixed>|null}>  $members
     * @return list<array{event_participant_id: int, role: string, game_identity: array<string, mixed>|null}>
     */
    private function normalizeMembers(array $members): array
    {
        $normalized = [];

        foreach ($members as $index => $member) {
            $role = RosterMemberRole::tryFrom($member['role']);

            if ($role === null) {
                throw ValidationException::withMessages([
                    "members.$index.role" => 'The roster role is invalid.',
                ]);
            }

            $normalized[] = [
                'event_participant_id' => $member['event_participant_id'],
                'role' => $role->value,
                'game_identity' => $member['game_identity'] ?? null,
            ];
        }

        $participantIds = array_column($normalized, 'event_participant_id');

        if (count($participantIds) !== count(array_unique($participantIds))) {
            throw ValidationException::withMessages([
                'members' => 'A participant may appear only once in an entry roster.',
            ]);
        }

        return $normalized;
    }

    private function validateTeam(Competition $competition, ?int $teamId): void
    {
        if ($competition->entry_type === CompetitionEntryType::Team && $teamId === null) {
            throw ValidationException::withMessages(['team_id' => 'A team entry requires a team.']);
        }

        if ($competition->entry_type !== CompetitionEntryType::Team && $teamId !== null) {
            throw ValidationException::withMessages(['team_id' => 'Only team entries may reference a team.']);
        }

        if ($teamId === null) {
            return;
        }

        $teamBelongsToEvent = Team::query()
            ->whereKey($teamId)
            ->where('event_id', $competition->event_id)
            ->exists();

        if (! $teamBelongsToEvent) {
            throw ValidationException::withMessages(['team_id' => 'The team does not belong to this event.']);
        }
    }

    /** @param list<array{event_participant_id: int, role: string, game_identity: array<string, mixed>|null}> $members */
    private function validateRosterBounds(Competition $competition, array $members): void
    {
        $roster = $competition->configuration_snapshot['roster'] ?? null;

        if (! is_array($roster)) {
            throw ValidationException::withMessages([
                'competition' => 'The competition roster configuration is invalid.',
            ]);
        }

        $minimum = (int) ($roster['minimum'] ?? 1);
        $maximum = (int) ($roster['maximum'] ?? $minimum);
        $memberCount = count($members);

        if ($memberCount < $minimum || $memberCount > $maximum) {
            throw ValidationException::withMessages([
                'members' => "The roster must contain between $minimum and $maximum members.",
            ]);
        }

        if ($competition->entry_type === CompetitionEntryType::Individual && $memberCount !== 1) {
            throw ValidationException::withMessages(['members' => 'An individual entry must contain one member.']);
        }

        if ($competition->entry_type === CompetitionEntryType::Pair && $memberCount !== 2) {
            throw ValidationException::withMessages(['members' => 'A pair entry must contain two members.']);
        }

        $captainCount = count(array_filter(
            $members,
            fn (array $member): bool => $member['role'] === RosterMemberRole::Captain->value,
        ));

        if ($captainCount > 1 || (($competition->roster_edit_enabled || $competition->captain_submission_enabled) && $captainCount !== 1)) {
            throw ValidationException::withMessages([
                'members' => 'A roster may have one captain and must have one when captain features are enabled.',
            ]);
        }

        $substituteCount = count(array_filter(
            $members,
            fn (array $member): bool => $member['role'] === RosterMemberRole::Substitute->value,
        ));

        if ($substituteCount > (int) ($roster['maximum_substitutes'] ?? 0)) {
            throw ValidationException::withMessages(['members' => 'The roster has too many substitutes.']);
        }
    }

    /** @param list<array{event_participant_id: int, role: string, game_identity: array<string, mixed>|null}> $members */
    private function validateParticipantScope(Competition $competition, array $members): void
    {
        $participantIds = array_column($members, 'event_participant_id');
        $validCount = DB::table('event_participants')
            ->where('event_id', $competition->event_id)
            ->whereIn('id', $participantIds)
            ->count();

        if ($validCount !== count($participantIds)) {
            throw ValidationException::withMessages([
                'members' => 'Every roster member must belong to the competition event.',
            ]);
        }
    }

    /** @param list<array{event_participant_id: int, role: string, game_identity: array<string, mixed>|null}> $members */
    private function validateNoExistingMembership(Competition $competition, array $members, ?int $excludedEntryId): void
    {
        $participantIds = array_column($members, 'event_participant_id');
        $alreadyRegistered = DB::table('entry_members')
            ->join('competition_entries', 'competition_entries.id', '=', 'entry_members.entry_id')
            ->where('competition_entries.competition_id', $competition->getKey())
            ->when(
                $excludedEntryId !== null,
                fn ($query) => $query->where('competition_entries.id', '!=', $excludedEntryId),
            )
            ->whereIn('entry_members.event_participant_id', $participantIds)
            ->exists();

        if ($alreadyRegistered) {
            throw ValidationException::withMessages([
                'members' => 'A participant may not join multiple entries in one competition.',
            ]);
        }
    }
}
