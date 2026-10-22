<?php

declare(strict_types=1);

namespace App\Enums;

enum ImportBatchStatus: string
{
    case Uploaded = 'uploaded';
    case Mapping = 'mapping';
    case Validating = 'validating';
    case ReadyToCommit = 'ready_to_commit';
    case Processing = 'processing';
    case Completed = 'completed';
    case Failed = 'failed';

    public function label(): string
    {
        return match ($this) {
            self::Uploaded => 'Uploaded',
            self::Mapping => 'Mapping Columns',
            self::Validating => 'Validating Rows',
            self::ReadyToCommit => 'Ready To Commit',
            self::Processing => 'Processing Import',
            self::Completed => 'Completed',
            self::Failed => 'Failed',
        };
    }
}
