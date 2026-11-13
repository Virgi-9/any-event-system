import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ActivityItem, ActivityLocation, ActivityType } from '@/mock/agenda';
import { SessionCard } from './components/SessionCard';
import { SessionEditorModal } from './components/SessionEditorModal';
import { EnrollmentDrawer } from './components/EnrollmentDrawer';
import { useTranslation } from '@/lib/i18n';
import { router } from '@inertiajs/react';
import {
    Calendar,
    Plus,
    Search,
    MapPin,
    Video,
    Users,
    CheckCircle2,
    Clock,
} from 'lucide-react';

interface AgendaProps {
    event?: { id: number; name: string };
    events?: { id: number; name: string; slug: string; status: string }[];
    initialActivities?: ActivityItem[];
    availableSpeakers?: any[];
    availableParticipants?: { id: string; name: string; category: string; organization: string; reference?: string }[];
}

export default function AgendaIndex({
    event,
    events = [],
    initialActivities = [],
    availableSpeakers = [],
    availableParticipants = [],
}: AgendaProps) {
    const { t } = useTranslation();
    const [activities, setActivities] = useState<ActivityItem[]>(initialActivities);

    React.useEffect(() => {
        setActivities(initialActivities);
    }, [initialActivities]);
    const [selectedDay, setSelectedDay] = useState<1 | 2 | 3>(1);
    const [selectedLocation, setSelectedLocation] = useState<string>('all');
    const [selectedType, setSelectedType] = useState<string>('all');
    const [search, setSearch] = useState('');

    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingSession, setEditingSession] = useState<ActivityItem | null>(null);
    const [drawerSession, setDrawerSession] = useState<ActivityItem | null>(null);

    const filtered = activities.filter((act) => {
        const matchesDay = act.day === selectedDay;
        const matchesLocation = selectedLocation === 'all' || act.location === selectedLocation;
        const matchesType = selectedType === 'all' || act.type === selectedType;
        const matchesSearch =
            act.title.toLowerCase().includes(search.toLowerCase()) ||
            act.reference.toLowerCase().includes(search.toLowerCase()) ||
            act.speakers.some((s) => s.name.toLowerCase().includes(search.toLowerCase()));

        return matchesDay && matchesLocation && matchesType && matchesSearch;
    });

    const handleSaveSession = (saved: ActivityItem) => {
        router.post(
            '/agenda',
            {
                event_id: event?.id,
                title: saved.title,
                description: saved.description,
                venue: saved.location,
                speaker: saved.speakers?.[0]?.name ?? null,
                starts_at: `${saved.date} ${saved.startTime}:00`,
                ends_at: `${saved.date} ${saved.endTime}:00`,
                capacity: saved.capacity,
                is_online: saved.isOnline,
                stream_url: saved.streamUrl,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setActivities((prev) => {
                        const exists = prev.some((a) => a.id === saved.id);
                        if (exists) {
                            return prev.map((a) => (a.id === saved.id ? saved : a));
                        }
                        return [saved, ...prev];
                    });
                },
            }
        );
    };

    const totalHybrid = activities.filter((a) => a.isOnline).length;
    const totalEnrolled = activities.reduce((sum, a) => sum + a.enrolledCount, 0);

    return (
        <AdminLayout>
            <Head title={t('agenda.pageTitle', 'Agenda & Hybrid Sessions')} />

            <PageHeader
                title={t('agenda.pageTitle', 'Agenda & Hybrid Sessions')}
                description={t('agenda.pageDesc', 'Manage multi-track schedule timelines, speaker allocations, seat capacities, and secure hybrid video streaming.')}
                breadcrumbs={[{ label: 'Operations' }, { label: 'Agenda' }]}
                action={
                    <Button
                        variant="default"
                        onClick={() => {
                            setEditingSession(null);
                            setIsEditorOpen(true);
                        }}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        {t('agenda.actionCreate', 'Schedule Activity')}
                    </Button>
                }
            />

            {events && events.length > 0 && (
                <div className="flex items-center gap-3 mb-6 p-3 bg-muted/40 rounded-lg border border-border">
                    <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">
                        Pilih Event Target:
                    </span>
                    <select
                        aria-label="Pilih Event Target"
                        className="min-h-[44px] rounded-md border border-input bg-card px-3 text-xs font-medium text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={event?.id || ''}
                        onChange={(e) => {
                            router.get('/agenda', { event_id: e.target.value }, { preserveState: false });
                        }}
                    >
                        {events.map((ev) => (
                            <option key={ev.id} value={ev.id}>
                                {ev.name} ({ev.status})
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Metrics Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[
                    { title: t('agenda.metricSessions', 'Total Scheduled Sessions'), icon: Calendar, value: activities.length, note: 'Across event days' },
                    { title: t('agenda.metricEnrolled', 'Session Enrollments'), icon: Users, value: totalEnrolled.toLocaleString(), note: 'Pre-registered participants' },
                    { title: t('agenda.metricHybrid', 'Hybrid Online Streams'), icon: Video, value: totalHybrid, note: 'Encrypted stream tokens', iconColor: 'text-primary' },
                    { title: t('agenda.metricConflicts', 'Schedule Conflicts'), icon: CheckCircle2, value: '0', note: 'Speaker lock validated', color: 'text-emerald-600' },
                ].map((m, i) => (
                    <Card key={i}>
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{m.title}</CardTitle>
                            <m.icon className={`h-4 w-4 ${m.iconColor || 'text-muted-foreground'}`} />
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold font-mono ${m.color || 'text-foreground'}`}>{m.value}</div>
                            <p className="text-xs text-muted-foreground mt-1">{m.note}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Day Selector Tabs */}
            <div className="flex border-b border-border mb-6 overflow-x-auto no-scrollbar">
                {[
                    { day: 1 as const, label: 'Day 1 (16 Oct 2026)' },
                    { day: 2 as const, label: 'Day 2 (17 Oct 2026)' },
                    { day: 3 as const, label: 'Day 3 (18 Oct 2026)' },
                ].map((d) => (
                    <button
                        key={d.day}
                        type="button"
                        onClick={() => setSelectedDay(d.day)}
                        className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition-colors select-none shrink-0 whitespace-nowrap min-h-[44px] ${
                            selectedDay === d.day
                                ? 'border-primary text-foreground font-semibold'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <Clock className="h-4 w-4" />
                        {d.label}
                    </button>
                ))}
            </div>

            {/* Filter Toolbar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
                    <select
                        aria-label="Filter by venue stage"
                        className="min-h-[44px] sm:h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring w-full sm:w-auto"
                        value={selectedLocation}
                        onChange={(e) => setSelectedLocation(e.target.value)}
                    >
                        <option value="all">{t('agenda.allLocations', 'All Venues / Stages')}</option>
                        <option value="Main Stage">Main Stage</option>
                        <option value="Breakout Room A">Breakout Room A</option>
                        <option value="Breakout Room B">Breakout Room B</option>
                        <option value="Arena Stage">Arena Stage</option>
                        <option value="Virtual Track">Virtual Track</option>
                    </select>

                    <select
                        aria-label="Filter by activity format"
                        className="min-h-[44px] sm:h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring w-full sm:w-auto"
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                    >
                        <option value="all">{t('agenda.allTypes', 'All Activity Types')}</option>
                        <option value="keynote">Keynote</option>
                        <option value="workshop">Workshop</option>
                        <option value="panel">Panel</option>
                        <option value="tournament">Tournament</option>
                    </select>
                </div>

                <div className="relative w-full md:w-72">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder={t('agenda.searchPlaceholder', 'Search sessions or speakers...')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 min-h-[44px] sm:min-h-0"
                    />
                </div>
            </div>

            {/* Sessions Cards Grid */}
            {filtered.length === 0 ? (
                <Card className="py-12 text-center text-muted-foreground">
                    <Calendar className="h-8 w-8 mx-auto mb-2 text-muted-foreground/60" />
                    <p className="text-sm">{t('agenda.emptySessions', 'No scheduled activities found matching your filters.')}</p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((act) => (
                        <SessionCard
                            key={act.id}
                            session={act}
                            onEdit={(s) => {
                                setEditingSession(s);
                                setIsEditorOpen(true);
                            }}
                            onViewEnrollments={(s) => setDrawerSession(s)}
                        />
                    ))}
                </div>
            )}

            {/* Modals & Drawers */}
            <SessionEditorModal
                open={isEditorOpen}
                session={editingSession}
                availableSpeakers={availableSpeakers}
                onClose={() => setIsEditorOpen(false)}
                onSave={handleSaveSession}
            />

            <EnrollmentDrawer
                open={drawerSession !== null}
                session={drawerSession}
                availableParticipants={availableParticipants}
                onClose={() => setDrawerSession(null)}
            />
        </AdminLayout>
    );
}
