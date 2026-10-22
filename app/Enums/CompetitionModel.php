<?php

declare(strict_types=1);

namespace App\Enums;

enum CompetitionModel: string
{
    case HeadToHead = 'head_to_head';
    case MultiEntrant = 'multi_entrant';
    case RankedPerformance = 'ranked_performance';
}
