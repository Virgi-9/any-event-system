import React from 'react';
import { Link } from '@inertiajs/react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useTranslation } from '@/lib/i18n';
import { CheckCircle2, ArrowRight, QrCode, ShieldCheck, RotateCcw } from 'lucide-react';

interface RegistrationSuccessCardProps {
    type: 'registration' | 'rsvp';
    participantName: string;
    ticketName: string;
    reference: string;
    onReset: () => void;
}

export function RegistrationSuccessCard({
    type,
    participantName,
    ticketName,
    reference,
    onReset,
}: RegistrationSuccessCardProps) {
    const { t } = useTranslation();

    return (
        <Card className="border-border bg-card shadow-sm overflow-hidden text-center">
            <div className="h-2 bg-primary w-full" />
            <CardContent className="p-6 sm:p-8 space-y-5">
                <div className="h-14 w-14 rounded-full bg-primary/20 text-foreground flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-8 w-8 text-foreground" />
                </div>

                <div className="space-y-1.5">
                    <h3 className="text-xl sm:text-2xl font-bold text-foreground">
                        {type === 'registration'
                            ? t('register.successRegTitle', 'Registration Confirmed!')
                            : t('register.successRsvpTitle', 'RSVP Response Recorded!')}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
                        {type === 'registration'
                            ? t(
                                  'register.successRegDesc',
                                  'Your registration has been submitted successfully. Your digital pass credential has been generated.',
                              )
                            : t(
                                  'register.successRsvpDesc',
                                  'Thank you for confirming your attendance. Your room assignment and shuttle arrangements are active.',
                              )}
                    </p>
                </div>

                <div className="p-4 rounded-xl border border-border bg-secondary/60 max-w-sm mx-auto space-y-2 text-left">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">
                            Official Pass Holder
                        </span>
                        <Badge variant="primary" className="text-[10px]">
                            {ticketName}
                        </Badge>
                    </div>

                    <p className="text-base font-semibold text-foreground truncate">
                        {participantName}
                    </p>

                    <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs font-mono">
                        <span className="text-muted-foreground">Reference:</span>
                        <span className="text-foreground font-semibold">{reference}</span>
                    </div>
                </div>

                <div className="rounded-lg border border-border bg-muted/40 p-3 max-w-md mx-auto flex items-center gap-2.5 text-left text-xs text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-foreground" />
                    <span>
                        PRD FR-R03 Security: Your pass QR code is isolated and separate from portal tokens. Keep your reference safe.
                    </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <Link href="/portal" className="w-full sm:w-auto">
                        <Button variant="default" size="lg" className="w-full sm:w-auto gap-2">
                            <QrCode className="h-4 w-4" />
                            {t('register.openPortalBtn', 'Open Guest Digital Pass')}
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                    </Link>

                    <Button variant="secondary" size="lg" onClick={onReset} className="w-full sm:w-auto gap-2">
                        <RotateCcw className="h-4 w-4" />
                        Register Another
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
