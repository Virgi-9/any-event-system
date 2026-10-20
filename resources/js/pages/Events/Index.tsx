import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { mockEventsList, EventItem, EventLifecycleStatus } from '@/mock/events';
import { EventCard } from './components/EventCard';
import { EventEditorModal } from './components/EventEditorModal';
import { EventDuplicateModal } from './components/EventDuplicateModal';
import { useTranslation } from '@/lib/i18n';
import {
    Plus,
    Search,
    FolderKanban,
    Radio,
    CheckCircle2,
    Archive,
    Layers,
    Filter,
} from 'lucide-react';

export default function EventsIndex() {
    const { t } = useTranslation();
    const [events, setEvents] = useState<EventItem[]>(mockEventsList);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

    const [isDuplicateOpen, setIsDuplicateOpen] = useState(false);
    const [duplicatingEvent, setDuplicatingEvent] = useState<EventItem | null>(null);

    const liveCount = events.filter((e) => e.status === 'live').length;
    const readyCount = events.filter((e) => e.status === 'ready').length;
    const archivedCount = events.filter((e) => e.status === 'archived').length;

    const filteredEvents = events.filter((e) => {
        const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
        const matchesSearch =
            e.name.toLowerCase().includes(search.toLowerCase()) ||
            e.client.toLowerCase().includes(search.toLowerCase()) ||
            e.slug.toLowerCase().includes(search.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const handleOpenCreate = () => {
        setEditingEvent(null);
        setIsEditorOpen(true);
    };

    const handleOpenEdit = (event: EventItem) => {
        setEditingEvent(event);
        setIsEditorOpen(true);
    };

    const handleOpenDuplicate = (event: EventItem) => {
        setDuplicatingEvent(event);
        setIsDuplicateOpen(true);
    };

    const handleSaveEvent = (saved: EventItem) => {
        setEvents((prev) => {
            const exists = prev.some((e) => e.id === saved.id);
            if (exists) {
                return prev.map((e) => (e.id === saved.id ? saved : e));
            }
            return [saved, ...prev];
        });
    };

    const handleConfirmDuplicate = (source: EventItem, newName: string, newSlug: string) => {
        const cloned: EventItem = {
            id: `evt_01j9b${Math.random().toString(36).substring(2, 8)}`,
            name: newName,
            slug: newSlug,
            client: source.client,
            venueName: source.venueName,
            timezone: source.timezone,
            status: 'draft',
            startsAt: new Date().toISOString(),
            endsAt: new Date().toISOString(),
            modules: { ...source.modules },
            participantCount: 0,
            description: `Template cloned from ${source.name} (FR-E04 verified).`,
        };
        setEvents((prev) => [cloned, ...prev]);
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
                            className="w-full sm:w-auto h-9 rounded-md border border-input bg-card px-3 text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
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

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
                    {filteredEvents.map((evt) => (
                        <EventCard
                            key={evt.id}
                            event={evt}
                            onEdit={handleOpenEdit}
                            onDuplicate={handleOpenDuplicate}
                        />
                    ))}
                </div>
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
        </AdminLayout>
    );
}
