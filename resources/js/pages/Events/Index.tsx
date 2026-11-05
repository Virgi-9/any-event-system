import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EventItem } from '@/mock/events';
import { EventCard } from './components/EventCard';
import { EventEditorModal } from './components/EventEditorModal';
import { EventDuplicateModal } from './components/EventDuplicateModal';
import { RegistrationFormDrawer } from './components/RegistrationFormDrawer';
import { useTranslation } from '@/lib/i18n';
import {
    Plus,
    Search,
    FolderKanban,
    Radio,
    CheckCircle2,
    Archive,
    Filter,
    CalendarPlus,
} from 'lucide-react';

interface EventsIndexProps {
    events?: EventItem[];
}

export default function EventsIndex({ events: initialEvents = [] }: EventsIndexProps) {
    const { t } = useTranslation();
    const [events, setEvents] = useState<EventItem[]>(initialEvents);

    useEffect(() => {
        setEvents(initialEvents || []);
    }, [initialEvents]);

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
    const [isDuplicateOpen, setIsDuplicateOpen] = useState(false);
    const [duplicatingEvent, setDuplicatingEvent] = useState<EventItem | null>(null);
    const [activeEventForForms, setActiveEventForForms] = useState<EventItem | null>(null);

    const liveCount = events.filter((e) => e.status === 'live').length;
    const readyCount = events.filter((e) => e.status === 'ready').length;
    const archivedCount = events.filter((e) => e.status === 'archived').length;

    const filteredEvents = events.filter((e) => {
        const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
        const matchesSearch =
            (e.name || '').toLowerCase().includes(search.toLowerCase()) ||
            (e.client || '').toLowerCase().includes(search.toLowerCase()) ||
            (e.slug || '').toLowerCase().includes(search.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const handleOpenCreate = () => { setEditingEvent(null); setIsEditorOpen(true); };
    const handleOpenEdit = (event: EventItem) => { setEditingEvent(event); setIsEditorOpen(true); };
    const handleOpenDuplicate = (event: EventItem) => { setDuplicatingEvent(event); setIsDuplicateOpen(true); };

    const handleSaveEvent = (saved: EventItem) => {
        // Backend sync via Inertia router
        if (editingEvent) {
            router.put(`/events/${editingEvent.id}`, {
                name: saved.name,
                client_name: saved.client || 'Alamtri Group',
                slug: saved.slug,
                description: saved.description,
                location: saved.venueName,
                start_date: saved.startsAt || new Date().toISOString(),
                end_date: saved.endsAt || new Date(Date.now() + 86400000 * 14).toISOString(),
                status: saved.status,
                modules: saved.modules as unknown as Record<string, boolean>,
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    setIsEditorOpen(false);
                    setEditingEvent(null);
                },
            });
            return;
        }

        router.post('/events', {
            name: saved.name,
            client_name: saved.client || 'Alamtri Group',
            slug: saved.slug,
            description: saved.description,
            location: saved.venueName,
            start_date: saved.startsAt || new Date().toISOString(),
            end_date: saved.endsAt || new Date(Date.now() + 86400000 * 14).toISOString(),
            modules: saved.modules as unknown as Record<string, boolean>,
        }, {
            preserveScroll: true,
            onSuccess: () => setIsEditorOpen(false),
        });
    };

    const handleDeleteEvent = (event: EventItem) => {
        if (!confirm(`Hapus draft event "${event.name}" (${event.slug})?`)) {
            return;
        }
        router.delete(`/events/${event.id}`, {
            preserveScroll: true,
        });
    };

    const handleConfirmDuplicate = (source: EventItem, newName: string, newSlug: string) => {
        router.post(`/events/${source.id}/duplicate`, {
            name: newName,
            slug: newSlug,
        }, {
            preserveScroll: true,
            onSuccess: () => setIsDuplicateOpen(false),
        });
    };

    return (
        <AdminLayout>
            <Head title={t('events.pageTitle', 'Events Hub & Lifecycle')} />

            <div className="space-y-6">
                <PageHeader
                    title={t('events.pageTitle', 'Events Hub & Lifecycle')}
                    description={t(
                        'events.pageDesc',
                        'Manage organization events, monitor operational lifecycles, and clone templates without copying personal data.',
                    )}
                    action={
                        <Button
                            variant="default"
                            onClick={handleOpenCreate}
                            className="gap-2"
                        >
                            <Plus className="h-4 w-4" />
                            {t('events.actionCreate', 'Create New Event')}
                        </Button>
                    }
                />

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
                    <Card className="flex flex-col">
                        <CardContent className="p-3.5 sm:p-4 flex flex-col justify-center gap-1.5 flex-1">
                            <div className="flex items-center justify-between text-muted-foreground gap-1">
                                <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider truncate">
                                    {t('events.metricTotal', 'Total Events')}
                                </span>
                                <FolderKanban className="h-4 w-4 shrink-0" />
                            </div>
                            <p className="text-xl sm:text-2xl font-bold font-mono text-foreground">
                                {events.length}
                            </p>
                            <p className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
                                {t('events.metricTotalNote', 'Organizational registry')}
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="flex flex-col">
                        <CardContent className="p-3.5 sm:p-4 flex flex-col justify-center gap-1.5 flex-1">
                            <div className="flex items-center justify-between text-muted-foreground gap-1">
                                <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider truncate">
                                    {t('events.metricLive', 'Currently Live')}
                                </span>
                                <Radio className="h-4 w-4 text-foreground animate-pulse shrink-0" />
                            </div>
                            <p className="text-xl sm:text-2xl font-bold font-mono text-foreground">
                                {liveCount}
                            </p>
                            <p className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
                                {t('events.metricLiveNote', 'Active operations')}
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="flex flex-col">
                        <CardContent className="p-3.5 sm:p-4 flex flex-col justify-center gap-1.5 flex-1">
                            <div className="flex items-center justify-between text-muted-foreground gap-1">
                                <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider truncate">
                                    {t('events.metricReady', 'Ready for Launch')}
                                </span>
                                <CheckCircle2 className="h-4 w-4 shrink-0" />
                            </div>
                            <p className="text-xl sm:text-2xl font-bold font-mono text-foreground">
                                {readyCount}
                            </p>
                            <p className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
                                {t('events.metricReadyNote', 'Configurations validated')}
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="flex flex-col">
                        <CardContent className="p-3.5 sm:p-4 flex flex-col justify-center gap-1.5 flex-1">
                            <div className="flex items-center justify-between text-muted-foreground gap-1">
                                <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider truncate">
                                    {t('events.metricArchived', 'Archived Events')}
                                </span>
                                <Archive className="h-4 w-4 shrink-0" />
                            </div>
                            <p className="text-xl sm:text-2xl font-bold font-mono text-foreground">
                                {archivedCount}
                            </p>
                            <p className="text-[10px] sm:text-[11px] text-muted-foreground truncate">
                                {t('events.metricArchivedNote', 'Read-only audit state')}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder={t('events.searchPlaceholder', 'Search event name, client, or slug...')}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 h-9 text-xs sm:text-sm"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground hidden sm:block shrink-0" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full sm:w-auto min-h-[44px] sm:h-9 rounded-md border border-input bg-card px-3 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                            <option value="all">{t('events.filterAllStatus', 'All Lifecycles')}</option>
                            <option value="live">Live Only</option>
                            <option value="ready">Ready Only</option>
                            <option value="draft">Draft Only</option>
                            <option value="completed">Completed Only</option>
                            <option value="archived">Archived Only</option>
                        </select>
                    </div>
                </div>

                {filteredEvents.length === 0 ? (
                    <Card className="p-12 text-center border-dashed">
                        <div className="flex flex-col items-center justify-center max-w-md mx-auto space-y-3">
                            <div className="p-3 rounded-full bg-primary/10 text-primary">
                                <CalendarPlus className="h-8 w-8" />
                            </div>
                            <h3 className="text-lg font-bold text-foreground">Belum Ada Event Terdaftar</h3>
                            <p className="text-sm text-muted-foreground">
                                Mulai dengan mendaftarkan perusahaan (misal: <strong>Alamtri</strong>) dan event operasional pertama Anda.
                            </p>
                            <Button onClick={handleOpenCreate} className="gap-2 mt-2">
                                <Plus className="h-4 w-4" />
                                Buat Event Perusahaan Baru
                            </Button>
                        </div>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
                        {filteredEvents.map((evt) => (
                            <EventCard
                                key={evt.id}
                                event={evt}
                                onEdit={handleOpenEdit}
                                onDuplicate={handleOpenDuplicate}
                                onDelete={handleDeleteEvent}
                                onManageForms={(e) => setActiveEventForForms(e)}
                            />
                        ))}
                    </div>
                )}
            </div>

            <EventEditorModal
                open={isEditorOpen}
                onClose={() => setIsEditorOpen(false)}
                event={editingEvent}
                onSave={handleSaveEvent}
            />

            <EventDuplicateModal
                open={isDuplicateOpen}
                onClose={() => setIsDuplicateOpen(false)}
                sourceEvent={duplicatingEvent}
                onConfirmDuplicate={handleConfirmDuplicate}
            />

            <RegistrationFormDrawer
                isOpen={activeEventForForms !== null}
                onClose={() => setActiveEventForForms(null)}
                eventId={activeEventForForms?.id || null}
                eventName={activeEventForForms?.name || 'Event'}
            />
        </AdminLayout>
    );
}
