<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ReportExportStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $event_id
 * @property int $requested_by
 * @property string $kind
 * @property array<string, mixed> $filters
 * @property ReportExportStatus $status
 * @property string|null $path
 * @property CarbonImmutable|null $expires_at
 */
#[Fillable(['event_id', 'requested_by', 'kind', 'filters', 'status', 'path', 'expires_at', 'format', 'row_count', 'file_size_bytes', 'completed_at'])]
class ReportExport extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'filters' => 'array',
            'status' => ReportExportStatus::class,
            'expires_at' => 'immutable_datetime',
            'completed_at' => 'immutable_datetime',
        ];
    }
}
