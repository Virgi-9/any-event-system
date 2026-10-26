<?php

declare(strict_types=1);

namespace App\Actions\Communications;

use Illuminate\Support\Facades\DB;

class PreviewCampaignRecipientsAction
{
    /**
     * @param  list<int>  $categoryIds
     * @return array{recipients: list<array{event_participant_id: int, recipient: string}>, missing: int, invalid: int}
     */
    public function execute(int $eventId, array $categoryIds): array
    {
        $participants = DB::table('event_participants')
            ->join('participants', 'participants.id', '=', 'event_participants.participant_id')
            ->where('event_participants.event_id', $eventId)
            ->where('event_participants.registration_status', '!=', 'cancelled')
            ->when($categoryIds !== [], fn ($query) => $query->whereIn('event_participants.category_id', $categoryIds))
            ->orderBy('event_participants.id')
            ->select('event_participants.id', 'participants.email')
            ->cursor();

        $recipients = [];
        $missing = 0;
        $invalid = 0;

        foreach ($participants as $participant) {
            $email = trim((string) $participant->email);

            if ($email === '') {
                $missing++;

                continue;
            }

            if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
                $invalid++;

                continue;
            }

            $recipients[] = [
                'event_participant_id' => (int) $participant->id,
                'recipient' => $email,
            ];
        }

        return compact('recipients', 'missing', 'invalid');
    }
}
