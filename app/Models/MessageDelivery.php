<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\MessageDeliveryStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $campaign_id
 * @property int $event_participant_id
 * @property string $recipient
 * @property MessageDeliveryStatus $status
 * @property int $attempts
 */
#[Fillable([
    'campaign_id',
    'event_participant_id',
    'recipient',
    'idempotency_key',
    'status',
    'provider_id',
    'attempts',
    'sent_at',
    'error',
])]
class MessageDelivery extends Model
{
    /** @return BelongsTo<MessageCampaign, $this> */
    public function campaign(): BelongsTo
    {
        return $this->belongsTo(MessageCampaign::class, 'campaign_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'status' => MessageDeliveryStatus::class,
            'attempts' => 'integer',
            'sent_at' => 'immutable_datetime',
        ];
    }
}
