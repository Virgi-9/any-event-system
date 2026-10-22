import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ParticipantItem } from '@/mock/participants';
import { useTranslation } from '@/lib/i18n';
import { Check, ChevronRight } from 'lucide-react';

interface ParticipantMobileCardProps {
    item?: ParticipantItem;
    participant?: ParticipantItem;
    onSelect?: (item: ParticipantItem) => void;
    onViewPass?: (item: ParticipantItem) => void;
}

export function ParticipantMobileCard({
    item: propItem,
    participant: propParticipant,
    onSelect,
    onViewPass,
}: ParticipantMobileCardProps) {
    const { t } = useTranslation();
    const item = propItem || propParticipant;

    if (!item) {
        return null;
    }

    const handleClick = () => {
        if (onSelect) onSelect(item);
        else if (onViewPass) onViewPass(item);
    };

    return (
        <Card className="border border-border shadow-xs hover:border-border/80 transition-colors">
            <CardContent className="p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm text-foreground truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                            {item.organization || 'Individual Attendee'}
                        </p>
                    </div>
                    <Badge variant="secondary" className="shrink-0 text-xs">
                        {item.category}
                    </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs pt-1 border-t border-border/50">
                    <span className="font-mono text-[11px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded">
                        {item.reference}
                    </span>

                    <Badge
                        variant={
                            item.approvalStatus === 'approved'
                                ? 'primary'
                                : item.approvalStatus === 'pending'
                                ? 'secondary'
                                : 'destructive'
                        }
                        className="text-[11px]"
                    >
                        {item.approvalStatus}
                    </Badge>

                    <Badge
                        variant={
                            item.rsvpStatus === 'accepted'
                                ? 'neutral'
                                : item.rsvpStatus === 'pending'
                                ? 'outline'
                                : 'destructive'
                        }
                        className="text-[11px]"
                    >
                        RSVP: {item.rsvpStatus}
                    </Badge>

                    {item.checkedIn ? (
                        <Badge
                            variant="neutral"
                            icon={<Check className="h-3 w-3 text-foreground" />}
                            className="text-[11px]"
                        >
                            {t('status.checkedIn', 'Checked In')}
                        </Badge>
                    ) : (
                        <Badge variant="outline" className="text-[11px]">
                            {t('status.notArrived', 'Not Arrived')}
                        </Badge>
                    )}
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClick}
                    className="w-full min-h-[38px] justify-between text-xs font-medium mt-1"
                >
                    <span>{t('action.details', 'View Participant Details')}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
            </CardContent>
        </Card>
    );
}
