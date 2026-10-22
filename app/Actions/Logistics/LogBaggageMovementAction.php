<?php

declare(strict_types=1);

namespace App\Actions\Logistics;

use App\Enums\BaggageStatus;
use App\Models\BaggageItem;
use App\Models\BaggageMovement;
use App\Models\User;

class LogBaggageMovementAction
{
    /**
     * Records append-only movement trail and updates the baggage item status.
     */
    public function execute(BaggageItem $baggage, BaggageStatus $newStatus, string $location, User $logger, ?string $notes = null): BaggageMovement
    {
        $movement = BaggageMovement::create([
            'baggage_item_id' => $baggage->id,
            'logged_by' => $logger->id,
            'status' => $newStatus,
            'location' => $location,
            'notes' => $notes,
            'recorded_at' => now(),
        ]);

        $baggage->update([
            'status' => $newStatus,
        ]);

        return $movement;
    }
}
