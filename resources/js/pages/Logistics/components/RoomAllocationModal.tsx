import React, { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { router } from '@inertiajs/react';
import { ParticipantOption } from '../types';

interface RoomAllocationModalProps {
    eventId: string;
    open: boolean;
    onClose: () => void;
    propRooms: any[];
    participants: ParticipantOption[];
}

export const RoomAllocationModal: React.FC<RoomAllocationModalProps> = ({
    eventId,
    open,
    onClose,
    propRooms,
    participants,
}) => {
    const [selectedRoomId, setSelectedRoomId] = useState('');
    const [selectedParticipantId, setSelectedParticipantId] = useState('');
    const [checkInDate, setCheckInDate] = useState('2026-10-24');
    const [checkOutDate, setCheckOutDate] = useState('2026-10-26');
    const [roomNotes, setRoomNotes] = useState('');

    const handleAssignRoom = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRoomId || !selectedParticipantId) return;

        router.post(
            `/events/${eventId}/logistics/rooms/assign`,
            {
                room_id: selectedRoomId,
                event_participant_id: selectedParticipantId,
                check_in_date: checkInDate,
                check_out_date: checkOutDate,
                notes: roomNotes,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                    setSelectedParticipantId('');
                    setRoomNotes('');
                },
            }
        );
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title="Alokasi Kamar Peserta"
            description="Tetapkan peserta ke kamar hotel dengan pengecekan anti-overlap tanggal."
        >
            <form onSubmit={handleAssignRoom} className="space-y-3 pt-2">
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Pilih Kamar</label>
                    <select
                        value={selectedRoomId}
                        onChange={(e) => setSelectedRoomId(e.target.value)}
                        className="w-full h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground"
                        required
                    >
                        <option value="">-- Pilih Kamar Hotel --</option>
                        {propRooms.map((r: any) => (
                            <option key={r.id} value={r.id}>
                                {r.hotel_name} - Room {r.room_number} ({r.room_type}, Max {r.capacity} org)
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Pilih Peserta</label>
                    <select
                        value={selectedParticipantId}
                        onChange={(e) => setSelectedParticipantId(e.target.value)}
                        className="w-full h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground"
                        required
                    >
                        <option value="">-- Pilih Peserta Event --</option>
                        {participants.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name} ({p.reference}) {p.organization ? `· ${p.organization}` : ''}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">Check-in</label>
                        <Input
                            type="date"
                            value={checkInDate}
                            onChange={(e) => setCheckInDate(e.target.value)}
                            required
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-foreground">Check-out</label>
                        <Input
                            type="date"
                            value={checkOutDate}
                            onChange={(e) => setCheckOutDate(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-semibold text-foreground">Catatan Khusus</label>
                    <Input
                        placeholder="e.g. Delegasi resmi tim basket"
                        value={roomNotes}
                        onChange={(e) => setRoomNotes(e.target.value)}
                    />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Batal
                    </Button>
                    <Button type="submit" variant="default">
                        Simpan Alokasi Kamar
                    </Button>
                </div>
            </form>
        </Dialog>
    );
};
