<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\MatchSlotSourceOutcome;
use App\Enums\MatchStatus;
use App\Models\CompetitionMatch;
use App\Models\MatchSlot;
use Illuminate\Validation\ValidationException;

class AdvanceKnockoutWinnerAction
{
    public function assertCorrectionSafe(CompetitionMatch $match): void
    {
        $visited = [];
        $this->inspectDescendants($match->getKey(), $visited);
    }

    /** Call while the source match is locked in the caller's transaction. */
    public function execute(CompetitionMatch $match, int $winnerEntryId): void
    {
        $visited = [];
        $this->fillDescendants($match->getKey(), $winnerEntryId, $visited);
    }

    /** @param array<int, true> $visited */
    private function inspectDescendants(int $sourceMatchId, array &$visited): void
    {
        if (isset($visited[$sourceMatchId])) {
            throw ValidationException::withMessages(['match' => 'A match dependency cycle was found.']);
        }

        $visited[$sourceMatchId] = true;
        $slots = MatchSlot::query()
            ->where('source_match_id', $sourceMatchId)
            ->where('source_outcome', MatchSlotSourceOutcome::Winner->value)
            ->orderBy('match_id')
            ->get();

        foreach ($slots as $slot) {
            $child = CompetitionMatch::query()->whereKey($slot->match_id)->lockForUpdate()->firstOrFail();
            $automaticBye = $child->slots()->where('is_bye', true)->exists() && ! $child->games()->exists();

            if ($child->resultSubmissions()->exists()
                || $child->resultConfirmations()->exists()
                || in_array($child->status, [MatchStatus::InProgress, MatchStatus::Disputed], true)
                || ($child->status === MatchStatus::Completed && ! $automaticBye)
                || ($child->starts_at !== null && $child->starts_at->isPast())) {
                throw ValidationException::withMessages([
                    'match' => 'A descendant match has started or has results; correction requires adjudication.',
                ]);
            }

            $this->inspectDescendants($child->getKey(), $visited);
        }

        unset($visited[$sourceMatchId]);
    }

    /** @param array<int, true> $visited */
    private function fillDescendants(int $sourceMatchId, int $winnerEntryId, array &$visited): void
    {
        if (isset($visited[$sourceMatchId])) {
            throw ValidationException::withMessages(['match' => 'A match dependency cycle was found.']);
        }

        $visited[$sourceMatchId] = true;
        $slots = MatchSlot::query()
            ->where('source_match_id', $sourceMatchId)
            ->where('source_outcome', MatchSlotSourceOutcome::Winner->value)
            ->orderBy('match_id')
            ->lockForUpdate()
            ->get();

        foreach ($slots as $slot) {
            $child = CompetitionMatch::query()->whereKey($slot->match_id)->lockForUpdate()->firstOrFail();

            if ($slot->entry_id !== $winnerEntryId) {
                $slot->update(['entry_id' => $winnerEntryId]);

                if ($child->starts_at !== null || $child->status === MatchStatus::Ready) {
                    $child->update([
                        'starts_at' => null,
                        'ends_at' => null,
                        'venue_id' => null,
                        'status' => MatchStatus::Scheduled,
                        'version' => $child->version + 1,
                    ]);
                }
            }

            $childSlots = $child->slots()->get();

            if ($childSlots->contains(fn (MatchSlot $candidate): bool => $candidate->is_bye)
                && ! $child->games()->exists()) {
                $resolved = $childSlots->filter(fn (MatchSlot $candidate): bool => ! $candidate->is_bye && $candidate->entry_id !== null);

                if ($resolved->count() === 1) {
                    $byeWinner = (int) $resolved->first()->entry_id;

                    if ($child->status !== MatchStatus::Completed) {
                        $child->update(['status' => MatchStatus::Completed, 'version' => $child->version + 1]);
                    }

                    $this->fillDescendants($child->getKey(), $byeWinner, $visited);
                }
            }
        }

        unset($visited[$sourceMatchId]);
    }
}
