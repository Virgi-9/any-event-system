import React from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { router } from '@inertiajs/react';

interface Announcement {
    id: number;
    title: string;
    body: string;
    kind: string;
    status: string;
}

interface AnnouncementsPanelProps {
    event: { id: number; name: string };
    announcements: Announcement[];
    form: { title: string; body: string; kind: string };
    onFormChange: (form: { title: string; body: string; kind: string }) => void;
    onSubmit: (e: React.FormEvent) => void;
}

export function AnnouncementsPanel({ event, announcements, form, onFormChange, onSubmit }: AnnouncementsPanelProps) {
    return (
        <div className="space-y-4">
            <form onSubmit={onSubmit} className="space-y-2 rounded-lg border p-4">
                <h2 className="font-semibold">Buat pengumuman</h2>
                <Input
                    required
                    placeholder="Judul"
                    value={form.title}
                    onChange={(e) => onFormChange({ ...form, title: e.target.value })}
                />
                <textarea
                    required
                    className="w-full rounded border bg-card p-2 text-sm"
                    placeholder="Isi pengumuman"
                    value={form.body}
                    onChange={(e) => onFormChange({ ...form, body: e.target.value })}
                />
                <select
                    value={form.kind}
                    onChange={(e) => onFormChange({ ...form, kind: e.target.value })}
                    className="rounded border bg-card p-2 text-sm"
                >
                    <option value="general">Umum</option>
                    <option value="schedule_change">Perubahan jadwal (perlu persetujuan)</option>
                </select>
                <Button type="submit">Simpan</Button>
            </form>

            {announcements.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                    <div>
                        <strong>{item.title}</strong>
                        <p>{item.body}</p>
                        <small>{item.status}</small>
                    </div>
                    {item.kind === 'schedule_change' && item.status === 'draft' && (
                        <Button
                            size="sm"
                            onClick={() =>
                                router.post(
                                    `/events/${event.id}/communications/schedule-changes/${item.id}/approve`,
                                    {},
                                    { preserveScroll: true },
                                )
                            }
                        >
                            Setujui
                        </Button>
                    )}
                </div>
            ))}
        </div>
    );
}
