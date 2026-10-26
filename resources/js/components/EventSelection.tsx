import { Link } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';

interface EventSelectionProps {
    title: string;
    section: 'competitions' | 'logistics' | 'communications' | 'reports';
    events: { id: number | string; name: string }[];
}

export function EventSelection({ title, section, events }: EventSelectionProps) {
    return (
        <AdminLayout>
            <main className="max-w-3xl space-y-5 p-5">
                <h1 className="text-2xl font-semibold">{title}</h1>
                <p className="text-sm text-muted-foreground">Pilih event untuk melihat data dan mengelola bagian ini.</p>
                {events.length === 0 ? (
                    <p className="rounded-lg border p-4 text-sm">Belum ada event yang ditugaskan untuk akun ini.</p>
                ) : (
                    <div className="space-y-2">
                        {events.map((event) => (
                            <Link
                                key={event.id}
                                href={`/events/${event.id}/${section}`}
                                className="block rounded-lg border bg-card p-4 text-sm font-medium hover:bg-muted"
                            >
                                {event.name}
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </AdminLayout>
    );
}
