<?php

declare(strict_types=1);

namespace App\Enums;

enum MatchStatus: string
{
    case Scheduled = 'scheduled';
    case Ready = 'ready';
    case InProgress = 'in_progress';
    case Completed = 'completed';
    case Disputed = 'disputed';
    case Cancelled = 'cancelled';
}
