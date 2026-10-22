<?php

declare(strict_types=1);

namespace App\Enums;

enum ImportRowStatus: string
{
    case Staged = 'staged';
    case Valid = 'valid';
    case Invalid = 'invalid';
    case Imported = 'imported';
    case Skipped = 'skipped';
    case Failed = 'failed';

    public function label(): string
    {
        return match ($this) {
            self::Staged => 'Staged',
            self::Valid => 'Valid',
            self::Invalid => 'Invalid',
            self::Imported => 'Imported',
            self::Skipped => 'Skipped',
            self::Failed => 'Failed',
        };
    }
}
