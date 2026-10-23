import React from 'react';
import { Sheet } from '@/components/ui/Sheet';
import { Badge } from '@/components/ui/Badge';
import { ParticipantItem } from '@/mock/participants';
import { useTranslation } from '@/lib/i18n';
import { QrCode, Mail, Phone, Building2 } from 'lucide-react';

interface ParticipantDetailSheetProps {
    guest: ParticipantItem | null;
    onClose: () => void;
}

export function ParticipantDetailSheet({ guest, onClose }: ParticipantDetailSheetProps) {
    const { t } = useTranslation();

    return (
        <Sheet
            open={!!guest}
            onClose={onClose}
            title={t('participants.sheetTitle', 'Event Pass Credential')}
            description={`Reference: ${guest?.reference || ''}`}
        >
            {guest && (
                <div className="space-y-6 pt-2">
                    <div className="p-5 rounded-xl border border-border bg-card flex flex-col items-center text-center space-y-3">
                        <div className="w-40 h-40 bg-white p-3 rounded-lg border border-border flex flex-col items-center justify-center">
                            <QrCode className="w-32 h-32 text-black" />
                            <span className="text-[10px] font-mono text-gray-700 tracking-wider">
                                {guest.reference}
                            </span>
                        </div>
                        <div>
                            <p className="font-bold text-base">{guest.name}</p>
                            <p className="text-xs text-muted-foreground">{guest.organization || 'Independent Delegate'}</p>
                        </div>
                        <div className="flex gap-1.5 flex-wrap justify-center">
                            <Badge variant="secondary">{guest.category}</Badge>
                            <Badge variant={guest.passStatus === 'active' ? 'primary' : 'outline'}>
                                Pass: {guest.passStatus.toUpperCase()}
                            </Badge>
                        </div>
                    </div>

                    <div className="space-y-3 text-xs">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="h-4 w-4 shrink-0" />
                            <span className="font-mono text-foreground">{guest.email || '-'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="h-4 w-4 shrink-0" />
                            <span className="font-mono text-foreground">{guest.phone || '-'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Building2 className="h-4 w-4 shrink-0" />
                            <span className="text-foreground">{guest.organization || '-'}</span>
                        </div>
                    </div>

                    <div className="pt-2">
                        <a
                            href={`/portal?token=${encodeURIComponent(guest.reference)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                        >
                            <QrCode className="h-3.5 w-3.5" />
                            Buka E-Pass di Portal Peserta
                        </a>
                    </div>
                </div>
            )}
        </Sheet>
    );
}
