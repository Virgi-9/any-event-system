<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Authorization\EventAuthorization;
use App\Models\Event;
use App\Models\RegistrationForm;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class RegistrationFormController extends Controller
{
    public function index(Event $event, Request $request): JsonResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, $event, 'events.manage');

        $forms = RegistrationForm::where('event_id', $event->id)
            ->withCount('responses')
            ->latest()
            ->get()
            ->map(fn (RegistrationForm $f) => [
                'id' => (string) $f->id,
                'name' => $f->name,
                'accessMode' => $f->access_mode,
                'version' => $f->version,
                'enabled' => (bool) $f->enabled,
                'fields' => $f->schema['fields'] ?? [],
                'responsesCount' => $f->responses_count,
                'opensAt' => $f->opens_at?->format('d M Y H:i'),
                'closesAt' => $f->closes_at?->format('d M Y H:i'),
            ]);

        return response()->json([
            'forms' => $forms,
        ]);
    }

    public function store(Event $event, Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, $event, 'events.manage');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'access_mode' => 'required|string|in:public,invitation',
            'fields' => 'nullable|array',
            'fields.*.key' => 'required|string|max:50',
            'fields.*.label' => 'required|string|max:100',
            'fields.*.type' => 'required|string|in:text,email,phone,select,textarea',
            'fields.*.required' => 'boolean',
        ]);

        $defaultFields = [
            ['key' => 'name', 'label' => 'Nama Lengkap', 'type' => 'text', 'required' => true],
            ['key' => 'email', 'label' => 'Alamat Email', 'type' => 'email', 'required' => true],
            ['key' => 'phone', 'label' => 'Nomor WhatsApp', 'type' => 'phone', 'required' => false],
            ['key' => 'organization', 'label' => 'Institusi / Instansi', 'type' => 'text', 'required' => false],
        ];

        RegistrationForm::create([
            'event_id' => $event->id,
            'name' => trim($validated['name']),
            'access_mode' => $validated['access_mode'],
            'schema' => [
                'fields' => ! empty($validated['fields']) ? $validated['fields'] : $defaultFields,
            ],
            'version' => 1,
            'enabled' => true,
        ]);

        return back()->with('success', 'Form pendaftaran berhasil dibuat.');
    }

    public function update(Event $event, RegistrationForm $form, Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, $event, 'events.manage');
        abort_unless((int) $form->event_id === (int) $event->id, 404);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'access_mode' => 'required|string|in:public,invitation',
            'fields' => 'required|array|min:1',
            'fields.*.key' => 'required|string|max:50',
            'fields.*.label' => 'required|string|max:100',
            'fields.*.type' => 'required|string|in:text,email,phone,select,textarea',
            'fields.*.required' => 'boolean',
        ]);

        $form->update([
            'name' => trim($validated['name']),
            'access_mode' => $validated['access_mode'],
            'schema' => [
                'fields' => $validated['fields'],
            ],
            'version' => $form->version + 1,
        ]);

        return back()->with('success', 'Formulir berhasil diperbarui ke versi '.$form->version.'.');
    }

    public function toggle(Event $event, RegistrationForm $form, Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);
        EventAuthorization::authorize($user, $event, 'events.manage');
        abort_unless((int) $form->event_id === (int) $event->id, 404);

        $form->update([
            'enabled' => ! $form->enabled,
        ]);

        $statusText = $form->enabled ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Formulir pendaftaran berhasil {$statusText}.");
    }
}
