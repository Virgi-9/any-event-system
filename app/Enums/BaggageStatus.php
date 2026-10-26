<?php

declare(strict_types=1);

namespace App\Enums;

enum BaggageStatus: string
{
    case Registered = 'registered';
    case Received = 'received';
    case Loaded = 'loaded';
    case InTransit = 'in_transit';
    case Transferred = 'transferred';
    case Delivered = 'delivered';
    case Collected = 'collected';
    case Claimed = 'claimed';
    case Missing = 'missing';
    case Damaged = 'damaged';

    public function label(): string
    {
        return match ($this) {
            self::Registered => 'Registered',
            self::Received => 'Received at Desk',
            self::Loaded => 'Loaded',
            self::InTransit => 'In Transit',
            self::Transferred => 'Transferred',
            self::Delivered => 'Delivered to Room',
            self::Collected => 'Collected by Participant',
            self::Claimed => 'Claimed by Participant',
            self::Missing => 'Missing',
            self::Damaged => 'Damaged',
        };
    }
}
