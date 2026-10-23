import React, { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField, Label } from '@/components/ui/FormField';
import { FileCheck } from 'lucide-react';
import { router } from '@inertiajs/react';
import { useTranslation } from '@/lib/i18n';
import { KnockoutMatchItem } from '../types';

interface RefereeSignOffModalProps {
    open: boolean;
    onClose: () => void;
    confirmingMatch: KnockoutMatchItem | null;
}

export const RefereeSignOffModal: React.FC<RefereeSignOffModalProps> = ({
    open,
    onClose,
    confirmingMatch,
}) => {
    const { t } = useTranslation();
    const [reasonText, setReasonText] = useState(
        'Hasil pertandingan telah diverifikasi wasit lapangan dan ditandatangani kedua kapten tim.'
    );

    useEffect(() => {
        if (confirmingMatch) {
            setReasonText('Hasil pertandingan telah diverifikasi wasit lapangan dan ditandatangani kedua kapten tim.');
        }
    }, [confirmingMatch]);

    const handleConfirmResult = () => {
        if (!confirmingMatch || !reasonText.trim()) return;
        router.post(
            `/competitions/matches/${confirmingMatch.id}/confirm`,
            {
                reason: reasonText.trim(),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            }
        );
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title="Pengesahan Resmi Wasit (Referee Sign-Off)"
            description={
                confirmingMatch
                    ? `Verifikasi hasil ${confirmingMatch.reference} (${confirmingMatch.teamA} vs ${confirmingMatch.teamB})`
                    : ''
            }
        >
            <div className="space-y-4 pt-2">
                <div className="p-3 rounded-lg border border-primary/20 bg-primary/5 text-xs text-foreground space-y-1">
                    <p className="font-semibold">Aturan Pengesahan (Domain 06 PRD):</p>
                    <p className="text-muted-foreground">
                        Pengesahan ini mengunci skor pertandingan secara permanen di database transaksi, memajukan tim pemenang ke babak berikutnya, dan memperbarui klasemen.
                    </p>
                </div>

                <FormField>
                    <Label required>Catatan Verifikasi & Berita Acara Wasit</Label>
                    <Input
                        value={reasonText}
                        onChange={(e) => setReasonText(e.target.value)}
                        placeholder="e.g. Skor diverifikasi wasit utama dan disetujui kedua kapten tim."
                    />
                </FormField>

                <div className="flex justify-end gap-2 pt-2 border-t border-border">
                    <Button variant="ghost" onClick={onClose}>
                        {t('action.cancel', 'Batal')}
                    </Button>
                    <Button variant="default" onClick={handleConfirmResult}>
                        <FileCheck className="mr-2 h-4 w-4" />
                        Sahkan Hasil Resmi
                    </Button>
                </div>
            </div>
        </Dialog>
    );
};
