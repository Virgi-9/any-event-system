<?php

declare(strict_types=1);

namespace App\Actions\Communications;

use App\Enums\CampaignStatus;
use App\Enums\MessageDeliveryStatus;
use App\Models\MessageCampaign;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ApproveCampaignAction
{
    public function __construct(private readonly PreviewCampaignRecipientsAction $previewRecipients) {}

    /** @param list<int> $categoryIds */
    public function execute(MessageCampaign $campaign, int $approverUserId, array $categoryIds): MessageCampaign
    {
        return DB::transaction(function () use ($campaign, $approverUserId, $categoryIds): MessageCampaign {
            $lockedCampaign = MessageCampaign::query()->whereKey($campaign->getKey())->lockForUpdate()->firstOrFail();

            if ($lockedCampaign->status !== CampaignStatus::Draft || $lockedCampaign->channel !== 'email') {
                throw ValidationException::withMessages(['campaign' => 'Only a draft email campaign can be approved.']);
            }

            if (! DB::table('staff_assignments')
                ->where('event_id', $lockedCampaign->event_id)
                ->where('user_id', $approverUserId)
                ->where('active', true)
                ->exists()) {
                throw ValidationException::withMessages(['actor' => 'The approver is not assigned to this event.']);
            }

            if (trim((string) ($lockedCampaign->template['subject'] ?? '')) === ''
                || trim((string) ($lockedCampaign->template['body'] ?? '')) === '') {
                throw ValidationException::withMessages(['template' => 'An email subject and body are required.']);
            }

            $preview = $this->previewRecipients->execute($lockedCampaign->event_id, $categoryIds);

            if ($preview['recipients'] === []) {
                throw ValidationException::withMessages(['audience' => 'The selected audience has no valid email recipients.']);
            }

            $lockedCampaign->update([
                'audience_snapshot' => [
                    'category_ids' => $categoryIds,
                    'recipients' => $preview['recipients'],
                    'template' => $lockedCampaign->template,
                    'missing' => $preview['missing'],
                    'invalid' => $preview['invalid'],
                ],
                'approved_by' => $approverUserId,
                'status' => CampaignStatus::Approved,
            ]);

            foreach ($preview['recipients'] as $recipient) {
                $lockedCampaign->deliveries()->create([
                    'event_participant_id' => $recipient['event_participant_id'],
                    'recipient' => $recipient['recipient'],
                    'idempotency_key' => hash('sha256', $lockedCampaign->getKey().':'.$recipient['event_participant_id']),
                    'status' => MessageDeliveryStatus::Queued,
                    'attempts' => 0,
                ]);
            }

            return $lockedCampaign;
        });
    }
}
