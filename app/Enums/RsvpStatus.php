<?php

declare(strict_types=1);

namespace App\Enums;

enum RsvpStatus: string
{
    case Pending = 'pending';
    case Attending = 'attending';
    case Declined = 'declined';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Pending',
            self::Attending => 'Attending',
            self::Declined => 'Declined',
        };
    }
}
