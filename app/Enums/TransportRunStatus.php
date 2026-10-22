<?php

declare(strict_types=1);

namespace App\Enums;

enum TransportRunStatus: string
{
    case Scheduled = 'scheduled';
    case Boarding = 'boarding';
    case Departed = 'departed';
    case Arrived = 'arrived';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Scheduled => 'Scheduled',
            self::Boarding => 'Boarding',
            self::Departed => 'Departed',
            self::Arrived => 'Arrived',
            self::Cancelled => 'Cancelled',
        };
    }
}
