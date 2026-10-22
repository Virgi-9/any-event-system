<?php

declare(strict_types=1);

namespace App\Enums;

enum CampaignStatus: string
{
    case Draft = 'draft';
    case Approved = 'approved';
    case Sending = 'sending';
    case Sent = 'sent';
    case Failed = 'failed';
}
