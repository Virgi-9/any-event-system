<?php

declare(strict_types=1);

namespace App\Enums;

enum AssetVisibility: string
{
    case Private = 'private';
    case Participant = 'participant';
    case Public = 'public';
}
