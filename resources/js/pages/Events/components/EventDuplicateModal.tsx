import React, { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { EventItem } from '@/mock/events';
import { useTranslation } from '@/lib/i18n';
import { Copy, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface EventDuplicateModalProps {
    open: boolean;
    onClose: () => void;
    sourceEvent: EventItem | null;
    onConfirmDuplicate: (source: EventItem, newName: string, newSlug: string) => void;
}

export function EventDuplicateModal({
    open,
    onClose,
    sourceEvent,
    onConfirmDuplicate,
}: EventDuplicateModalProps) {
    const { t } = useTranslation();
    const [newName, setNewName] = useState('');
    const [newSlug, setNewSlug] = useState('');

    useEffect(() => {
        if (sourceEvent) {
            setNewName(`${sourceEvent.name} (Copy)`);
            setNewSlug(`${sourceEvent.slug}-copy`);
        }
    }, [sourceEvent, open]);

    if (!sourceEvent) return null;

    const handleDuplicate = () => {
        if (!newName.trim()) return;
        const finalSlug = newSlug.trim()
            ? newSlug.toLowerCase().replace(/[^a-z0-9-]/g, '-')
            : newName.toLowerCase().replace(/[^a-z0-9-]/g, '-');

        onConfirmDuplicate(sourceEvent, newName, finalSlug);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title={t('events.modalDupTitle', 'Clone Event Configuration Template')}
            description={t(
                'events.modalDupDesc',
                'Duplicate branding, module settings, and agenda format into a new event. PRD FR-E04 strictly excludes participants, passes, and scores.',
            )}
            maxWidth="md"
        >
            <div className="space-y-4 pt-2">
                <div className="p-3.5 rounded-lg border border-border bg-secondary/50 space-y-1">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {t('events.sourceEventLabel', 'Source Event Template')}
                    </span>
                    <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                        <Copy className="h-4 w-4 text-muted-foreground" />
                        {sourceEvent.name}
                    </p>
                    <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                        <span>Client: {sourceEvent.client}</span>
                        <span>•</span>
                        <span>Timezone: {sourceEvent.timezone}</span>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">
                            {t('events.newEventNameLabel', 'New Event Name')}
                        </label>
                        <Input
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder="e.g. Adaro-Alamtri Event 2027"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">
                            {t('events.newEventSlugLabel', 'New Event Slug')}
                        </label>
                        <Input
                            value={newSlug}
                            onChange={(e) => setNewSlug(e.target.value)}
                            placeholder="e.g. summit-2027"
                        />
                    </div>
                </div>

                <div className="rounded-lg border border-border/80 bg-muted/40 p-3 flex items-start gap-2.5 text-xs text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-foreground mt-0.5" />
                    <div>
                        <p className="font-semibold text-foreground">
                            Zero Participant Spillover (PRD FR-E04 & AC14)
                        </p>
                        <p className="mt-0.5">
                            {t(
                                'events.privacyGuarantee',
                                'Duplication copies branding, modules, categories, and competition formats. Participants, passes, guest access tokens, matches, scores, and baggage history are guaranteed cleared.',
                            )}
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button variant="default" onClick={handleDuplicate} className="gap-1.5">
                        <CheckCircle2 className="h-4 w-4" />
                        {t('events.confirmDuplicateBtn', 'Generate Event from Template')}
                    </Button>
                </div>
            </div>
        </Dialog>
    );
}
