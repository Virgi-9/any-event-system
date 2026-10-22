<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\TransportRunStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TransportRun extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'status' => TransportRunStatus::class,
            'capacity' => 'integer',
            'departure_time' => 'datetime',
            'arrival_time' => 'datetime',
        ];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function passengers(): HasMany
    {
        return $this->hasMany(TransportPassenger::class);
    }
}
