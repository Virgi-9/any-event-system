import React, { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { router } from '@inertiajs/react';
import { ParticipantOption } from '../types';

interface BaggageRegistrationModalProps {
    eventId: string;
    open: boolean;
    onClose: () => void;
    participants: ParticipantOption[];
}

export const BaggageRegistrationModal: React.FC<BaggageRegistrationModalProps> = ({
    eventId,
    open,
    onClose,
    participants,
}) => {
    const [baggageParticipantId, setBaggageParticipantId] = useState('');
    const [baggageTagCode, setBaggageTagCode] = useState('');
    const [baggageDesc, setBaggageDesc] = useState('1 Koper Atlit / Official');
    const [baggageLocation, setBaggageLocation] = useState('Main Lobby / Baggage Drop');

    const handleStoreBaggage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!baggageParticipantId || !baggageTagCode.trim()) return;

        router.post(
            `/events/${eventId}/logistics/baggage`,
            {
                event_participant_id: baggageParticipantId,
                tag_code: baggageTagCode.trim(),
                description: baggageDesc,
                initial_location: baggageLocation,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                    setBaggageTagCode('');
                },
            }
        );
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title="Pendaftaran Bagasi Peserta"
            description="Catat bagasi masuk untuk pengawalan dan logistik acara."
        >
            <form onSubmit={handleStoreBaggage} className="space-y-3 pt-2">
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Pemilik Bagasi (Peserta)</label>
                    <select
                        value={baggageParticipantId}
                        onChange={(e) => setBaggageParticipantId(e.target.value)}
                        className="w-full h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground"
                        required
                    >
                        <option value="">-- Pilih Peserta --</option>
                        {participants.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name} ({p.reference})
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Nomor Tag Bagasi (Unik)</label>
                    <Input
                        placeholder="e.g. BAGG-001"
                        value={baggageTagCode}
                        onChange={(e) => setBaggageTagCode(e.target.value)}
                        required
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Deskripsi Barang</label>
                    <Input
                        placeholder="e.g. 1 Koper Pakaian + Perlengkapan Pertandingan"
                        value={baggageDesc}
                        onChange={(e) => setBaggageDesc(e.target.value)}
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Lokasi Awal Drop</label>
                    <Input
                        placeholder="e.g. Main Lobby / Luggage Storage"
                        value={baggageLocation}
                        onChange={(e) => setBaggageLocation(e.target.value)}
                        required
                    />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Batal
                    </Button>
                    <Button type="submit" variant="default">
                        Daftarkan Bagasi
                    </Button>
                </div>
            </form>
        </Dialog>
    );
};
