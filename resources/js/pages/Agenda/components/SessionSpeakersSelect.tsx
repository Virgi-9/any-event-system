import React from 'react';
import { Alert } from '@/components/ui/Alert';
import { Label } from '@/components/ui/FormField';
import { mockAvailableSpeakers } from '@/mock/agenda';
import { useTranslation } from '@/lib/i18n';
import { AlertTriangle, Check } from 'lucide-react';

interface SessionSpeakersSelectProps {
    selectedSpeakerIds: string[];
    onToggleSpeaker: (id: string) => void;
    hasSpeakerOverlap: boolean;
    speakers?: { id: string; name: string; organization?: string }[];
}

export function SessionSpeakersSelect({
    selectedSpeakerIds,
    onToggleSpeaker,
    hasSpeakerOverlap,
    speakers,
}: SessionSpeakersSelectProps) {
    const { t } = useTranslation();
    const list = speakers && speakers.length > 0 ? speakers : mockAvailableSpeakers;

    return (
        <div className="space-y-2">
            <div className="space-y-1.5">
                <Label>{t('agenda.speakersSelectLabel', 'Assigned Keynote Speakers')}</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {list.map((spk) => {
                        const isSelected = selectedSpeakerIds.includes(spk.id);
                        return (
                            <button
                                key={spk.id}
                                type="button"
                                onClick={() => onToggleSpeaker(spk.id)}
                                className={`flex items-center justify-between p-2 rounded-md border text-left text-xs transition-colors ${
                                    isSelected
                                        ? 'border-primary bg-primary/10 text-foreground font-medium'
                                        : 'border-border bg-card text-muted-foreground hover:bg-muted'
                                }`}
                            >
                                <div>
                                    <div className="font-semibold text-foreground">{spk.name}</div>
                                    <div className="text-[10px] text-muted-foreground">{spk.organization}</div>
                                </div>
                                {isSelected && <Check className="h-4 w-4 text-primary" />}
                            </button>
                        );
                    })}
                </div>
            </div>

            {hasSpeakerOverlap && (
                <Alert
                    variant="neutral"
                    title={t('agenda.overlapWarningTitle', 'Speaker Schedule Overlap Warning')}
                    icon={<AlertTriangle className="h-4 w-4 text-amber-500" />}
                >
                    {t(
                        'agenda.overlapWarningDesc',
                        'Selected speaker is already assigned to a concurrent breakout session. PRD allows reasoned operational override.',
                    )}
                </Alert>
            )}
        </div>
    );
}
