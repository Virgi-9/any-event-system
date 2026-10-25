<?php

declare(strict_types=1);

namespace App\Enums;

enum ScanResultStatus: string
{
    case Accepted = 'accepted';
    case AlreadyCheckedIn = 'already_checked_in';
    case Cancelled = 'cancelled';
    case WrongLocation = 'wrong_location';
    case Revoked = 'revoked';
    case OutsideWindow = 'outside_window';
    case InvalidPass = 'invalid_pass';
    case Unverified = 'unverified';
    case PermissionDenied = 'permission_denied';

    public function isSuccess(): bool
    {
        return $this === self::Accepted;
    }

    public function message(): string
    {
        return match ($this) {
            self::Accepted => 'Check-in successful',
            self::AlreadyCheckedIn => 'Pass has already been checked in',
            self::Cancelled => 'Registration or pass has been cancelled',
            self::WrongLocation => 'Pass is not valid for this check-in point',
            self::Revoked => 'Pass has been revoked by administrators',
            self::OutsideWindow => 'Check-in window is not currently open',
            self::InvalidPass => 'Invalid or unrecognized pass QR code',
            self::Unverified => 'Verification required before entry',
            self::PermissionDenied => 'Scanner operator is not authorized for this event',
        };
    }
}
