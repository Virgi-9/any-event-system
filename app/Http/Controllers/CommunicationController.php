<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Communications\ApproveCampaignAction;
use App\Actions\Communications\DispatchCampaignAction;
use App\Actions\Communications\DownloadEventAssetAction;
use App\Actions\Communications\PrepareCampaignAction;
use App\Actions\Communications\PreviewCampaignRecipientsAction;
use App\Actions\Communications\PublishAnnouncementAction;
use App\Actions\Communications\StoreEventAssetAction;
use App\Enums\AssetVisibility;
use App\Models\Announcement;
use App\Models\Asset;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\MessageCampaign;
use App\Support\EventDomainAccess;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CommunicationController extends Controller
{
    public function selectEvent(Request $request, EventDomainAccess $access): Response
    {
        return Inertia::render('Communications/Index', [
            'event' => null,
            'availableEvents' => $access->availableEvents($request->user(), 'communications'),
            'initialCampaigns' => [],
            'templates' => [],
            'audienceOptions' => [],
            'mailAvailable' => ! in_array(config('mail.default'), ['log', 'array'], true),
        ]);
    }

    public function index(Request $request, Event $event, EventDomainAccess $access): Response
    {
        $access->authorize($request, $event, 'communications');
        $participants = EventParticipant::query()->with('participant')
            ->where('event_id', $event->getKey())->where('registration_status', '!=', 'cancelled')->get();
        $campaigns = MessageCampaign::query()->where('event_id', $event->getKey())
            ->withCount('deliveries')->with('deliveries')->latest()->get()
            ->map(fn (MessageCampaign $campaign) => [
                'id' => (string) $campaign->getKey(),
                'reference' => 'CMP-'.$campaign->getKey(),
                'title' => $campaign->name,
                'subject' => $campaign->template['subject'] ?? '',
                'channel' => $campaign->channel,
                'audience' => 'all',
                'audienceLabel' => 'Penerima snapshot',
                'recipientCount' => $campaign->deliveries_count,
                'missingContactCount' => (int) ($campaign->audience_snapshot['missing'] ?? 0),
                'status' => $campaign->status->value,
                'sentAt' => $campaign->deliveries->max('sent_at'),
                'createdBy' => '',
                'bodyContent' => $campaign->template['body'] ?? '',
            ])->all();

        return Inertia::render('Communications/Index', [
            'event' => ['id' => $event->getKey(), 'name' => $event->name],
            'initialCampaigns' => $campaigns,
            'templates' => [],
            'audienceOptions' => [[
                'id' => 'all', 'label' => 'Semua peserta aktif', 'totalCount' => $participants->count(),
                'missingCount' => $participants->filter(fn ($item) => ! $item->participant?->email)->count(),
            ]],
            'mailAvailable' => ! in_array(config('mail.default'), ['log', 'array'], true),
            'announcements' => Announcement::query()->where('event_id', $event->getKey())->latest()->get(),
            'assets' => Asset::query()->where('event_id', $event->getKey())->latest()->get(),
        ]);
    }

    public function store(Request $request, Event $event, EventDomainAccess $access, PrepareCampaignAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'communications');
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'subject' => ['required', 'string', 'max:255'],
            'bodyContent' => ['required', 'string', 'max:5000'],
        ]);
        $action->execute($event->getKey(), $request->user()->getKey(), $data['title'], $data['subject'], $data['bodyContent']);

        return back()->with('success', 'Draft kampanye dibuat.');
    }

    public function preview(Request $request, Event $event, MessageCampaign $campaign, EventDomainAccess $access, PreviewCampaignRecipientsAction $action): JsonResponse
    {
        $access->authorize($request, $event, 'communications');
        abort_unless((int) $campaign->event_id === (int) $event->getKey(), 404);
        $data = $request->validate(['category_ids' => ['array'], 'category_ids.*' => ['integer']]);
        $preview = $action->execute($event->getKey(), $data['category_ids'] ?? []);

        return response()->json([
            'valid' => count($preview['recipients']),
            'missing' => $preview['missing'],
            'invalid' => $preview['invalid'],
        ]);
    }

    public function approve(Request $request, Event $event, MessageCampaign $campaign, EventDomainAccess $access, ApproveCampaignAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'communications');
        abort_unless((int) $campaign->event_id === (int) $event->getKey(), 404);
        $data = $request->validate(['category_ids' => ['array'], 'category_ids.*' => ['integer']]);
        $action->execute($campaign, $request->user()->getKey(), $data['category_ids'] ?? []);

        return back()->with('success', 'Snapshot penerima disetujui.');
    }

    public function send(Request $request, Event $event, MessageCampaign $campaign, EventDomainAccess $access, DispatchCampaignAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'communications');
        abort_unless((int) $campaign->event_id === (int) $event->getKey(), 404);
        $action->execute($campaign, $request->user()->getKey());

        return back()->with('success', 'Pengiriman masuk antrean.');
    }

    public function publishAnnouncement(Request $request, Event $event, EventDomainAccess $access, PublishAnnouncementAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'communications');
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string'],
            'audience_type' => ['required', Rule::in(['all', 'categories', 'activities', 'competitions'])],
            'audience_ids' => ['array'],
            'audience_ids.*' => ['integer', 'min:1'],
        ]);
        $action->execute($event->getKey(), $request->user()->getKey(), $data['title'], $data['body'], $data['audience_type'], $data['audience_ids'] ?? []);

        return back()->with('success', 'Pengumuman dipublikasikan.');
    }

    public function uploadAsset(Request $request, Event $event, EventDomainAccess $access, StoreEventAssetAction $action): RedirectResponse
    {
        $access->authorize($request, $event, 'communications');
        $data = $request->validate([
            'file' => ['required', 'file', 'max:10240'],
            'purpose' => ['required', 'string', 'max:100'],
            'visibility' => ['required', Rule::enum(AssetVisibility::class)],
        ]);
        $action->execute($event->getKey(), $request->user()->getKey(), $data['file'], $data['purpose'], AssetVisibility::from($data['visibility']));

        return back()->with('success', 'Aset disimpan.');
    }

    public function downloadAsset(Request $request, Event $event, Asset $asset, EventDomainAccess $access, DownloadEventAssetAction $action): StreamedResponse
    {
        $access->authorize($request, $event, 'communications');
        abort_unless((int) $asset->event_id === (int) $event->getKey(), 404);

        return $action->execute($asset, $request->user()->getKey());
    }

    public function storeExternalLink(Request $request, Event $event, EventDomainAccess $access): RedirectResponse
    {
        $access->authorize($request, $event, 'communications');
        $data = $request->validate([
            'url' => ['required', 'url', 'max:2000'],
            'purpose' => ['required', 'string', 'max:100'],
            'visibility' => ['required', Rule::enum(AssetVisibility::class)],
        ]);
        if (! str_starts_with($data['url'], 'https://')) {
            throw ValidationException::withMessages(['url' => 'Gunakan tautan HTTPS.']);
        }
        Asset::query()->create([
            'event_id' => $event->getKey(), 'external_url' => $data['url'], 'path' => null,
            'mime_type' => 'text/uri-list', 'size_bytes' => 0,
            'visibility' => AssetVisibility::from($data['visibility']),
            'purpose' => $data['purpose'], 'uploaded_by' => $request->user()->getKey(),
        ]);

        return back()->with('success', 'Tautan disimpan sebagai draft.');
    }

    public function publishAsset(Request $request, Event $event, Asset $asset, EventDomainAccess $access): RedirectResponse
    {
        $access->authorize($request, $event, 'communications');
        abort_unless((int) $asset->event_id === (int) $event->getKey(), 404);
        $asset->update(['published_at' => now('UTC')]);

        return back()->with('success', 'Aset dipublikasikan.');
    }

    public function prepareScheduleChange(Request $request, Event $event, EventDomainAccess $access): RedirectResponse
    {
        $access->authorize($request, $event, 'communications');
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string'],
            'audience_type' => ['required', Rule::in(['all', 'categories', 'activities', 'competitions'])],
            'audience_ids' => ['array'],
            'audience_ids.*' => ['integer', 'min:1'],
        ]);
        $ids = array_values(array_unique($data['audience_ids'] ?? []));
        $tables = ['categories' => 'participant_categories', 'activities' => 'activities', 'competitions' => 'competitions'];
        $type = $data['audience_type'];
        if (($type === 'all' && $ids !== []) || ($type !== 'all' && ($ids === [] || DB::table($tables[$type])->where('event_id', $event->getKey())->whereIn('id', $ids)->count() !== count($ids)))) {
            throw ValidationException::withMessages(['audience_ids' => 'Penerima tidak sesuai event.']);
        }
        Announcement::query()->create([
            'event_id' => $event->getKey(), 'title' => $data['title'], 'body' => $data['body'],
            'audience' => ['type' => $type, 'ids' => $ids], 'kind' => 'schedule_change',
            'status' => 'draft', 'published_at' => null, 'created_by' => $request->user()->getKey(),
        ]);

        return back()->with('success', 'Perubahan jadwal menunggu persetujuan.');
    }

    public function approveScheduleChange(Request $request, Event $event, Announcement $announcement, EventDomainAccess $access): RedirectResponse
    {
        $access->authorize($request, $event, 'communications');
        abort_unless((int) $announcement->event_id === (int) $event->getKey(), 404);
        DB::transaction(function () use ($announcement, $request): void {
            $locked = Announcement::query()->whereKey($announcement->getKey())->lockForUpdate()->firstOrFail();
            if ($locked->kind !== 'schedule_change' || $locked->status !== 'draft') {
                throw ValidationException::withMessages(['announcement' => 'Hanya draft perubahan jadwal yang bisa disetujui.']);
            }
            $locked->update(['status' => 'published', 'approved_by' => $request->user()->getKey(), 'published_at' => now('UTC')]);
        });

        return back()->with('success', 'Perubahan jadwal dipublikasikan.');
    }
}
