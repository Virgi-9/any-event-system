<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Staff\CreateStaffUserAction;
use App\Models\Event;
use App\Models\Role;
use App\Models\User;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    public function index(): Response
    {
        $users = User::with(['staffAssignments.role', 'staffAssignments.event'])
            ->latest()
            ->get()
            ->map(fn (User $u) => [
                'id' => (string) $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'createdAt' => $u->created_at?->format('d M Y'),
                'assignments' => $u->staffAssignments->map(fn ($sa) => [
                    'id' => (string) $sa->id,
                    'roleName' => $sa->role?->name ?? 'Staff',
                    'roleSlug' => $sa->role?->slug ?? 'staff',
                    'eventName' => $sa->event?->name ?? 'System-Wide',
                    'scopeKey' => $sa->scope_key,
                    'active' => (bool) $sa->active,
                ]),
            ]);

        $roles = Role::orderBy('name')->get(['id', 'name', 'slug', 'description']);
        $events = Event::orderBy('name')->get(['id', 'name', 'slug', 'status']);

        return Inertia::render('Staff/Index', [
            'staffList' => $users,
            'availableRoles' => $roles,
            'availableEvents' => $events,
        ]);
    }

    public function store(Request $request, CreateStaffUserAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:6',
            'role_id' => 'nullable|exists:roles,id',
            'event_id' => 'nullable|exists:events,id',
        ]);

        try {
            $action->execute($validated, $request->user());

            return back()->with('success', 'User staff baru berhasil dibuat.');
        } catch (DomainException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => "required|email|max:255|unique:users,email,{$user->id}",
            'password' => 'nullable|string|min:6',
        ]);

        $updateData = [
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
        ];

        if (! empty($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $user->update($updateData);

        return back()->with('success', 'Data staff berhasil diperbarui.');
    }
}
