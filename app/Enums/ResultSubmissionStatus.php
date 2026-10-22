<?php

declare(strict_types=1);

namespace App\Enums;

enum ResultSubmissionStatus: string
{
    case Draft = 'draft';
    case Submitted = 'submitted';
    case Accepted = 'accepted';
    case Rejected = 'rejected';
}
