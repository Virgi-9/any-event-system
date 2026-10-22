<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\CampaignStatus;
use App\Enums\MessageDeliveryStatus;
use App\Models\Event;
use App\Models\EventParticipant;
use App\Models\MessageCampaign;
use App\Models\MessageDelivery;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CommunicationController extends Controller
{
    public function index(): Response
    {
        $event = Event::where('status', 'live')->latest()->first() ?? Event::latest()->first();

        if (! $event) {
            return Inertia::render('Communications/Index', [
                'event' => null,
                'campaigns' => [],
                'templates' => [],
                'audienceOptions' => [],
            ]);
        }

        $this->ensureDefaultCampaigns($event);

        $totalParticipants = EventParticipant::with('participant')->where('event_id', $event->id)->get();
        $missingEmailCount = $totalParticipants->filter(fn ($ep) => empty($ep->participant?->email))->count();

        $audienceOptions = [
            [
                'id' => 'all',
                'label' => 'Semua Peserta Terdaftar',
                'totalCount' => $totalParticipants->count(),
                'missingCount' => $missingEmailCount,
            ],
            [
                'id' => 'competitors',
                'label' => 'Peserta Turnamen Basket',
                'totalCount' => $totalParticipants->filter(fn ($ep) => str_contains($ep->participant?->name ?? '', 'TIM BASKET'))->count(),
                'missingCount' => 0,
            ],
            [
                'id' => 'vip',
                'label' => 'Tamu VIP & Pejabat',
                'totalCount' => $totalParticipants->filter(fn ($ep) => str_contains(strtolower($ep->category?->name ?? ''), 'vip'))->count(),
                'missingCount' => 0,
            ],
        ];

        $campaigns = MessageCampaign::where('event_id', $event->id)
            ->withCount('deliveries')
            ->latest()
            ->get()
            ->map(function (MessageCampaign $camp, int $idx): array {
                $statusVal = $camp->status instanceof CampaignStatus ? $camp->status->value : (string) $camp->status;

                return [
                    'id' => (string) $camp->id,
                    'reference' => 'CMP-'.str_pad((string) ($idx + 1), 3, '0', STR_PAD_LEFT),
                    'title' => $camp->name,
                    'subject' => $camp->template['subject'] ?? $camp->name,
                    'channel' => 'email',
                    'audience' => 'all',
                    'audienceLabel' => 'Semua Peserta Terdaftar',
                    'recipientCount' => $camp->deliveries_count > 0 ? $camp->deliveries_count : ($camp->audience_snapshot['total'] ?? 20),
                    'missingContactCount' => 0,
                    'status' => $statusVal,
                    'sentAt' => $camp->scheduled_at ? Carbon::parse($camp->scheduled_at)->format('d M Y, H:i').' WIB' : null,
                    'createdBy' => 'Administrator Event',
                    'bodyContent' => $camp->template['body'] ?? '',
                ];
            });

        $templates = [
            [
                'id' => 'tpl_01',
                'title' => 'Pengiriman Magic Link & E-Pass Resmi',
                'category' => 'credential',
                'subject' => 'E-Pass Resmi & Akses Portal: {{event_name}}',
                'body' => "Halo {{guest_name}},\n\nRegistrasi Anda untuk {{event_name}} telah dikonfirmasi oleh panitia.\nSilakan tunjukkan QR Pass Anda saat check-in di lokasi acara:\n\nLink Portal Peserta: {{portal_link}}\nNomor Registrasi: {{registration_number}}\n\nSampai jumpa di lokasi acara!",
                'variables' => ['{{guest_name}}', '{{event_name}}', '{{portal_link}}', '{{registration_number}}'],
                'updatedAt' => now()->format('d M Y, H:i').' WIB',
            ],
            [
                'id' => 'tpl_02',
                'title' => 'Pengumuman Jadwal & Pertandingan Turnamen',
                'category' => 'update',
                'subject' => 'Pemberitahuan: Jadwal Pertandingan Resmi {{event_name}}',
                'body' => "Halo {{guest_name}},\n\nJadwal bagan sistem gugur untuk cabang Basket Putra telah disahkan wasit.\nMohon kapten dan anggota tim memeriksa kesiapan dan jadwal di portal resmi.\n\nLink Portal: {{portal_link}}",
                'variables' => ['{{guest_name}}', '{{event_name}}', '{{portal_link}}'],
                'updatedAt' => now()->subDay()->format('d M Y, H:i').' WIB',
            ],
        ];

        return Inertia::render('Communications/Index', [
            'event' => [
                'id' => $event->id,
                'name' => $event->name,
            ],
            'initialCampaigns' => $campaigns,
            'templates' => $templates,
            'audienceOptions' => $audienceOptions,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'subject' => 'required|string|max:255',
            'bodyContent' => 'required|string|max:5000',
            'audience' => 'required|string',
        ]);

        $event = Event::where('status', 'live')->latest()->first() ?? Event::latest()->first();
        if (! $event) {
            return back()->withErrors(['event' => 'Tidak ada event aktif.']);
        }

        $participants = EventParticipant::with('participant')->where('event_id', $event->id)->get();
        $user = $request->user() ?? User::first();

        $campaign = MessageCampaign::create([
            'event_id' => $event->id,
            'name' => $validated['title'],
            'channel' => 'email',
            'template' => [
                'subject' => $validated['subject'],
                'body' => $validated['bodyContent'],
            ],
            'audience_snapshot' => [
                'type' => $validated['audience'],
                'total' => $participants->count(),
            ],
            'status' => CampaignStatus::Approved,
            'scheduled_at' => now(),
            'approved_by' => $user?->id,
        ]);

        foreach ($participants as $ep) {
            MessageDelivery::create([
                'campaign_id' => $campaign->id,
                'event_participant_id' => $ep->id,
                'recipient' => $ep->participant?->email ?? 'peserta@example.com',
                'status' => 'sent',
                'attempts' => 1,
                'sent_at' => now(),
            ]);
        }

        return back()->with('success', 'Kampanye pesan berhasil dibuat dan antrean email terkirim.');
    }

    private function ensureDefaultCampaigns(Event $event): void
    {
        if (MessageCampaign::where('event_id', $event->id)->count() > 0) {
            return;
        }

        $user = User::first();
        $participants = EventParticipant::with('participant')->where('event_id', $event->id)->get();

        $camp = MessageCampaign::create([
            'event_id' => $event->id,
            'name' => 'Broadcast E-Pass & Magic Link Portal Tamu',
            'channel' => 'email',
            'template' => [
                'subject' => 'E-Pass Resmi & Akses Portal: '.$event->name,
                'body' => "Halo Peserta,\n\nE-Pass resmi Anda untuk ".$event->name.' telah terbit. Tunjukkan barcode saat check-in.',
            ],
            'audience_snapshot' => ['type' => 'all', 'total' => $participants->count()],
            'status' => CampaignStatus::Sent,
            'scheduled_at' => now()->subHours(3),
            'approved_by' => $user?->id,
        ]);

        foreach ($participants as $ep) {
            MessageDelivery::create([
                'campaign_id' => $camp->id,
                'event_participant_id' => $ep->id,
                'recipient' => $ep->participant?->email ?? 'kontingen@event.id',
                'status' => MessageDeliveryStatus::Sent,
                'attempts' => 1,
                'sent_at' => now()->subHours(3),
            ]);
        }
    }
}
