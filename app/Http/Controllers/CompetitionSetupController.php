<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Competitions\CreateCompetitionEntryAction;
use App\Actions\Competitions\CreateCompetitionFromPresetAction;
use App\Actions\Competitions\CreateCompetitionPresetVersionAction;
use App\Actions\Competitions\CreateCompetitionStageAction;
use App\Actions\Competitions\OpenDisputeAction;
use App\Actions\Competitions\PreviewMultiEntrantFixturesAction;
use App\Actions\Competitions\PreviewRoundRobinFixturesAction;
use App\Actions\Competitions\PreviewSingleEliminationBracketAction;
use App\Actions\Competitions\ResolveDisputeAction;
use App\Actions\Competitions\UpdateCompetitionEntryRosterAction;
use App\Actions\Standings\AdvanceQualifiedTeamsAction;
use App\Actions\Standings\CreateQualificationAction;
use App\Actions\Standings\PreviewQualificationAction;
use App\Enums\CompetitionEntryStatus;
use App\Enums\CompetitionModel;
use App\Enums\CompetitionStageFormat;
use App\Enums\CompetitionStatus;
use App\Enums\CompetitionVisibility;
use App\Enums\DisputeStatus;
use App\Models\Competition;
use App\Models\CompetitionEntry;
use App\Models\CompetitionMatch;
use App\Models\CompetitionPreset;
use App\Models\CompetitionStage;
use App\Models\Dispute;
use App\Models\Event;
use App\Models\Qualification;
use App\Models\StandingSnapshot;
use App\Support\EventDomainAccess;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CompetitionSetupController extends Controller
{
    public function storePreset(Request $request, Event $event, EventDomainAccess $access, CreateCompetitionPresetVersionAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'model' => ['required', Rule::enum(CompetitionModel::class)],
            'configuration' => ['required', 'array'],
        ]);
        $action->execute($data['name'], CompetitionModel::from($data['model']), $data['configuration'], $request->user()->getKey());

        return back()->with('success', 'Versi preset dibuat.');
    }

    public function storeCompetition(Request $request, Event $event, EventDomainAccess $access, CreateCompetitionFromPresetAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $data = $request->validate([
            'preset_id' => ['required', 'integer', 'exists:competition_presets,id'],
            'name' => ['required', 'string', 'max:255'],
            'game_label' => ['required', 'string', 'max:255'],
            'status' => ['required', Rule::enum(CompetitionStatus::class)],
            'visibility' => ['required', Rule::enum(CompetitionVisibility::class)],
            'roster_deadline' => ['nullable', 'date'],
            'roster_edit_enabled' => ['boolean'],
            'captain_submission_enabled' => ['boolean'],
            'captain_disputes_enabled' => ['boolean'],
        ]);
        $action->execute(
            CompetitionPreset::query()->findOrFail($data['preset_id']), $event->getKey(), $data['name'], $data['game_label'],
            CompetitionStatus::from($data['status']), CompetitionVisibility::from($data['visibility']),
            isset($data['roster_deadline']) ? CarbonImmutable::parse($data['roster_deadline']) : null,
            $data['roster_edit_enabled'] ?? false, $data['captain_submission_enabled'] ?? false, $data['captain_disputes_enabled'] ?? false,
        );

        return back()->with('success', 'Kompetisi dibuat dari preset.');
    }

    public function storeEntry(Request $request, Event $event, Competition $competition, EventDomainAccess $access, CreateCompetitionEntryAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertCompetitionEvent($competition, $event);
        $data = $request->validate([
            'reference' => ['required', 'string', 'max:100'],
            'display_name' => ['required', 'string', 'max:255'],
            'status' => ['required', Rule::enum(CompetitionEntryStatus::class)],
            'team_id' => ['nullable', 'integer'],
            'seed' => ['nullable', 'integer', 'min:1'],
            'members' => ['required', 'array', 'min:1'],
            'members.*.event_participant_id' => ['required', 'integer'],
            'members.*.role' => ['required', 'string'],
            'members.*.game_identity' => ['nullable', 'array'],
        ]);
        $action->execute($competition, $data['reference'], $data['display_name'], CompetitionEntryStatus::from($data['status']), $data['members'], $data['team_id'] ?? null, $data['seed'] ?? null);

        return back()->with('success', 'Entri kompetisi dibuat.');
    }

    public function updateRoster(Request $request, Event $event, CompetitionEntry $entry, EventDomainAccess $access, UpdateCompetitionEntryRosterAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        abort_unless($entry->competition()->where('event_id', $event->getKey())->exists(), 404);
        $data = $request->validate([
            'members' => ['required', 'array', 'min:1'],
            'members.*.event_participant_id' => ['required', 'integer'],
            'members.*.role' => ['required', 'string'],
            'members.*.game_identity' => ['nullable', 'array'],
            'reason' => ['nullable', 'string', 'max:1000'],
            'request_key' => ['nullable', 'string', 'max:100'],
        ]);
        $action->execute($entry, $data['members'], $request->user()->getKey(), null, $data['reason'] ?? null, $data['request_key'] ?? null);

        return back()->with('success', 'Roster diperbarui dan revisi dicatat.');
    }

    public function storeStage(Request $request, Event $event, Competition $competition, EventDomainAccess $access, CreateCompetitionStageAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertCompetitionEvent($competition, $event);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'sequence' => ['required', 'integer', 'min:1'],
            'format' => ['required', Rule::enum(CompetitionStageFormat::class)],
            'configuration' => ['required', 'array'],
            'entries' => ['required', 'array'],
            'entries.*.entry_id' => ['required', 'integer'],
            'entries.*.seed' => ['nullable', 'integer', 'min:1'],
            'entries.*.group' => ['nullable', 'string', 'max:100'],
        ]);
        $action->execute($competition, $data['name'], $data['sequence'], CompetitionStageFormat::from($data['format']), $data['configuration'], $data['entries']);

        return back()->with('success', 'Tahap kompetisi dibuat.');
    }

    public function previewFixtures(Request $request, Event $event, CompetitionStage $stage, EventDomainAccess $access): JsonResponse
    {
        $access->authorize($request, $event, 'competition');
        abort_unless($stage->competition()->where('event_id', $event->getKey())->exists(), 404);
        $entryIds = $stage->entries()->orderBy('seed')->orderBy('id')->pluck('entry_id')->map(fn ($id) => (int) $id)->all();
        $fixtures = match ($stage->format) {
            CompetitionStageFormat::SingleElimination => app(PreviewSingleEliminationBracketAction::class)->execute($entryIds),
            CompetitionStageFormat::RoundRobin => app(PreviewRoundRobinFixturesAction::class)->execute($entryIds),
            CompetitionStageFormat::MultiTeamLobby => app(PreviewMultiEntrantFixturesAction::class)->execute($entryIds),
            CompetitionStageFormat::RankedPerformance => app(PreviewMultiEntrantFixturesAction::class)->execute($entryIds, true),
        };

        return response()->json(['fixtures' => $fixtures]);
    }

    public function publishFixtures(Request $request, Event $event, Competition $competition, EventDomainAccess $access): RedirectResponse
    {
        return $this->publishCompetitionView($request, $event, $competition, $access, 'fixtures_published_at');
    }

    public function publishBracket(Request $request, Event $event, Competition $competition, EventDomainAccess $access): RedirectResponse
    {
        return $this->publishCompetitionView($request, $event, $competition, $access, 'bracket_published_at');
    }

    public function openDispute(Request $request, Event $event, CompetitionMatch $match, EventDomainAccess $access, OpenDisputeAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        abort_unless($match->stage()->whereHas('competition', fn ($query) => $query->where('event_id', $event->getKey()))->exists(), 404);
        $data = $request->validate(['description' => ['required', 'string'], 'submission_id' => ['nullable', 'integer']]);
        $action->execute($match, $data['description'], $request->user()->getKey(), null, $data['submission_id'] ?? null);

        return back()->with('success', 'Sengketa dicatat.');
    }

    public function resolveDispute(Request $request, Event $event, Dispute $dispute, EventDomainAccess $access, ResolveDisputeAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        abort_unless($dispute->match()->whereHas('stage.competition', fn ($query) => $query->where('event_id', $event->getKey()))->exists(), 404);
        $data = $request->validate([
            'decision' => ['required', Rule::in([DisputeStatus::Resolved->value, DisputeStatus::Rejected->value])],
            'reason' => ['required', 'string', 'max:1000'],
        ]);
        $action->execute($dispute, $request->user()->getKey(), DisputeStatus::from($data['decision']), $data['reason']);

        return back()->with('success', 'Sengketa diputuskan.');
    }

    public function createQualification(Request $request, Event $event, CompetitionStage $stage, EventDomainAccess $access, CreateQualificationAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        abort_unless($stage->competition()->where('event_id', $event->getKey())->exists(), 404);
        $data = $request->validate(['to_stage_id' => ['required', 'integer'], 'top_n' => ['required', 'integer', 'min:1'], 'from_group_id' => ['nullable', 'integer']]);
        $target = CompetitionStage::query()->findOrFail($data['to_stage_id']);
        $action->execute($stage, $target, $data['top_n'], $data['from_group_id'] ?? null);

        return back()->with('success', 'Aturan kualifikasi dibuat.');
    }

    public function advanceQualification(Request $request, Event $event, Qualification $qualification, EventDomainAccess $access, PreviewQualificationAction $preview, AdvanceQualifiedTeamsAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        abort_unless($qualification->fromStage()->whereHas('competition', fn ($query) => $query->where('event_id', $event->getKey()))->exists(), 404);
        $data = $request->validate(['snapshot_id' => ['required', 'integer']]);
        $snapshot = StandingSnapshot::query()->findOrFail($data['snapshot_id']);
        $preview->execute($qualification, $snapshot);
        $action->execute($qualification, $snapshot);

        return back()->with('success', 'Peserta lolos dimasukkan ke tahap berikutnya.');
    }

    private function publishCompetitionView(Request $request, Event $event, Competition $competition, EventDomainAccess $access, string $column): RedirectResponse
    {
        $access->authorize($request, $event, 'competition');
        $this->assertCompetitionEvent($competition, $event);
        if ($column === 'bracket_published_at' && ! $competition->stages()->where('format', CompetitionStageFormat::SingleElimination->value)->exists()) {
            throw ValidationException::withMessages(['competition' => 'Bagan gugur belum tersedia.']);
        }
        if (! CompetitionMatch::query()->whereHas('stage', fn ($query) => $query->where('competition_id', $competition->getKey()))->exists()) {
            throw ValidationException::withMessages(['competition' => 'Buat fixture sebelum publikasi.']);
        }
        DB::transaction(function () use ($competition, $column): void {
            Competition::query()->whereKey($competition->getKey())->lockForUpdate()->firstOrFail()->update([$column => now('UTC')]);
        });

        return back()->with('success', 'Tampilan kompetisi dipublikasikan.');
    }

    private function assertCompetitionEvent(Competition $competition, Event $event): void
    {
        abort_unless($competition->event_id === $event->getKey(), 404);
    }
}
