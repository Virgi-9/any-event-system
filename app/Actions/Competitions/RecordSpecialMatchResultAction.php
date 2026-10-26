<?php

declare(strict_types=1);

namespace App\Actions\Competitions;

use App\Enums\CompetitionModel;
use App\Enums\MatchStatus;
use App\Enums\ResultSubmissionStatus;
use App\Models\CompetitionMatch;
use App\Models\CompetitionStage;
use App\Models\ResultSubmission;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RecordSpecialMatchResultAction
{
    public function execute(
        CompetitionMatch $match,
        int $officialUserId,
        int $expectedVersion,
        string $type,
        string $reason,
        ?int $winnerEntryId = null,
    ): ResultSubmission {
        if (! in_array($type, ['walkover', 'withdrawal', 'disqualification', 'postponed', 'abandoned'], true) || trim($reason) === '') {
            throw ValidationException::withMessages(['exception_type' => 'Pilih hasil khusus dan isi alasannya.']);
        }

        return DB::transaction(function () use ($match, $officialUserId, $expectedVersion, $type, $reason, $winnerEntryId): ResultSubmission {
            CompetitionStage::query()->whereKey($match->stage_id)->lockForUpdate()->firstOrFail();
            $locked = CompetitionMatch::query()->whereKey($match->getKey())->lockForUpdate()->firstOrFail();
            $competition = $locked->stage()->with('competition')->firstOrFail()->competition;
            if ($competition->model !== CompetitionModel::HeadToHead
                || ! $competition->officials()->where('user_id', $officialUserId)->exists()
                || $locked->version !== $expectedVersion
                || $locked->resultConfirmations()->whereNull('superseded_at')->exists()) {
                throw ValidationException::withMessages(['match' => 'Pertandingan berubah, sudah disahkan, atau petugas tidak berwenang.']);
            }
            $slotEntryIds = $locked->slots()->whereNotNull('entry_id')->pluck('entry_id')->map(fn ($id) => (int) $id)->all();
            $needsWinner = in_array($type, ['walkover', 'withdrawal', 'disqualification'], true);
            if (($needsWinner && (count($slotEntryIds) !== 2 || ! in_array($winnerEntryId, $slotEntryIds, true)))
                || (! $needsWinner && $winnerEntryId !== null)) {
                throw ValidationException::withMessages(['winner_entry_id' => 'Pemenang harus salah satu dari dua entri pertandingan.']);
            }
            $isTerminal = ! in_array($type, ['postponed', 'abandoned'], true);
            $submission = $locked->resultSubmissions()->create([
                'revision' => ((int) $locked->resultSubmissions()->max('revision')) + 1,
                'submitted_by_user_id' => $officialUserId,
                'status' => $isTerminal ? ResultSubmissionStatus::Submitted : ResultSubmissionStatus::Accepted,
                'configuration_version' => $competition->configuration_version,
                'exception_type' => $type,
                'exception_reason' => trim($reason),
                'exception_payload' => $needsWinner ? ['winner_entry_id' => $winnerEntryId] : [],
                'reviewed_by' => $isTerminal ? null : $officialUserId,
                'reviewed_at' => $isTerminal ? null : now('UTC'),
            ]);
            if ($type === 'postponed') {
                $locked->update(['status' => MatchStatus::Postponed, 'starts_at' => null, 'ends_at' => null, 'venue_id' => null, 'version' => $locked->version + 1]);
            } elseif ($type === 'abandoned') {
                $locked->update(['status' => MatchStatus::Abandoned, 'version' => $locked->version + 1]);
            } else {
                $locked->update(['version' => $locked->version + 1]);
            }

            return $submission;
        });
    }
}
