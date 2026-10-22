<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\CompetitionEntryStatus;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use Illuminate\Support\Facades\DB;

class CreateCompetitionEntryAction
{
    public function __construct(
        private readonly ValidateCompetitionEntryRosterAction $validateRoster,
    ) {}

    /**
     * @param  list<array{event_participant_id: int, role: string, game_identity?: array<string, mixed>|null}>  $members
     */
    public function execute(
        Competition $competition,
        string $reference,
        string $displayName,
        CompetitionEntryStatus $status,
        array $members,
        ?int $teamId = null,
        ?int $seed = null,
    ): CompetitionEntry {
        return DB::transaction(function () use (
            $competition,
            $reference,
            $displayName,
            $status,
            $members,
            $teamId,
            $seed,
        ): CompetitionEntry {
            $lockedCompetition = Competition::query()
                ->whereKey($competition->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            $normalizedMembers = $this->validateRoster->execute(
                $lockedCompetition,
                $members,
                $teamId,
            );

            $entry = CompetitionEntry::query()->create([
                'competition_id' => $lockedCompetition->getKey(),
                'team_id' => $teamId,
                'reference' => $reference,
                'display_name' => $displayName,
                'seed' => $seed,
                'status' => $status,
            ]);

            $entry->members()->createMany($normalizedMembers);

            return $entry->load('members');
        });
    }
}
