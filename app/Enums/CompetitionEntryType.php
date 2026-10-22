<?php

declare(strict_types=1);

namespace App\Enums;

enum CompetitionEntryType: string
{
    case Individual = 'individual';
    case Pair = 'pair';
    case Team = 'team';
}
