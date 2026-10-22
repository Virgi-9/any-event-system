<?php

declare(strict_types=1);

namespace App\Actions\Core;

use App\Enums\EventStatus;
use App\Models\Event;
use InvalidArgumentException;

class TransitionEventLifecycleAction
{
    /**
     * @throws InvalidArgumentException
     */
    public function execute(Event $event, EventStatus $targetStatus): Event
    {
        $current = $event->status;

        $isValid = match ($current) {
            EventStatus::Draft => in_array($targetStatus, [EventStatus::Ready, EventStatus::Archived], true),
            EventStatus::Ready => in_array($targetStatus, [EventStatus::Live, EventStatus::Draft], true),
            EventStatus::Live => in_array($targetStatus, [EventStatus::Completed], true),
            EventStatus::Completed => in_array($targetStatus, [EventStatus::Archived], true),
            EventStatus::Archived => in_array($targetStatus, [EventStatus::Draft, EventStatus::Ready], true),
        };

        if (! $isValid) {
            throw new InvalidArgumentException(
                "Invalid status transition from '{$current->value}' to '{$targetStatus->value}'."
            );
        }

        $event->update(['status' => $targetStatus]);

        return $event;
    }
}
