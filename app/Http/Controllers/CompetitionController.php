<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Competitions\ConfirmMatchResultAction;
use App\Actions\Competitions\GenerateStageFixturesAction;
use App\Actions\Competitions\RecordSpecialMatchResultAction;
use App\Actions\Competitions\SaveMatchResultDraftAction;
use App\Actions\Competitions\ScheduleCompetitionMatchAction;
use App\Actions\Competitions\SubmitMatchResultAction;
use App\Actions\Standings\PublishStandingSnapshotAction;
use App\Models\Competition;
use App\Models\CompetitionMatch;
use App\Models\CompetitionStage;
use App\Models\Event;
use App\Models\ResultSubmission;
use App\Models\StandingSnapshot;
use App\Support\EventDomainAccess;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CompetitionController extends Controller
{
    public function selectEvent(Request $request, EventDomainAccess $access): Response
    {
        return Inertia::render('Tournaments/Index', [
            'event' => null,
            'availableEvents' => $access->availableEvents($request->user(), 'competition'),
            'availableCategories' => [],
            'knockoutMatches' => [],
            'roundRobinStandings' => [],
            'lobbyLeaderboard' => [],
        ]);
    }

    public function index(Request $request, Event $event, EventDomainAccess $access): Response
    {
        $access->authorize($request, $event, 'competition');
        $competitions = Competition::query()->where('event_id', $event->getKey())->orderBy('name')->get();
        $competition = $competitions->firstWhere('id', (int) $request->query('competition')) ?? $competitions->first();
        $matches = $competition === null ? collect() : CompetitionMatch::query()
            ->with(['stage.competition', 'slots.entry', 'games', 'resultSubmissions.lines', 'resultConfirmations'])
            ->whereHas('stage', fn ($query) => $query->where('competition_id', $competition->getKey()))
            ->orderBy('round_number')->orderBy('id')->get();

        $formattedMatches = $matches->map(function (CompetitionMatch $match): array {
            $slots = $match->slots->sortBy('slot_number')->values();
            $confirmation = $match->resultConfirmations->first(fn ($item) => $item->superseded_at === null);
            $submission = $confirmation === null
                ? $match->resultSubmissions->sortByDesc('revision')->first()
                : $match->resultSubmissions->firstWhere('id', $confirmation->submission_id);
            $game = $match->games->sortBy('sequence')->first();
            $lines = $submission?->lines->where('game_id', $game?->id) ?? collect();
            $first = $slots->get(0);
            $second = $slots->get(1);
            $metricNames = array_keys($match->stage->competition->configuration_snapshot['metrics'] ?? []);
            $displayMetric = $metricNames[0] ?? null;

            return [
                'id' => (string) $match->getKey(),
                'reference' => $match->reference,
                'stageSequence' => $match->round_number,
                'roundName' => $match->stage->name,
                'teamA' => $first?->entry?->display_name ?? 'TBD',
                'teamB' => $second?->entry?->display_name ?? 'TBD',
                'entryAId' => $first?->entry_id,
                'entryBId' => $second?->entry_id,
                'gameId' => $game?->id,
                'games' => $match->games->sortBy('sequence')->map(fn ($item) => ['id' => $item->id, 'sequence' => $item->sequence])->values()->all(),
                'version' => $match->version,
                'submissionId' => $submission?->id,
                'submissionStatus' => $submission?->status?->value,
                'metricNames' => $metricNames,
                'scoreA' => (int) ($displayMetric === null ? 0 : ($lines->firstWhere('entry_id', $first?->entry_id)?->metrics[$displayMetric] ?? 0)),
                'scoreB' => (int) ($displayMetric === null ? 0 : ($lines->firstWhere('entry_id', $second?->entry_id)?->metrics[$displayMetric] ?? 0)),
                'status' => $confirmation ? 'confirmed' : ($match->status->value === 'in_progress' ? 'live' : 'scheduled'),
                'isConfirmed' => $confirmation !== null,
                'refereeReason' => $confirmation?->reason,
                'court' => '',
                'time' => $match->starts_at?->format('H:i') ?? '',
            ];
        })->all();

        $snapshots = $competition === null ? collect() : StandingSnapshot::query()
            ->with('rows.entry')->whereHas('stage', fn ($query) => $query->where('competition_id', $competition->getKey()))
            ->where('scope_key', 'stage')->orderByDesc('generation')->get()->unique('stage_id');
        $standings = $snapshots->flatMap(fn (StandingSnapshot $snapshot) => $snapshot->rows)->sortBy('rank')->values();
        $imports = $competition === null ? collect() : DB::table('competition_roster_import_batches')
            ->where('competition_id', $competition->getKey())->orderByDesc('id')->limit(10)->get();

        return Inertia::render('Tournaments/Index', [
            'event' => ['id' => (string) $event->getKey(), 'name' => $event->name],
            'competition' => $competition ? ['id' => (string) $competition->getKey(), 'name' => $competition->name, 'category' => $competition->game_label] : null,
            'availableCategories' => $competitions->map(fn (Competition $item) => ['key' => (string) $item->getKey(), 'label' => $item->name])->all(),
            'selectedCategory' => (string) ($competition?->getKey() ?? ''),
            'knockoutMatches' => $formattedMatches,
            'roundRobinStandings' => $standings->map(fn ($row) => [
                'rank' => $row->rank,
                'team' => $row->entry?->display_name ?? 'TBD',
                'played' => (int) ($row->metrics['played'] ?? 0),
                'won' => (int) ($row->metrics['won'] ?? 0),
                'drawn' => (int) ($row->metrics['drawn'] ?? 0),
                'lost' => (int) ($row->metrics['lost'] ?? 0),
                'points' => (float) $row->points,
                'tiebreakerValue' => json_encode($row->tiebreak_values ?? [], JSON_UNESCAPED_UNICODE),
            ])->all(),
            'lobbyLeaderboard' => [],
            'rosterImports' => $imports->map(fn ($batch) => [
                'id' => $batch->id, 'fileName' => $batch->file_name, 'status' => $batch->status,
                'headers' => json_decode($batch->headers ?? '[]', true),
                'validRows' => $batch->valid_rows, 'invalidRows' => $batch->invalid_rows,
                'rows' => DB::table('competition_roster_import_rows')->where('batch_id', $batch->id)
                    ->orderBy('row_number')->limit(50)->get()->map(fn ($row) => [
                        'rowNumber' => $row->row_number, 'status' => $row->status,
                        'parsed' => json_decode($row->parsed_data ?? 'null', true),
                        'errors' => json_decode($row->errors ?? '[]', true),
                    ])->all(),
            ])->all(),
        ]);
    }

    public function draft(Request $request, Event $event, CompetitionMatch $match, EventDomainAccess $access, SaveMatchResultDraftAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertMatchEvent($match, $event);
        $data = $request->validate([
            'expected_version' => ['required', 'integer', 'min:0'],
            'lines' => ['required', 'array', 'min:2'],
            'lines.*.game_id' => ['required', 'integer'],
            'lines.*.entry_id' => ['required', 'integer'],
            'lines.*.metrics' => ['required', 'array'],
        ]);
        $action->execute($match, $data['expected_version'], $data['lines'], $request->user()->getKey());

        return back()->with('success', 'Draft hasil disimpan.');
    }

    public function submit(Request $request, Event $event, CompetitionMatch $match, ResultSubmission $submission, EventDomainAccess $access, SubmitMatchResultAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertMatchEvent($match, $event);
        $data = $request->validate(['expected_version' => ['required', 'integer', 'min:0']]);
        $action->execute($match, $submission, $data['expected_version'], $request->user()->getKey());

        return back()->with('success', 'Hasil diajukan untuk pengesahan.');
    }

    public function confirm(Request $request, Event $event, CompetitionMatch $match, ResultSubmission $submission, EventDomainAccess $access, ConfirmMatchResultAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertMatchEvent($match, $event);
        $data = $request->validate([
            'expected_version' => ['required', 'integer', 'min:0'],
            'reason' => ['nullable', 'string', 'max:1000'],
        ]);
        $action->execute($match, $submission, $request->user()->getKey(), $data['expected_version'], $data['reason'] ?? null);

        return back()->with('success', 'Hasil resmi disahkan.');
    }

    public function specialResult(Request $request, Event $event, CompetitionMatch $match, EventDomainAccess $access, RecordSpecialMatchResultAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertMatchEvent($match, $event);
        $data = $request->validate([
            'expected_version' => ['required', 'integer', 'min:0'],
            'exception_type' => ['required', 'string'],
            'reason' => ['required', 'string', 'max:1000'],
            'winner_entry_id' => ['nullable', 'integer'],
        ]);
        $action->execute($match, $request->user()->getKey(), $data['expected_version'], $data['exception_type'], $data['reason'], $data['winner_entry_id'] ?? null);

        return back()->with('success', 'Hasil khusus dicatat tanpa skor buatan.');
    }

    public function generateFixtures(Request $request, Event $event, CompetitionStage $stage, EventDomainAccess $access, GenerateStageFixturesAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        abort_unless($stage->competition()->where('event_id', $event->getKey())->exists(), 404);
        $action->execute($stage);

        return back()->with('success', 'Bagan pertandingan dibuat.');
    }

    public function publishStandings(Request $request, Event $event, StandingSnapshot $snapshot, EventDomainAccess $access, PublishStandingSnapshotAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        abort_unless($snapshot->stage()->whereHas('competition', fn ($query) => $query->where('event_id', $event->getKey()))->exists(), 404);
        $action->execute($snapshot);

        return back()->with('success', 'Klasemen dipublikasikan.');
    }

    public function schedule(Request $request, Event $event, CompetitionMatch $match, EventDomainAccess $access, ScheduleCompetitionMatchAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertMatchEvent($match, $event);
        $data = $request->validate([
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'venue_id' => ['nullable', 'integer'],
            'minimum_rest_minutes' => ['nullable', 'integer', 'min:0'],
        ]);
        $action->execute($match, CarbonImmutable::parse($data['starts_at']), CarbonImmutable::parse($data['ends_at']), $data['venue_id'] ?? null, $data['minimum_rest_minutes'] ?? 0);

        return back()->with('success', 'Jadwal pertandingan disimpan.');
    }

    private function assertMatchEvent(CompetitionMatch $match, Event $event): void
    {
        abort_unless($match->stage()->whereHas('competition', fn ($query) => $query->where('event_id', $event->getKey()))->exists(), 404);
    }
}
