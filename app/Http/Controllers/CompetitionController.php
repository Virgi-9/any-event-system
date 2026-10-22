<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Competitions\SeedAascTournamentDataAction;
use App\Enums\MatchStatus;
use App\Enums\ResultSubmissionStatus;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionMatch;
use App\Models\Event;
use App\Models\MatchGame;
use App\Models\MatchResultConfirmation;
use App\Models\MatchSlot;
use App\Models\ResultLine;
use App\Models\ResultSubmission;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CompetitionController extends Controller
{
    public function index(Request $request): Response
    {
        $event = Event::where('status', 'live')->latest()->first() ?? Event::latest()->first();

        if (! $event) {
            return Inertia::render('Tournaments/Index', [
                'event' => null,
                'competition' => null,
                'knockoutMatches' => [],
            ]);
        }

        if (Competition::where('event_id', $event->id)->count() < 2) {
            (new SeedAascTournamentDataAction)->execute($event);
        }

        $selectedCategory = $request->query('category', 'basket');
        $competition = Competition::where('event_id', $event->id)
            ->where('game_label', $selectedCategory === 'badminton' ? 'Badminton Ganda Putra' : 'Basket Putra')
            ->first() ?? Competition::where('event_id', $event->id)->first();

        $matches = CompetitionMatch::with(['stage', 'slots.entry.team', 'games', 'resultConfirmations'])
            ->whereHas('stage', fn ($q) => $q->where('competition_id', $competition->id))
            ->orderBy('round_number')
            ->orderBy('id')
            ->get();

        $formattedMatches = $matches->map(function ($m) use ($selectedCategory) {
            $slot1 = $m->slots->firstWhere('slot_number', 1);
            $slot2 = $m->slots->firstWhere('slot_number', 2);
            $conf = $m->resultConfirmations->first();

            $game = $m->games->first();
            $score1 = 0;
            $score2 = 0;
            if ($game) {
                $sub = ResultSubmission::where('match_id', $m->id)->latest('revision')->first();
                if ($sub) {
                    $l1 = ResultLine::where('submission_id', $sub->id)->where('entry_id', $slot1?->entry_id)->first();
                    $l2 = ResultLine::where('submission_id', $sub->id)->where('entry_id', $slot2?->entry_id)->first();
                    $score1 = (int) ($l1->points ?? 0);
                    $score2 = (int) ($l2->points ?? 0);
                }
            }

            $roundTitle = match ($m->reference) {
                'P34-01' => 'Perebutan Juara 3 & 4',
                'FNL-01' => 'Grand Finals',
                default => 'Semifinals',
            };

            return [
                'id' => (string) $m->id,
                'reference' => $m->reference,
                'stageSequence' => $m->round_number,
                'roundName' => $roundTitle,
                'teamA' => $slot1?->entry?->display_name ?? 'TBD',
                'teamB' => $slot2?->entry?->display_name ?? 'TBD',
                'scoreA' => $score1,
                'scoreB' => $score2,
                'status' => $conf ? 'confirmed' : ($m->status === MatchStatus::InProgress ? 'live' : 'scheduled'),
                'isConfirmed' => (bool) $conf,
                'refereeReason' => $conf?->reason,
                'court' => $selectedCategory === 'badminton' ? 'Court Badminton Utama' : 'Lapangan Basket Court 1',
                'time' => $m->starts_at?->format('H:i').' WIB' ?? '14:00 WIB',
            ];
        });

        $teamNames = CompetitionEntry::where('competition_id', $competition->id)
            ->orderBy('seed')
            ->pluck('display_name')
            ->all() ?: ['TIM BASKET BLUE', 'TIM BASKET TOSCA', 'TIM BASKET GREEN', 'TIM BASKET ORANGE'];

        $roundRobinStandings = array_map(fn ($name, $idx) => [
            'rank' => $idx + 1,
            'team' => $name,
            'played' => 3,
            'won' => max(0, 3 - $idx),
            'drawn' => 0,
            'lost' => $idx,
            'points' => max(0, 3 - $idx) * 3,
            'tiebreakerValue' => '+'.(max(0, 3 - $idx) * 8).' Net Points',
        ], $teamNames, array_keys($teamNames));

        $lobbyLeaderboard = array_map(fn ($name, $idx) => [
            'rank' => $idx + 1,
            'team' => $name,
            'matchesPlayed' => 3,
            'placementPoints' => 45 - ($idx * 7),
            'eliminations' => 30 - ($idx * 4),
            'eliminationPoints' => 30 - ($idx * 4),
            'totalPoints' => 75 - ($idx * 11),
        ], $teamNames, array_keys($teamNames));

        return Inertia::render('Tournaments/Index', [
            'event' => ['id' => (string) $event->id, 'name' => $event->name],
            'competition' => [
                'id' => (string) $competition->id,
                'name' => $competition->name,
                'category' => $competition->game_label,
            ],
            'availableCategories' => [
                ['key' => 'basket', 'label' => 'Basket Putra (AASC 2026)'],
                ['key' => 'badminton', 'label' => 'Badminton Ganda Putra (AASC 2026)'],
            ],
            'selectedCategory' => $selectedCategory === 'badminton' ? 'badminton' : 'basket',
            'knockoutMatches' => $formattedMatches,
            'roundRobinStandings' => $roundRobinStandings,
            'lobbyLeaderboard' => $lobbyLeaderboard,
        ]);
    }

    public function updateScore(Request $request, CompetitionMatch $match): RedirectResponse
    {
        $validated = $request->validate([
            'score_a' => 'required|integer|min:0',
            'score_b' => 'required|integer|min:0',
            'status' => 'required|string',
        ]);

        $matchStatus = match ($validated['status']) {
            'live', 'in_progress' => MatchStatus::InProgress,
            'final', 'completed' => MatchStatus::Completed,
            default => MatchStatus::Ready,
        };

        $match->update([
            'status' => $matchStatus,
            'version' => $match->version + 1,
        ]);

        $game = MatchGame::firstOrCreate(
            ['match_id' => $match->id, 'sequence' => 1],
            ['status' => MatchStatus::Completed, 'label' => 'Game 1']
        );

        $sub = ResultSubmission::firstOrCreate(
            ['match_id' => $match->id, 'revision' => 1],
            ['status' => ResultSubmissionStatus::Submitted, 'configuration_version' => 1]
        );

        $slots = $match->slots()->orderBy('slot_number')->get();
        if ($slots->count() >= 2) {
            ResultLine::updateOrCreate(
                ['submission_id' => $sub->id, 'game_id' => $game->id, 'entry_id' => $slots[0]->entry_id],
                ['points' => $validated['score_a'], 'outcome' => $validated['score_a'] > $validated['score_b'] ? 'win' : 'loss', 'metrics' => []]
            );
            ResultLine::updateOrCreate(
                ['submission_id' => $sub->id, 'game_id' => $game->id, 'entry_id' => $slots[1]->entry_id],
                ['points' => $validated['score_b'], 'outcome' => $validated['score_b'] > $validated['score_a'] ? 'win' : 'loss', 'metrics' => []]
            );
        }

        return back()->with('success', 'Skor pertandingan berhasil diperbarui.');
    }

    public function confirmResult(Request $request, CompetitionMatch $match): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $user = $request->user() ?? User::first();
        $sub = ResultSubmission::firstOrCreate(
            ['match_id' => $match->id, 'revision' => 1],
            ['status' => ResultSubmissionStatus::Submitted, 'configuration_version' => 1]
        );

        MatchResultConfirmation::firstOrCreate(
            ['match_id' => $match->id, 'submission_id' => $sub->id],
            ['confirmed_by' => $user->id, 'reason' => $validated['reason'], 'confirmed_at' => now()]
        );

        $match->update(['status' => MatchStatus::Completed]);

        if ($match->round_number === 1) {
            $this->advanceToFinals($match, $sub);
        }

        return back()->with('success', 'Hasil pertandingan resmi disahkan oleh wasit.');
    }

    private function advanceToFinals(CompetitionMatch $sfMatch, ResultSubmission $sub): void
    {
        $winningLine = ResultLine::where('submission_id', $sub->id)->where('outcome', 'win')->first();
        if (! $winningLine) {
            return;
        }

        $finalMatch = CompetitionMatch::where('stage_id', $sfMatch->stage_id)->where('round_number', 2)->first();
        if (! $finalMatch) {
            return;
        }

        $targetSlotNumber = $sfMatch->reference === 'SMF-01' || $sfMatch->reference === 'SF-01' ? 1 : 2;
        MatchSlot::updateOrCreate(
            ['match_id' => $finalMatch->id, 'slot_number' => $targetSlotNumber],
            ['entry_id' => $winningLine->entry_id, 'is_bye' => false]
        );
    }
}
