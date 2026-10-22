<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\CampaignStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $event_id
 * @property string $channel
 * @property array<string, mixed> $template
 * @property array<string, mixed>|null $audience_snapshot
 * @property CampaignStatus $status
 */
#[Fillable(['event_id', 'name', 'channel', 'template', 'audience_snapshot', 'status', 'scheduled_at', 'approved_by'])]
class MessageCampaign extends Model
{
    /** @return HasMany<MessageDelivery, $this> */
    public function deliveries(): HasMany
    {
        return $this->hasMany(MessageDelivery::class, 'campaign_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'template' => 'array',
            'audience_snapshot' => 'array',
            'status' => CampaignStatus::class,
            'scheduled_at' => 'immutable_datetime',
        ];
    }
}
