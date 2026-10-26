<?php

declare(strict_types=1);

namespace App\Actions\Communications;

use App\Enums\CampaignStatus;
use App\Jobs\SendCampaignDeliveryJob;
use App\Models\MessageCampaign;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DispatchCampaignAction
{
    public function execute(MessageCampaign $campaign, int $senderUserId): MessageCampaign
    {
        if (in_array(config('mail.default'), ['log', 'array'], true)) {
            throw ValidationException::withMessages(['mail' => 'Configure a real mail transport before sending.']);
        }

        return DB::transaction(function () use ($campaign, $senderUserId): MessageCampaign {
            $lockedCampaign = MessageCampaign::query()->whereKey($campaign->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedCampaign->status !== CampaignStatus::Approved) {
                throw ValidationException::withMessages(['campaign' => 'Only an approved campaign can be sent.']);
            }

            if ($lockedCampaign->audience_snapshot === null || ! $lockedCampaign->deliveries()->exists()) {
                throw ValidationException::withMessages(['campaign' => 'The campaign has no approved recipient snapshot.']);
            }

            if (! DB::table('staff_assignments')
                ->where('event_id', $lockedCampaign->event_id)
                ->where('user_id', $senderUserId)
                ->exists()) {
                throw ValidationException::withMessages(['actor' => 'The sender is not assigned to this event.']);
            }

            if (DB::table('events')->where('id', $lockedCampaign->event_id)
                ->whereIn('status', ['cancelled', 'archived'])->exists()) {
                throw ValidationException::withMessages(['event' => 'Campaign sending is paused for this event.']);
            }

            $lockedCampaign->update(['status' => CampaignStatus::Sending]);

            foreach ($lockedCampaign->deliveries()->select('id')->cursor() as $delivery) {
                SendCampaignDeliveryJob::dispatch((int) $delivery->getKey())->afterCommit();
            }

            return $lockedCampaign;
        });
    }
}
