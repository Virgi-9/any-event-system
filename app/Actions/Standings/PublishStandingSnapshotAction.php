<?php

declare(strict_types=1);

namespace App\Actions\Standings;

use App\Models\CompetitionMatch;
use App\Models\StandingSnapshot;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PublishStandingSnapshotAction
{
    public function execute(StandingSnapshot $snapshot): StandingSnapshot
    {
        return DB::transaction(function () use ($snapshot): StandingSnapshot {
            $stage = $snapshot->stage()->lockForUpdate()->firstOrFail();
            $lockedSnapshot = StandingSnapshot::query()->whereKey($snapshot->getKey())->lockForUpdate()->firstOrFail();
            $latestGeneration = StandingSnapshot::query()
                ->where('stage_id', $stage->getKey())
                ->where('scope_key', $lockedSnapshot->scope_key)
                ->max('generation');

            if ($lockedSnapshot->generation !== (int) $latestGeneration) {
                throw ValidationException::withMessages(['snapshot' => 'Only the latest standing generation can be published.']);
            }

            if ($lockedSnapshot->published_at !== null) {
                return $lockedSnapshot;
            }

            $matches = CompetitionMatch::query()
                ->where('stage_id', $stage->getKey())
                ->when($lockedSnapshot->group_id !== null, fn ($query) => $query->where('group_id', $lockedSnapshot->group_id))
                ->with(['slots', 'resultConfirmations' => fn ($query) => $query->whereNull('superseded_at')->with('submission')])
                ->orderBy('id')
                ->get();
            $manifest = [];

            foreach ($matches as $match) {
                if ($match->slots->contains(fn ($slot): bool => $slot->is_bye)) {
                    continue;
                }

                $confirmation = $match->resultConfirmations->first();

                if ($confirmation === null || $confirmation->submission === null) {
                    throw ValidationException::withMessages(['snapshot' => 'Every non-bye match needs a confirmed result before publication.']);
                }

                $manifest[] = [
                    'match_id' => (int) $match->getKey(),
                    'confirmation_id' => (int) $confirmation->getKey(),
                    'submission_id' => $confirmation->submission_id,
                    'revision' => $confirmation->submission->revision,
                ];
            }

            if ($matches->isEmpty() || $manifest !== $lockedSnapshot->source_revisions) {
                throw ValidationException::withMessages(['snapshot' => 'The snapshot does not match the current confirmed results.']);
            }

            $lockedSnapshot->update(['published_at' => now('UTC')]);

            return $lockedSnapshot->load('rows');
        });
    }
}
