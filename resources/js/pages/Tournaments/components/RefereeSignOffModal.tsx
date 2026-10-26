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
    eventId: string;
    open: boolean;
    onClose: () => void;
    confirmingMatch: KnockoutMatchItem | null;
}

export const RefereeSignOffModal: React.FC<RefereeSignOffModalProps> = ({
    eventId,
    open,
    onClose,
    confirmingMatch,
}) => {
    const { t } = useTranslation();
    const [reasonText, setReasonText] = useState(
        'Hasil pertandingan telah diverifikasi wasit lapangan dan ditandatangani kedua kapten tim.'
    );
    const [specialResult, setSpecialResult] = useState('');
    const [winnerEntryId, setWinnerEntryId] = useState('');

    useEffect(() => {
        if (confirmingMatch) {
            setReasonText('Hasil pertandingan telah diverifikasi wasit lapangan dan ditandatangani kedua kapten tim.');
            setSpecialResult('');
            setWinnerEntryId('');
        }
    }, [confirmingMatch]);

    const handleConfirmResult = () => {
        if (!confirmingMatch || !reasonText.trim()) return;
        if (specialResult) {
            const needsWinner = ['walkover', 'withdrawal', 'disqualification'].includes(specialResult);
            if (needsWinner && !winnerEntryId) return;
            router.post(
                `/events/${eventId}/competitions/matches/${confirmingMatch.id}/special-result`,
                {
                    expected_version: confirmingMatch.version,
                    exception_type: specialResult,
                    reason: reasonText.trim(),
                    winner_entry_id: needsWinner ? Number(winnerEntryId) : null,
                },
                { preserveScroll: true, onSuccess: onClose },
            );

            return;
        }
        if (!confirmingMatch.submissionId || confirmingMatch.submissionStatus !== 'submitted') return;
        router.post(
            `/events/${eventId}/competitions/matches/${confirmingMatch.id}/submissions/${confirmingMatch.submissionId}/confirm`,
            {
                expected_version: confirmingMatch.version,
                reason: confirmingMatch.isConfirmed ? reasonText.trim() : null,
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
                        Pengesahan mencatat revisi resmi. Koreksi setelahnya membutuhkan alasan dan dapat tertahan bila pertandingan turunan sudah dimulai.
                    </p>
                </div>

                <FormField>
                    <Label>Jenis hasil</Label>
                    <select value={specialResult} onChange={(event) => setSpecialResult(event.target.value)} className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm">
                        <option value="">Hasil skor biasa</option>
                        <option value="walkover">Walkover</option>
                        <option value="withdrawal">Mengundurkan diri</option>
                        <option value="disqualification">Diskualifikasi</option>
                        <option value="postponed">Ditunda</option>
                        <option value="abandoned">Dihentikan</option>
                    </select>
                </FormField>

                {['walkover', 'withdrawal', 'disqualification'].includes(specialResult) && (
                    <FormField>
                        <Label required>Pemenang</Label>
                        <select required value={winnerEntryId} onChange={(event) => setWinnerEntryId(event.target.value)} className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm">
                            <option value="">Pilih pemenang</option>
                            {confirmingMatch?.entryAId && <option value={confirmingMatch.entryAId}>{confirmingMatch.teamA}</option>}
                            {confirmingMatch?.entryBId && <option value={confirmingMatch.entryBId}>{confirmingMatch.teamB}</option>}
                        </select>
                    </FormField>
                )}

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
                    <Button variant="default" onClick={handleConfirmResult} disabled={!specialResult && confirmingMatch?.submissionStatus !== 'submitted'}>
                        <FileCheck className="mr-2 h-4 w-4" />
                        {specialResult ? 'Catat Hasil Khusus' : 'Sahkan Hasil Resmi'}
                    </Button>
                </div>
            </div>
        </Dialog>
    );
};
