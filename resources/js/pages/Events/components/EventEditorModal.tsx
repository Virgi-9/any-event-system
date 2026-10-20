import React, { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EventItem, EventLifecycleStatus, EventModules } from '@/mock/events';
import { useTranslation } from '@/lib/i18n';
import { CheckCircle2 } from 'lucide-react';

interface EventEditorModalProps {
    open: boolean;
    onClose: () => void;
    event: EventItem | null;
    onSave: (event: EventItem) => void;
}

export function EventEditorModal({
    open,
    onClose,
    event,
    onSave,
}: EventEditorModalProps) {
    const { t } = useTranslation();
    const [name, setName] = useState('');
    const [slug, setSlug] = useState('');
    const [client, setClient] = useState('');
    const [venueName, setVenueName] = useState('');
    const [timezone, setTimezone] = useState('Asia/Jakarta (UTC+7)');
    const [status, setStatus] = useState<EventLifecycleStatus>('draft');
    const [modules, setModules] = useState<EventModules>({
        registration: true,
        onlineAccess: true,
        tournaments: true,
        logistics: true,
    });

    useEffect(() => {
        if (event) {
            setName(event.name);
            setSlug(event.slug);
            setClient(event.client);
            setVenueName(event.venueName);
            setTimezone(event.timezone);
            setStatus(event.status);
            setModules({ ...event.modules });
        } else {
            setName('');
            setSlug('');
            setClient('');
            setVenueName('');
            setTimezone('Asia/Jakarta (UTC+7)');
            setStatus('draft');
            setModules({
                registration: true,
                onlineAccess: false,
                tournaments: false,
                logistics: false,
            });
        }
    }, [event, open]);

    const handleSave = () => {
        if (!name.trim()) return;

        const generatedSlug = slug.trim()
            ? slug.toLowerCase().replace(/[^a-z0-9-]/g, '-')
            : name.toLowerCase().replace(/[^a-z0-9-]/g, '-');

        const savedEvent: EventItem = {
            id: event ? event.id : `evt_01j9b${Math.random().toString(36).substring(2, 8)}`,
            name,
            slug: generatedSlug,
            client: client || 'Internal Organization',
            venueName: venueName || 'Venue TBD',
            timezone,
            status,
            startsAt: event ? event.startsAt : new Date().toISOString(),
            endsAt: event ? event.endsAt : new Date().toISOString(),
            modules,
            participantCount: event ? event.participantCount : 0,
            description: event ? event.description : 'Operasional resmi platform event.',
        };

        onSave(savedEvent);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title={
                event
                    ? t('events.modalEditTitle', 'Edit Event Configuration')
                    : t('events.modalCreateTitle', 'Create Organization Event')
            }
            description={t(
                'events.modalDesc',
                'Set basic metadata, slug identifier, IANA timezone, and enable specific functional modules.',
            )}
            maxWidth="lg"
        >
            <div className="space-y-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1 sm:col-span-2">
                        <label className="text-xs font-semibold text-foreground">
                            {t('events.nameLabel', 'Event Official Name')}
                        </label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t('events.namePlaceholder', 'e.g. National Summit 2026')}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">
                            {t('events.slugLabel', 'URL Slug Identifier')}
                        </label>
                        <Input
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                            placeholder={t('events.slugPlaceholder', 'e.g. summit-2026')}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">
                            {t('events.clientOrgLabel', 'Client Organization')}
                        </label>
                        <Input
                            value={client}
                            onChange={(e) => setClient(e.target.value)}
                            placeholder={t('events.clientOrgPlaceholder', 'e.g. Acme Enterprise Group')}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">
                            {t('events.venueFormLabel', 'Venue Location')}
                        </label>
                        <Input
                            value={venueName}
                            onChange={(e) => setVenueName(e.target.value)}
                            placeholder="e.g. ICE BSD Hall 1-3"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">
                            {t('events.timezoneFormLabel', 'IANA Timezone Identifier')}
                        </label>
                        <select
                            value={timezone}
                            onChange={(e) => setTimezone(e.target.value)}
                            className="w-full h-9 rounded-md border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                            <option value="Asia/Jakarta (UTC+7)">Asia/Jakarta (WIB / UTC+7)</option>
                            <option value="Asia/Makassar (UTC+8)">Asia/Makassar (WITA / UTC+8)</option>
                            <option value="Asia/Jayapura (UTC+9)">Asia/Jayapura (WIT / UTC+9)</option>
                            <option value="Asia/Singapore (UTC+8)">Asia/Singapore (SGT / UTC+8)</option>
                            <option value="UTC">Universal Coordinated Time (UTC)</option>
                        </select>
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                        <label className="text-xs font-semibold text-foreground">
                            {t('events.statusFormLabel', 'Lifecycle State (FR-E01)')}
                        </label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value as EventLifecycleStatus)}
                            className="w-full h-9 rounded-md border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                            <option value="draft">Draft - Initial setup, scheduled dates incomplete</option>
                            <option value="ready">Ready - Configuration checked, launch authorized</option>
                            <option value="live">Live - Active operations & scanning underway</option>
                            <option value="completed">Completed - Event concluded, normal writes stopped</option>
                            <option value="archived">Archived - Read-only historical audit state</option>
                        </select>
                    </div>
                </div>

                <div className="pt-2 border-t border-border">
                    <p className="text-xs font-semibold text-foreground mb-2">
                        {t('events.modulesToggleLabel', 'Enable Modular Operational Features (FR-E02)')}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <label className="flex items-center gap-2 p-2.5 rounded-lg border border-border bg-card cursor-pointer hover:bg-secondary">
                            <input
                                type="checkbox"
                                checked={modules.registration}
                                onChange={(e) =>
                                    setModules((prev) => ({ ...prev, registration: e.target.checked }))
                                }
                                className="rounded border-border text-primary"
                            />
                            <span>{t('events.modRegistration', 'Participant Registration & Check-in')}</span>
                        </label>

                        <label className="flex items-center gap-2 p-2.5 rounded-lg border border-border bg-card cursor-pointer hover:bg-secondary">
                            <input
                                type="checkbox"
                                checked={modules.onlineAccess}
                                onChange={(e) =>
                                    setModules((prev) => ({ ...prev, onlineAccess: e.target.checked }))
                                }
                                className="rounded border-border text-primary"
                            />
                            <span>{t('events.modOnline', 'Online Sessions & Video Streaming')}</span>
                        </label>

                        <label className="flex items-center gap-2 p-2.5 rounded-lg border border-border bg-card cursor-pointer hover:bg-secondary">
                            <input
                                type="checkbox"
                                checked={modules.tournaments}
                                onChange={(e) =>
                                    setModules((prev) => ({ ...prev, tournaments: e.target.checked }))
                                }
                                className="rounded border-border text-primary"
                            />
                            <span>{t('events.modTournaments', 'Tournament Brackets & Scoring')}</span>
                        </label>

                        <label className="flex items-center gap-2 p-2.5 rounded-lg border border-border bg-card cursor-pointer hover:bg-secondary">
                            <input
                                type="checkbox"
                                checked={modules.logistics}
                                onChange={(e) =>
                                    setModules((prev) => ({ ...prev, logistics: e.target.checked }))
                                }
                                className="rounded border-border text-primary"
                            />
                            <span>{t('events.modLogistics', 'Ground Logistics, Hotel Rooms & Baggage')}</span>
                        </label>
                    </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t border-border">
                    <Button variant="secondary" onClick={onClose} className="w-full sm:w-auto">
                        Cancel
                    </Button>
                    <Button variant="default" onClick={handleSave} className="w-full sm:w-auto gap-1.5">
                        <CheckCircle2 className="h-4 w-4" />
                        {t('events.saveBtn', 'Save Event Configuration')}
                    </Button>
                </div>
            </div>
        </Dialog>
    );
}
