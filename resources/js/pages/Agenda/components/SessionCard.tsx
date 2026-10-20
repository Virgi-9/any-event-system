import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ActivityItem } from '@/mock/agenda';
import { useTranslation } from '@/lib/i18n';
import {
    Clock,
    MapPin,
    Users,
    Video,
    Shield,
    AlertTriangle,
    UserCheck,
    Settings,
} from 'lucide-react';

interface SessionCardProps {
    session: ActivityItem;
    onEdit: (session: ActivityItem) => void;
    onViewEnrollments: (session: ActivityItem) => void;
}

export function SessionCard({ session, onEdit, onViewEnrollments }: SessionCardProps) {
    const { t } = useTranslation();
    const isFull = session.enrolledCount >= session.capacity;
    const capacityPercent = Math.min(100, Math.round((session.enrolledCount / session.capacity) * 100));

    return (
        <Card className="flex flex-col justify-between border border-border shadow-xs hover:border-border/80 transition-colors">
            <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-sm bg-muted text-foreground border border-border">
                            {session.startTime} - {session.endTime} WIB
                        </span>
                        <Badge variant="outline" className="text-[11px] uppercase tracking-wider font-mono">
                            {session.type}
                        </Badge>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs font-medium text-foreground">{session.location}</span>
                    </div>
                </div>

                <CardTitle className="text-base font-semibold text-foreground font-sans leading-snug">
                    {session.title}
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                    {session.description}
                </p>
            </CardHeader>

            <CardContent className="space-y-3.5 pt-0">
                {/* Speakers */}
                {session.speakers.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
                            {t('agenda.speakersLabel', 'Speakers:')}
                        </span>
                        {session.speakers.map((spk) => (
                            <span
                                key={spk.id}
                                className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-sm bg-card border border-border text-foreground"
                            >
                                {spk.name}
                                <span className="text-[10px] text-muted-foreground ml-1 font-normal">
                                    ({spk.organization})
                                </span>
                            </span>
                        ))}
                    </div>
                )}

                {/* Capacity Progress Bar */}
                <div className="space-y-1 rounded-md bg-muted/40 p-2.5 border border-border">
                    <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
                            <Users className="h-3.5 w-3.5" />
                            {t('agenda.capacityQuota', 'Attendee Quota')}
                        </span>
                        <span className="font-mono text-xs font-semibold text-foreground">
                            {session.enrolledCount} / {session.capacity}
                            {isFull && (
                                <span className="text-amber-500 font-normal ml-1">
                                    ({session.waitlistCount} {t('agenda.waitlisted', 'waitlisted')})
                                </span>
                            )}
                        </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-secondary overflow-hidden">
                        <div
                            className={`h-full transition-all rounded-full ${
                                isFull ? 'bg-amber-500' : 'bg-primary'
                            }`}
                            style={{ width: `${capacityPercent}%` }}
                        />
                    </div>
                    {isFull && (
                        <div className="flex items-center gap-1 text-[11px] text-amber-500 pt-0.5 font-medium">
                            <AlertTriangle className="h-3 w-3 shrink-0" />
                            <span>{t('agenda.capacityWarning', 'Maximum capacity reached. Overflow routed to waitlist.')}</span>
                        </div>
                    )}
                </div>

                {/* Online Hybrid Indicator */}
                {session.isOnline && (
                    <div className="flex items-center justify-between rounded-md bg-card p-2 border border-border text-xs">
                        <div className="flex items-center gap-2">
                            <Video className="h-3.5 w-3.5 text-primary" />
                            <span className="font-medium text-foreground">{t('agenda.hybridStream', 'Hybrid Stream')}</span>
                            {session.isEncryptedSecret && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-mono text-emerald-600 bg-emerald-500/10 px-1.5 py-0.2 rounded">
                                    <Shield className="h-2.5 w-2.5" /> Encrypted
                                </span>
                            )}
                        </div>
                        <span className="text-[11px] text-muted-foreground font-mono">
                            {session.attendanceMethod === 'self_checkin'
                                ? t('agenda.selfCheckin', 'Self-Checkin')
                                : t('agenda.staffVerified', 'Staff-Verified')}
                        </span>
                    </div>
                )}
            </CardContent>

            <CardFooter className="pt-2 border-t border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                <Button variant="ghost" size="sm" onClick={() => onViewEnrollments(session)} className="w-full sm:w-auto min-h-[38px] sm:min-h-0 justify-center">
                    <Users className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
                    {t('agenda.viewEnrollments', 'Enrollments')}
                </Button>
                <Button variant="outline" size="sm" onClick={() => onEdit(session)} className="w-full sm:w-auto min-h-[38px] sm:min-h-0 justify-center">
                    <Settings className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
                    {t('action.details', 'Edit Session')}
                </Button>
            </CardFooter>
        </Card>
    );
}
