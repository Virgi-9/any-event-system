<?php

declare(strict_types=1);

namespace App\Enums;

enum AttendanceStatus: string
{
    case NotCheckedIn = 'not_checked_in';
    case CheckedIn = 'checked_in';
    case Partial = 'partial';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::NotCheckedIn => 'Not Checked In',
            self::CheckedIn => 'Checked In',
            self::Partial => 'Partial',
            self::Cancelled => 'Cancelled',
        };
    }
}
