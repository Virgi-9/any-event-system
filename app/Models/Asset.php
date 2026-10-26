<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\AssetVisibility;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $event_id
 * @property string $path
 * @property AssetVisibility $visibility
 * @property string $purpose
 */
#[Fillable(['event_id', 'path', 'mime_type', 'size_bytes', 'visibility', 'purpose', 'uploaded_by', 'external_url', 'published_at'])]
class Asset extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'size_bytes' => 'integer',
            'visibility' => AssetVisibility::class,
            'published_at' => 'immutable_datetime',
        ];
    }
}
