<?php

declare(strict_types=1);

namespace App\Enums;

enum CompetitionVisibility: string
{
    case Private = 'private';
    case Participant = 'participant';
    case Public = 'public';
}
