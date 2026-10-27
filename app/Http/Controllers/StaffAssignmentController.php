<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Staff\AssignStaffToEventAction;
use App\Models\StaffAssignment;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class StaffAssignmentController extends Controller
{
    public function store(Request $request, AssignStaffToEventAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'role_id' => 'required|exists:roles,id',
            'event_id' => 'nullable|exists:events,id',
        ]);

        try {
            $action->execute($validated, $request->user());

            return back()->with('success', 'Penugasan peran staff berhasil disimpan.');
        } catch (DomainException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function destroy(StaffAssignment $assignment): RedirectResponse
    {
        $assignment->delete();

        return back()->with('success', 'Penugasan staff berhasil dicabut.');
    }
}
