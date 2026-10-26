<?php

declare(strict_types=1);

namespace App\Actions\Logistics;

use App\Enums\BaggageStatus;
use App\Models\BaggageItem;
use App\Models\BaggageMovement;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class LogBaggageMovementAction
{
    /**
     * Records append-only movement trail and updates the baggage item status.
     */
    public function execute(BaggageItem $baggage, BaggageStatus $newStatus, string $location, User $logger, ?string $notes = null): BaggageMovement
    {
        if (trim($location) === '') {
            throw ValidationException::withMessages(['location' => 'A baggage location is required.']);
        }

        if (in_array($newStatus, [BaggageStatus::Missing, BaggageStatus::Damaged], true) && trim((string) $notes) === '') {
            throw ValidationException::withMessages(['notes' => 'A reason is required for missing or damaged baggage.']);
        }

        return DB::transaction(function () use ($baggage, $newStatus, $location, $logger, $notes): BaggageMovement {
            $lockedBaggage = BaggageItem::query()->whereKey($baggage->getKey())->lockForUpdate()->firstOrFail();

            $movement = BaggageMovement::query()->create([
                'baggage_item_id' => $lockedBaggage->getKey(),
                'logged_by' => $logger->getKey(),
                'status' => $newStatus,
                'location' => trim($location),
                'notes' => $notes,
                'recorded_at' => now('UTC'),
            ]);

            $lockedBaggage->update([
                'status' => $newStatus,
                'current_location' => trim($location),
            ]);

            return $movement;
        });
    }
}
