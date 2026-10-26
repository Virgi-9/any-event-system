<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/** @property array{type: string, ids: list<int>} $audience */
#[Fillable(['event_id', 'title', 'body', 'audience', 'published_at', 'created_by', 'kind', 'status', 'approved_by'])]
class Announcement extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'audience' => 'array',
            'published_at' => 'immutable_datetime',
        ];
    }
}
