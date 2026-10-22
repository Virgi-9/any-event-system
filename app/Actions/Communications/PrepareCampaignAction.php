<?php

declare(strict_types=1);

namespace App\Actions\Communications;

use App\Enums\CampaignStatus;
use App\Models\MessageCampaign;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PrepareCampaignAction
{
    public function execute(int $eventId, int $staffUserId, string $name, string $subject, string $body): MessageCampaign
    {
        if (trim($name) === '' || trim($subject) === '' || trim($body) === '') {
            throw ValidationException::withMessages(['campaign' => 'Name, subject, and message body are required.']);
        }

        if (! DB::table('staff_assignments')
            ->where('event_id', $eventId)
            ->where('user_id', $staffUserId)
            ->where('active', true)
            ->exists()) {
            throw ValidationException::withMessages(['actor' => 'The user is not assigned to this event.']);
        }

        return MessageCampaign::query()->create([
            'event_id' => $eventId,
            'name' => trim($name),
            'channel' => 'email',
            'template' => ['subject' => trim($subject), 'body' => trim($body)],
            'status' => CampaignStatus::Draft,
        ]);
    }
}
