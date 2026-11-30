<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Participants\Process5StepImportAction;
use App\Models\Event;
use App\Models\ImportBatch;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ParticipantImportController extends Controller
{
    public function create(): Response
    {
        $events = Event::select('id', 'name', 'slug')->get();

        return Inertia::render('Participants/ImportWizard', [
            'events' => $events,
        ]);
    }

    public function upload(Request $request, Process5StepImportAction $action): JsonResponse
    {
        $request->validate([
            'event_id' => 'required|exists:events,id',
            'file' => 'required|file|mimes:csv,txt,xlsx,json|max:10240',
        ]);

        $event = Event::findOrFail($request->input('event_id'));
        $user = $request->user();
        abort_unless($user instanceof User, 401, 'Unauthenticated');

        $batch = $action->createBatch($event, $user, $request->file('file'));

        return response()->json([
            'batch_id' => $batch->id,
            'status' => $batch->status->value,
            'file_name' => $batch->file_name,
        ]);
    }

    public function map(Request $request, ImportBatch $batch, Process5StepImportAction $action): JsonResponse
    {
        $validated = $request->validate([
            'mapping' => 'required|array',
            'rows' => 'required|array',
        ]);

        $batch = $action->saveMappingAndParse($batch, $validated['mapping'], $validated['rows']);

        return response()->json([
            'batch_id' => $batch->id,
            'valid_rows' => $batch->valid_rows,
            'invalid_rows' => $batch->invalid_rows,
            'status' => $batch->status->value,
        ]);
    }

    public function commit(ImportBatch $batch, Process5StepImportAction $action): JsonResponse
    {
        $batch = $action->commitBatch($batch);

        return response()->json([
            'batch_id' => $batch->id,
            'imported_rows' => $batch->imported_rows,
            'status' => $batch->status->value,
            'message' => 'Import batch successfully committed.',
        ]);
    }

    public function commitDirect(Request $request, Process5StepImportAction $action): JsonResponse
    {
        $validated = $request->validate([
            'event_id' => 'required|exists:events,id',
            'rows' => 'required|array',
        ]);

        $event = Event::findOrFail($validated['event_id']);
        $user = $request->user();
        abort_unless($user instanceof User, 401, 'Unauthenticated');

        $result = $action->commitDirectRows($event, $user, $validated['rows']);

        return response()->json([
            'success' => true,
            'imported_count' => $result['imported_count'],
            'message' => "Dataset successfully imported. {$result['imported_count']} attendees registered with issued QR passes.",
        ]);
    }
}
