import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { mockInvitedGuests, InvitedGuest } from '@/mock/registration';
import { useTranslation } from '@/lib/i18n';
import {
    Search,
    ShieldCheck,
    CheckCircle2,
    XCircle,
    UserCheck,
    Building2,
    Hotel,
    Bus,
    AlertCircle,
} from 'lucide-react';

interface RsvpActionBoxProps {
    onRsvpSuccess: (guest: InvitedGuest, status: 'accepted' | 'declined') => void;
}

export function RsvpActionBox({ onRsvpSuccess }: RsvpActionBoxProps) {
    const { t } = useTranslation();
    const [code, setCode] = useState('');
    const [guest, setGuest] = useState<InvitedGuest | null>(null);
    const [searched, setSearched] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setSearched(true);
        const query = code.trim().toUpperCase();
        const found = mockInvitedGuests.find(
            (g) => g.invitationCode.toUpperCase() === query || g.reference.toUpperCase() === query,
        );
        setGuest(found || null);
    };

    const handleAction = (status: 'accepted' | 'declined') => {
        if (!guest) return;
        setIsSubmitting(true);
        setTimeout(() => {
            setIsSubmitting(false);
            onRsvpSuccess(guest, status);
        }, 500);
    };

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader className="p-5">
                    <CardTitle className="text-base flex items-center gap-2">
                        <UserCheck className="h-5 w-5 text-foreground" />
                        {t('register.tabRsvp', 'Delegate RSVP Confirmation')}
                    </CardTitle>
                    <CardDescription className="text-xs">
                        Enter your personal invitation reference code to retrieve your VIP or Speaker reservation.
                    </CardDescription>

                    <form onSubmit={handleSearch} className="flex gap-2 pt-3">
                        <div className="relative flex-1">
                            <Input
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder={t(
                                    'register.rsvpCodePlaceholder',
                                    'e.g. INV-SPK-9921 or INV-VIP-8814',
                                )}
                                className="font-mono uppercase text-sm"
                            />
                        </div>
                        <Button type="submit" variant="default" className="gap-1.5 shrink-0">
                            <Search className="h-4 w-4" />
                            {t('register.checkCodeBtn', 'Look Up Invitation')}
                        </Button>
                    </form>
                </CardHeader>
            </Card>

            {searched && !guest && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 flex items-center gap-3 text-xs text-destructive">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <div>
                        <p className="font-semibold">Invitation Reference Not Found</p>
                        <p className="mt-0.5">
                            Please check your official email invitation. Valid demo codes: <code className="font-mono font-bold">INV-SPK-9921</code> or <code className="font-mono font-bold">INV-VIP-8814</code>.
                        </p>
                    </div>
                </div>
            )}

            {guest && (
                <Card className="border-border bg-card">
                    <CardContent className="p-5 space-y-4">
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-border/60">
                            <div>
                                <Badge variant="primary" className="mb-1 text-[10px]">
                                    {guest.category} Pass
                                </Badge>
                                <h4 className="text-base font-semibold text-foreground">
                                    {guest.name}
                                </h4>
                                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                    <Building2 className="h-3 w-3" />
                                    {guest.company}
                                </p>
                            </div>
                            <Badge variant="neutral" className="font-mono text-xs">
                                Ref: {guest.reference}
                            </Badge>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            {guest.roomAssigned && (
                                <div className="p-2.5 rounded-lg border border-border bg-secondary/60 flex items-center gap-2">
                                    <Hotel className="h-4 w-4 text-muted-foreground shrink-0" />
                                    <div>
                                        <p className="text-[10px] text-muted-foreground uppercase font-semibold">
                                            Hotel Accommodation
                                        </p>
                                        <p className="font-medium text-foreground">{guest.roomAssigned}</p>
                                    </div>
                                </div>
                            )}

                            {guest.shuttleRun && (
                                <div className="p-2.5 rounded-lg border border-border bg-secondary/60 flex items-center gap-2">
                                    <Bus className="h-4 w-4 text-muted-foreground shrink-0" />
                                    <div>
                                        <p className="text-[10px] text-muted-foreground uppercase font-semibold">
                                            Ground Transport
                                        </p>
                                        <p className="font-medium text-foreground">{guest.shuttleRun}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="rounded-lg border border-border bg-muted/40 p-3 flex items-start gap-2.5 text-xs text-muted-foreground">
                            <ShieldCheck className="h-4 w-4 shrink-0 text-foreground mt-0.5" />
                            <div>
                                <p className="font-semibold text-foreground">
                                    Explicit Action Required (PRD FR-R03)
                                </p>
                                <p className="mt-0.5">
                                    Antivirus email scanners are prevented from consuming or modifying your RSVP. Please submit your decision via the action buttons below.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                            <Button
                                variant="destructive"
                                size="lg"
                                onClick={() => handleAction('declined')}
                                disabled={isSubmitting}
                                className="w-full sm:w-auto gap-1.5"
                            >
                                <XCircle className="h-4 w-4" />
                                {t('register.declineRsvpBtn', 'Decline with Regret')}
                            </Button>

                            <Button
                                variant="default"
                                size="lg"
                                onClick={() => handleAction('accepted')}
                                isLoading={isSubmitting}
                                className="w-full sm:w-auto gap-1.5"
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                {t('register.confirmRsvpBtn', 'Confirm Attendance (Accept RSVP)')}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
