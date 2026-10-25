<?php

declare(strict_types=1);

namespace App\Actions\Core;

use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\Pass;
use DomainException;
use InvalidArgumentException;

class TransitionEventLifecycleAction
{
    /**
     * @throws InvalidArgumentException|DomainException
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

        // FR-E05: Ready requires relevant configuration checks
        if ($targetStatus === EventStatus::Ready) {
            $this->validateReadyRequirements($event);
        }

        // When archiving, business data is marked read-only and passes can be revoked if cancelling
        if ($targetStatus === EventStatus::Archived) {
            Pass::whereHas('eventParticipant', fn ($q) => $q->where('event_id', $event->id))
                ->update(['is_revoked' => true]);
        }

        $event->update(['status' => $targetStatus]);

        return $event;
    }

    private function validateReadyRequirements(Event $event): void
    {
        if (empty($event->name)) {
            throw new DomainException('Event name is required before transitioning to ready.');
        }

        if (! $event->start_date || ! $event->end_date) {
            throw new DomainException('Valid event start and end dates are required before transitioning to ready.');
        }

        if ($event->end_date->lt($event->start_date)) {
            throw new DomainException('End date cannot be earlier than start date.');
        }

        $hasActiveModule = $event->modules()->where('is_enabled', true)->exists();
        if (! $hasActiveModule) {
            throw new DomainException('At least one functional module must be enabled before transitioning to ready.');
        }
    }
}
