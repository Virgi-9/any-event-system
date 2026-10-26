<?php

declare(strict_types=1);

namespace App\Actions\Communications;

use App\Enums\AssetVisibility;
use App\Models\Asset;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DownloadEventAssetAction
{
    public function execute(Asset $asset, ?int $staffUserId = null, ?int $eventParticipantId = null): StreamedResponse
    {
        $currentAsset = Asset::query()->whereKey($asset->getKey())->firstOrFail();
        $isStaff = $staffUserId !== null && DB::table('staff_assignments')
            ->where('event_id', $currentAsset->event_id)
            ->where('user_id', $staffUserId)
            ->exists();
        $isParticipant = $eventParticipantId !== null && DB::table('event_participants')
            ->where('event_id', $currentAsset->event_id)
            ->where('id', $eventParticipantId)
            ->where('registration_status', '!=', 'cancelled')
            ->exists();
        $isSensitive = in_array($currentAsset->purpose, ['evidence', 'import', 'report'], true);
        $eventIsClosed = DB::table('events')
            ->where('id', $currentAsset->event_id)
            ->whereIn('status', ['cancelled', 'archived'])
            ->exists();

        if (! $isStaff && ($currentAsset->published_at === null || $eventIsClosed || $isSensitive || match ($currentAsset->visibility) {
            AssetVisibility::Private => true,
            AssetVisibility::Participant => ! $isParticipant,
            AssetVisibility::Public => false,
        })) {
            throw ValidationException::withMessages(['asset' => 'This asset is not available to the requester.']);
        }

        if ($currentAsset->path === null || ! Storage::disk('local')->exists($currentAsset->path)) {
            throw ValidationException::withMessages(['asset' => 'The asset file is unavailable.']);
        }

        return Storage::disk('local')->download(
            $currentAsset->path,
            'asset-'.$currentAsset->getKey(),
            ['Content-Type' => $currentAsset->mime_type, 'Cache-Control' => 'private, no-store'],
        );
    }
}
