<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\BaggageStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BaggageMovement extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'status' => BaggageStatus::class,
            'recorded_at' => 'datetime',
        ];
    }

    public function baggageItem(): BelongsTo
    {
        return $this->belongsTo(BaggageItem::class);
    }

    public function logger(): BelongsTo
    {
        return $this->belongsTo(User::class, 'logged_by');
    }
}
