<?php

declare(strict_types=1);

namespace App\Actions\Communications;

use App\Enums\AssetVisibility;
use App\Models\Asset;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

class StoreEventAssetAction
{
    public function execute(
        int $eventId,
        int $staffUserId,
        UploadedFile $file,
        string $purpose,
        AssetVisibility $visibility,
    ): Asset {
        $mimeType = $file->getMimeType();
        $size = $file->getSize();

        if (! in_array($mimeType, ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'], true)
            || $size === false || $size < 1 || $size > 10 * 1024 * 1024) {
            throw ValidationException::withMessages(['file' => 'Only PDF and image files up to 10 MB are allowed.']);
        }

        if (trim($purpose) === '') {
            throw ValidationException::withMessages(['purpose' => 'An asset purpose is required.']);
        }

        if (in_array($purpose, ['evidence', 'import', 'report'], true) && $visibility !== AssetVisibility::Private) {
            throw ValidationException::withMessages(['visibility' => 'Evidence, imports, and reports must remain private.']);
        }

        if (! DB::table('staff_assignments')
            ->where('event_id', $eventId)
            ->where('user_id', $staffUserId)
            ->where('active', true)
            ->exists()) {
            throw ValidationException::withMessages(['actor' => 'The user is not assigned to this event.']);
        }

        $path = Storage::disk('local')->putFile('event-assets/'.$eventId, $file);

        if ($path === false) {
            throw ValidationException::withMessages(['file' => 'The asset could not be stored.']);
        }

        try {
            return Asset::query()->create([
                'event_id' => $eventId,
                'path' => $path,
                'mime_type' => $mimeType,
                'size_bytes' => $size,
                'visibility' => $visibility,
                'purpose' => trim($purpose),
                'uploaded_by' => $staffUserId,
            ]);
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($path);

            throw $exception;
        }
    }
}
