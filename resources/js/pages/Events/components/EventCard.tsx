import React from 'react';
import { Link, router } from '@inertiajs/react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EventItem } from '@/mock/events';
import { useTranslation } from '@/lib/i18n';
import {
    Calendar,
    Globe,
    MapPin,
    Copy,
    Settings,
    ArrowUpRight,
    Users,
    CheckCircle2,
    Clock,
    Archive,
    Radio,
    Trash2,
    FileText,
} from 'lucide-react';

interface EventCardProps {
    event: EventItem;
    onEdit: (event: EventItem) => void;
    onDuplicate: (event: EventItem) => void;
    onDelete?: (event: EventItem) => void;
    onManageForms?: (event: EventItem) => void;
}

export function EventCard({ event, onEdit, onDuplicate, onDelete, onManageForms }: EventCardProps) {
    const { t } = useTranslation();

    const statusBadge = () => {
        switch (event.status) {
            case 'live':
                return (
                    <Badge variant="primary" icon={<Radio className="h-3 w-3 animate-pulse text-foreground" />}>
                        {t('events.statusLive', 'Live')}
                    </Badge>
                );
            case 'ready':
                return (
                    <Badge variant="secondary" icon={<CheckCircle2 className="h-3 w-3" />}>
                        {t('events.statusReady', 'Ready')}
                    </Badge>
                );
            case 'draft':
                return (
                    <Badge variant="outline" icon={<Clock className="h-3 w-3" />}>
                        {t('events.statusDraft', 'Draft')}
                    </Badge>
                );
            case 'completed':
                return (
                    <Badge variant="neutral" icon={<CheckCircle2 className="h-3 w-3" />}>
                        {t('events.statusCompleted', 'Completed')}
                    </Badge>
                );
            case 'archived':
            default:
                return (
                    <Badge variant="outline" icon={<Archive className="h-3 w-3" />}>
                        {t('events.statusArchived', 'Archived')}
                    </Badge>
                );
        }
    };

    return (
        <Card className="flex flex-col justify-between hover:border-border/80 transition-colors">
            <CardHeader className="p-5 pb-3">
                <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                            <CardTitle className="text-base">{event.name}</CardTitle>
                            {statusBadge()}
                        </div>
                        <p className="text-xs text-muted-foreground font-mono">
                            slug: /{event.slug}
                        </p>
                    </div>
                </div>

                <p className="text-xs text-muted-foreground line-clamp-2 mt-2">
                    {event.description}
                </p>

                <div className="grid grid-cols-2 gap-2 pt-3 text-xs border-t border-border/60 mt-3">
                    <div className="space-y-0.5">
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Globe className="h-3 w-3" />
                            {t('events.clientLabel', 'Client / Org:')}
                        </span>
                        <p className="font-medium text-foreground truncate">{event.client}</p>
                    </div>

                    <div className="space-y-0.5">
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {t('events.timezoneLabel', 'Timezone:')}
                        </span>
                        <p className="font-medium text-foreground font-mono truncate">{event.timezone}</p>
                    </div>

                    <div className="space-y-0.5">
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {t('events.venueLabel', 'Venue:')}
                        </span>
                        <p className="font-medium text-foreground truncate">{event.venueName}</p>
                    </div>

                    <div className="space-y-0.5">
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {t('events.participantsLabel', 'Participants:')}
                        </span>
                        <p className="font-medium text-foreground font-mono">
                            {event.participantCount.toLocaleString()}
                        </p>
                    </div>
                </div>

                <div className="pt-3">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                        {t('events.activeModules', 'Active Modules:')}
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {event.modules.registration && (
                            <span className="px-1.5 py-0.5 rounded border border-border bg-secondary text-[10px] text-secondary-foreground font-medium">
                                Registration
                            </span>
                        )}
                        {event.modules.onlineAccess && (
                            <span className="px-1.5 py-0.5 rounded border border-border bg-secondary text-[10px] text-secondary-foreground font-medium">
                                Online Track
                            </span>
                        )}
                        {event.modules.tournaments && (
                            <span className="px-1.5 py-0.5 rounded border border-border bg-secondary text-[10px] text-secondary-foreground font-medium">
                                Competitions
                            </span>
                        )}
                        {event.modules.logistics && (
                            <span className="px-1.5 py-0.5 rounded border border-border bg-secondary text-[10px] text-secondary-foreground font-medium">
                                Logistics
                            </span>
                        )}
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-border/40 flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] text-muted-foreground font-semibold">Publikasi:</span>
                        <button
                            type="button"
                            onClick={() => {
                                const isPub = ((event as any).publishedSections || []).includes('landing');
                                router.post(`/events/${event.id}/publish`, { section: 'landing', state: !isPub }, { preserveScroll: true });
                            }}
                            className={`px-2 py-0.5 rounded text-[10px] font-medium border transition-colors ${
                                ((event as any).publishedSections || []).includes('landing')
                                    ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
                                    : 'bg-muted text-muted-foreground border-border hover:bg-secondary'
                            }`}
                        >
                            Landing: {((event as any).publishedSections || []).includes('landing') ? 'ON' : 'OFF'}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                const isPub = ((event as any).publishedSections || []).includes('agenda');
                                router.post(`/events/${event.id}/publish`, { section: 'agenda', state: !isPub }, { preserveScroll: true });
                            }}
                            className={`px-2 py-0.5 rounded text-[10px] font-medium border transition-colors ${
                                ((event as any).publishedSections || []).includes('agenda')
                                    ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
                                    : 'bg-muted text-muted-foreground border-border hover:bg-secondary'
                            }`}
                        >
                            Agenda: {((event as any).publishedSections || []).includes('agenda') ? 'ON' : 'OFF'}
                        </button>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="p-4 sm:p-5 pt-3 border-t border-border/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
                    <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onDuplicate(event)}
                        className="min-h-[44px] sm:min-h-0 sm:h-8 px-3 text-xs gap-1 flex-1 sm:flex-initial"
                        title={t('events.actionDuplicate', 'Clone from Template')}
                    >
                        <Copy className="h-3.5 w-3.5" />
                        Clone
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onEdit(event)}
                        className="min-h-[44px] sm:min-h-0 sm:h-8 px-3 text-xs gap-1 flex-1 sm:flex-initial"
                    >
                        <Settings className="h-3.5 w-3.5" />
                        Config
                    </Button>
                    {onManageForms && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onManageForms(event)}
                            className="min-h-[44px] sm:min-h-0 sm:h-8 px-2.5 text-xs gap-1 flex-1 sm:flex-initial"
                            title="Kelola Formulir Pendaftaran"
                        >
                            <FileText className="h-3.5 w-3.5" />
                            Forms
                        </Button>
                    )}
                    {onDelete && event.participantCount === 0 && event.status === 'draft' && (
                        <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDelete(event)}
                            className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 sm:h-8 px-2 text-xs text-destructive hover:bg-destructive/10"
                            title="Hapus Event Draft"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                    )}
                </div>

                <Link href="/admin" className="w-full sm:w-auto">
                    <Button size="sm" variant="default" className="min-h-[44px] sm:min-h-0 sm:h-8 px-3 text-xs gap-1 w-full sm:w-auto justify-center">
                        {t('events.openDashboard', 'Open Operations')}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>
                </Link>
            </CardContent>
        </Card>
    );
}
