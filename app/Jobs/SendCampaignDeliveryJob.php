<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Enums\CampaignStatus;
use App\Enums\MessageDeliveryStatus;
use App\Models\MessageCampaign;
use App\Models\MessageDelivery;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Throwable;

class SendCampaignDeliveryJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public function __construct(public readonly int $deliveryId) {}

    public function handle(): void
    {
        if (in_array(config('mail.default'), ['log', 'array'], true)) {
            MessageDelivery::query()->whereKey($this->deliveryId)
                ->where('status', MessageDeliveryStatus::Queued)
                ->update(['status' => MessageDeliveryStatus::Failed, 'error' => 'Real mail transport is not configured.']);
            $this->refreshCampaignStatus();

            return;
        }

        $delivery = DB::transaction(function (): ?MessageDelivery {
            $lockedDelivery = MessageDelivery::query()
                ->whereKey($this->deliveryId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedDelivery->status === MessageDeliveryStatus::Sending) {
                return null;
            }

            if ($lockedDelivery->status !== MessageDeliveryStatus::Queued) {
                return null;
            }

            $campaign = $lockedDelivery->campaign()->firstOrFail();

            if ($campaign->status !== CampaignStatus::Sending
                || DB::table('events')->where('id', $campaign->event_id)
                    ->whereIn('status', ['cancelled', 'archived'])->exists()) {
                $lockedDelivery->update([
                    'status' => MessageDeliveryStatus::Failed,
                    'error' => 'The campaign or event is no longer sendable.',
                ]);

                return null;
            }

            $lockedDelivery->update([
                'status' => MessageDeliveryStatus::Sending,
                'attempts' => $lockedDelivery->attempts + 1,
            ]);

            return $lockedDelivery->load('campaign');
        });

        if ($delivery === null) {
            $this->refreshCampaignStatus();

            return;
        }

        try {
            $approvedTemplate = $delivery->campaign->audience_snapshot['template'];

            Mail::raw(
                (string) $approvedTemplate['body'],
                fn ($message) => $message
                    ->to($delivery->recipient)
                    ->subject((string) $approvedTemplate['subject']),
            );

            $delivery->update([
                'status' => MessageDeliveryStatus::Sent,
                'sent_at' => now('UTC'),
                'error' => null,
            ]);
        } catch (Throwable) {
            $delivery->update([
                'status' => MessageDeliveryStatus::Unknown,
                'error' => 'Provider outcome is unknown; reconcile before retrying.',
            ]);
        }

        $this->refreshCampaignStatus();
    }

    private function refreshCampaignStatus(): void
    {
        $delivery = MessageDelivery::query()->findOrFail($this->deliveryId);

        DB::transaction(function () use ($delivery): void {
            $campaign = MessageCampaign::query()
                ->whereKey($delivery->campaign_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($campaign->status !== CampaignStatus::Sending
                || $campaign->deliveries()->whereIn('status', [MessageDeliveryStatus::Queued, MessageDeliveryStatus::Sending])->exists()) {
                return;
            }

            $hasUnreconciledDeliveries = $campaign->deliveries()
                ->whereIn('status', [MessageDeliveryStatus::Unknown, MessageDeliveryStatus::Failed])
                ->exists();

            $campaign->update(['status' => $hasUnreconciledDeliveries ? CampaignStatus::Failed : CampaignStatus::Sent]);
        });
    }

    public function failed(?Throwable $exception): void
    {
        MessageDelivery::query()
            ->whereKey($this->deliveryId)
            ->where('status', MessageDeliveryStatus::Sending)
            ->update([
                'status' => MessageDeliveryStatus::Unknown,
                'error' => 'Worker stopped with an unknown delivery outcome; reconcile before retrying.',
            ]);

        $this->refreshCampaignStatus();
    }
}
