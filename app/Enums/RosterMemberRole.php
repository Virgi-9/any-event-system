<?php

declare(strict_types=1);

namespace App\Enums;

enum RosterMemberRole: string
{
    case Captain = 'captain';
    case Member = 'member';
    case Substitute = 'substitute';
}
