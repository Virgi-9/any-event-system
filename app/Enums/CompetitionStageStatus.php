<?php

declare(strict_types=1);

namespace App\Enums;

enum CompetitionStageStatus: string
{
    case Draft = 'draft';
    case Ready = 'ready';
    case InProgress = 'in_progress';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
}
