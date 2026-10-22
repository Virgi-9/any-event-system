<?php

declare(strict_types=1);

namespace App\Enums;

enum BaggageStatus: string
{
    case Received = 'received';
    case InTransit = 'in_transit';
    case Delivered = 'delivered';
    case Claimed = 'claimed';

    public function label(): string
    {
        return match ($this) {
            self::Received => 'Received at Desk',
            self::InTransit => 'In Transit',
            self::Delivered => 'Delivered to Room',
            self::Claimed => 'Claimed by Participant',
        };
    }
}
