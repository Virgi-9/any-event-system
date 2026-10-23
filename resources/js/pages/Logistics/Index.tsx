import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Sheet } from '@/components/ui/Sheet';
import { Dialog } from '@/components/ui/Dialog';
import { BaggageItem, RoomItem, TransportRunItem } from '@/mock/logistics';
import { useTranslation } from '@/lib/i18n';
import {
    Truck,
    Hotel,
    Luggage,
    Clock,
    MapPin,
    Plus,
    UserCheck,
    Send,
} from 'lucide-react';

type LogisticsTab = 'transport' | 'rooms' | 'baggage';

interface ParticipantOption {
    id: string;
    name: string;
    reference: string;
    organization?: string;
}

interface ShuttleRowItem {
    id: string;
    runCode: string;
    vehicle: string;
    driver: string;
    departureTime: string;
    capacity: number;
    bookedSeats: number;
    status: string;
    route: string;
}

interface RoomRowItem {
    id: string;
    hotelName: string;
    roomNumber: string;
    roomType: string;
    capacity: number;
    guestName: string;
    checkIn: string;
    checkOut: string;
    status: string;
}

interface LogisticsIndexProps {
    event?: { id: string; name: string } | null;
    rooms?: any[];
    transportRuns?: any[];
    baggageItems?: any[];
    participants?: ParticipantOption[];
}

export default function LogisticsIndex({
    event,
    rooms: propRooms = [],
    transportRuns: propShuttles = [],
    baggageItems: propBaggage = [],
    participants = [],
}: LogisticsIndexProps) {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<LogisticsTab>('transport');
    const [activeBaggage, setActiveBaggage] = useState<any | null>(null);

    // Modal state: Room Allocation
    const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
    const [selectedRoomId, setSelectedRoomId] = useState('');
    const [selectedParticipantId, setSelectedParticipantId] = useState('');
    const [checkInDate, setCheckInDate] = useState('2026-10-24');
    const [checkOutDate, setCheckOutDate] = useState('2026-10-26');
    const [roomNotes, setRoomNotes] = useState('');

    // Modal state: Baggage Registration
    const [isBaggageModalOpen, setIsBaggageModalOpen] = useState(false);
    const [baggageParticipantId, setBaggageParticipantId] = useState('');
    const [baggageTagCode, setBaggageTagCode] = useState('');
    const [baggageDesc, setBaggageDesc] = useState('1 Koper Atlit / Official');
    const [baggageLocation, setBaggageLocation] = useState('Main Lobby / Baggage Drop');

    // Movement update state
    const [nextLocation, setNextLocation] = useState('');
    const [nextStatus, setNextStatus] = useState('in_transit');

    const tabs: { id: LogisticsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
        { id: 'transport', label: t('logistics.tabTransport', '1. Transport Runs'), icon: Truck },
        { id: 'rooms', label: t('logistics.tabRooms', '2. Room Allocation'), icon: Hotel },
        { id: 'baggage', label: t('logistics.tabBaggage', '3. Baggage Tracking'), icon: Luggage },
    ];

    const shuttles: ShuttleRowItem[] = propShuttles.map((s) => ({
        id: String(s.id),
        runCode: s.route_name || `SHUTTLE-${s.id}`,
        vehicle: s.vehicle_name,
        driver: s.driver_name || 'Assigned Driver',
        departureTime: s.departure_time,
        capacity: s.capacity,
        bookedSeats: s.passengers ? s.passengers.length : 0,
        status: s.status,
        route: s.route_name,
    }));

    const rooms: RoomRowItem[] = propRooms.map((r) => ({
        id: String(r.id),
        hotelName: r.hotel_name,
        roomNumber: r.room_number,
        roomType: r.room_type,
        capacity: r.capacity,
        guestName: r.assignments?.[0]?.event_participant?.participant?.name || 'Unassigned',
        checkIn: r.assignments?.[0]?.check_in_date || '-',
        checkOut: r.assignments?.[0]?.check_out_date || '-',
        status: r.assignments && r.assignments.length > 0 ? 'occupied' : 'available',
    }));

    const baggageList = propBaggage.map((b) => ({
        id: String(b.id),
        tagCode: b.tag_code,
        guestName: b.event_participant?.participant?.name || 'Delegate',
        reference: b.event_participant?.registration_number || 'EP-1000',
        pieces: 1,
        status: b.status,
        currentLocation: b.movements?.[0]?.location || 'Main Storage',
        lastUpdated: b.updated_at || 'Just now',
        movements: b.movements || [],
    }));

    const handleAssignRoom = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRoomId || !selectedParticipantId) return;

        router.post('/logistics/assign-room', {
            room_id: selectedRoomId,
            event_participant_id: selectedParticipantId,
            check_in_date: checkInDate,
            check_out_date: checkOutDate,
            notes: roomNotes,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setIsRoomModalOpen(false);
                setSelectedParticipantId('');
                setRoomNotes('');
            },
        });
    };

    const handleStoreBaggage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!baggageParticipantId || !baggageTagCode.trim()) return;

        router.post('/logistics/baggage', {
            event_participant_id: baggageParticipantId,
            tag_code: baggageTagCode.trim(),
            description: baggageDesc,
            initial_location: baggageLocation,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setIsBaggageModalOpen(false);
                setBaggageTagCode('');
            },
        });
    };

    const handleLogMovement = (baggageId: string) => {
        if (!nextLocation.trim()) return;
        router.post(`/logistics/baggage/${baggageId}/movement`, {
            status: nextStatus,
            location: nextLocation.trim(),
            notes: 'Updated via operational desk',
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setActiveBaggage(null);
                setNextLocation('');
            },
        });
    };

    return (
        <AdminLayout>
            <Head title={t('logistics.title', 'Participant Logistics')} />

            <PageHeader
                title={t('logistics.title', 'Participant Logistics')}
                description={
                    event
                        ? `${event.name} · ${t('logistics.desc', 'Manage guest arrivals, ground transport vehicle runs, hotel accommodation, and baggage tracking.')}`
                        : t('logistics.desc', 'Manage guest arrivals, ground transport vehicle runs, hotel accommodation, and baggage tracking.')
                }
                breadcrumbs={[{ label: 'Operations' }, { label: 'Logistics' }]}
                action={
                    <div className="flex items-center gap-2">
                        {activeTab === 'rooms' && (
                            <Button variant="default" onClick={() => setIsRoomModalOpen(true)} className="gap-1.5">
                                <Plus className="h-4 w-4" />
                                Alokasi Kamar Peserta
                            </Button>
                        )}
                        {activeTab === 'baggage' && (
                            <Button variant="default" onClick={() => setIsBaggageModalOpen(true)} className="gap-1.5">
                                <Plus className="h-4 w-4" />
                                Daftarkan Bagasi Baru
                            </Button>
                        )}
                    </div>
                }
            />

            <div className="flex items-center gap-2 mb-6 border-b border-border pb-3 overflow-x-auto no-scrollbar">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 min-h-[44px] px-3.5 py-2 text-sm rounded-md font-medium transition-colors shrink-0 whitespace-nowrap ${
                                activeTab === tab.id
                                    ? 'bg-accent text-accent-foreground font-semibold'
                                    : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                            }`}
                        >
                            <Icon className="h-4 w-4" />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {activeTab === 'transport' && (
                <div className="space-y-4">
                    <Table minWidth="min-w-[700px]">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Run Code</TableHead>
                                <TableHead>Vehicle & Driver</TableHead>
                                <TableHead>Route & Schedule</TableHead>
                                <TableHead>Capacity</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {shuttles.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-32 text-center text-xs text-muted-foreground">
                                        Belum ada jadwal armada shuttle yang didaftarkan.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                shuttles.map((run) => (
                                    <TableRow key={run.id}>
                                        <TableCell className="font-mono text-xs font-semibold">{run.runCode}</TableCell>
                                        <TableCell>
                                            <div className="font-medium">{run.vehicle}</div>
                                            <div className="text-xs text-muted-foreground">{run.driver}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-xs font-medium flex items-center gap-1">
                                                <MapPin className="h-3 w-3 text-muted-foreground" />
                                                {run.route}
                                            </div>
                                            <div className="text-xs text-muted-foreground font-mono flex items-center gap-1 mt-0.5">
                                                <Clock className="h-3 w-3" />
                                                {run.departureTime}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-xs font-mono">
                                                {run.bookedSeats} / {run.capacity} seats
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={run.status === 'scheduled' ? 'neutral' : 'outline'}>
                                                {run.status}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}

            {activeTab === 'rooms' && (
                <div className="space-y-4">
                    <Table minWidth="min-w-[750px]">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Hotel / Venue</TableHead>
                                <TableHead>Room #</TableHead>
                                <TableHead>Type & Capacity</TableHead>
                                <TableHead>Assigned Guest</TableHead>
                                <TableHead>Check-In / Out</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rooms.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-32 text-center text-xs text-muted-foreground">
                                        Belum ada alokasi kamar hotel / penginapan yang terdaftar.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                rooms.map((room) => (
                                    <TableRow key={room.id}>
                                        <TableCell className="font-medium">{room.hotelName}</TableCell>
                                        <TableCell className="font-mono text-xs font-bold">{room.roomNumber}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {room.roomType} (max {room.capacity} pers)
                                        </TableCell>
                                        <TableCell className="font-medium text-xs">{room.guestName}</TableCell>
                                        <TableCell className="font-mono text-xs text-muted-foreground">
                                            {room.checkIn} → {room.checkOut}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={room.status === 'occupied' ? 'primary' : 'outline'}>
                                                {room.status}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}

            {activeTab === 'baggage' && (
                <div className="space-y-4">
                    <Table minWidth="min-w-[750px]">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tag Code</TableHead>
                                <TableHead>Guest & Reference</TableHead>
                                <TableHead>Pieces</TableHead>
                                <TableHead>Current Location</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {baggageList.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-32 text-center text-xs text-muted-foreground">
                                        Belum ada barang bagasi peserta yang tercatat di sistem.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                baggageList.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-mono text-xs font-bold">{item.tagCode}</TableCell>
                                        <TableCell>
                                            <div className="font-medium">{item.guestName}</div>
                                            <div className="text-xs text-muted-foreground font-mono">{item.reference}</div>
                                        </TableCell>
                                        <TableCell className="text-xs">{item.pieces} piece(s)</TableCell>
                                        <TableCell className="text-xs font-medium">{item.currentLocation}</TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    item.status === 'delivered'
                                                        ? 'primary'
                                                        : item.status === 'in_transit'
                                                        ? 'neutral'
                                                        : 'outline'
                                                }
                                            >
                                                {item.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 px-2 text-xs"
                                                onClick={() => setActiveBaggage(item)}
                                            >
                                                View Audit Trail
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>

                    <Sheet
                        open={!!activeBaggage}
                        onClose={() => setActiveBaggage(null)}
                        title="Baggage Audit Movement Trail"
                        description={`Tag: ${activeBaggage?.tagCode || ''}`}
                    >
                        {activeBaggage && (
                            <div className="space-y-4 pt-2 text-xs">
                                <div className="p-4 rounded-lg border border-border bg-card space-y-1">
                                    <p className="font-bold text-sm">{activeBaggage.guestName}</p>
                                    <p className="text-muted-foreground font-mono">Ref: {activeBaggage.reference}</p>
                                    <p className="text-muted-foreground">Location Saat Ini: <span className="font-semibold text-foreground">{activeBaggage.currentLocation}</span></p>
                                </div>
                                <div className="space-y-3">
                                    <p className="font-semibold text-foreground uppercase tracking-wider text-[10px]">
                                        Append-Only Log Trail:
                                    </p>
                                    <div className="border-l-2 border-border pl-3 space-y-3">
                                        {activeBaggage.movements && activeBaggage.movements.length > 0 ? (
                                            activeBaggage.movements.map((m: any, idx: number) => (
                                                <div key={idx} className="space-y-0.5">
                                                    <p className="font-medium text-foreground">Lokasi: {m.location} ({m.status})</p>
                                                    <p className="text-muted-foreground font-mono text-[10px]">{m.recorded_at || m.created_at}</p>
                                                    {m.notes && <p className="text-muted-foreground italic text-[11px]">{m.notes}</p>}
                                                </div>
                                            ))
                                        ) : (
                                            <div>
                                                <p className="font-medium text-foreground">Status: {activeBaggage.status}</p>
                                                <p className="text-muted-foreground font-mono text-[11px]">{activeBaggage.lastUpdated}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-border space-y-2">
                                    <p className="font-semibold text-foreground">Catat Pergerakan Baru:</p>
                                    <div className="space-y-2">
                                        <select
                                            value={nextStatus}
                                            onChange={(e) => setNextStatus(e.target.value)}
                                            className="w-full h-8 rounded border border-input bg-card px-2 text-xs text-foreground"
                                        >
                                            <option value="received">Received (Diterima)</option>
                                            <option value="in_transit">In Transit (Dalam Pengantaran)</option>
                                            <option value="delivered">Delivered (Tiba di Kamar)</option>
                                            <option value="claimed">Claimed (Diambil Pemilik)</option>
                                        </select>
                                        <Input
                                            placeholder="Lokasi Baru (mis: Kamar 201 / Hall)"
                                            value={nextLocation}
                                            onChange={(e) => setNextLocation(e.target.value)}
                                        />
                                        <Button
                                            size="sm"
                                            className="w-full justify-center gap-1.5"
                                            onClick={() => handleLogMovement(activeBaggage.id)}
                                        >
                                            <Send className="h-3.5 w-3.5" />
                                            Update Posisi Bagasi
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </Sheet>
                </div>
            )}

            {/* Modal: Room Allocation */}
            <Dialog
                open={isRoomModalOpen}
                onClose={() => setIsRoomModalOpen(false)}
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
                        <label className="text-xs font-semibold text-foreground">Catatan / Catatan Khusus</label>
                        <Input
                            placeholder="e.g. Delegasi resmi tim basket"
                            value={roomNotes}
                            onChange={(e) => setRoomNotes(e.target.value)}
                        />
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsRoomModalOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="default">
                            Simpan Alokasi Kamar
                        </Button>
                    </div>
                </form>
            </Dialog>

            {/* Modal: Baggage Registration */}
            <Dialog
                open={isBaggageModalOpen}
                onClose={() => setIsBaggageModalOpen(false)}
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
                        <Button type="button" variant="outline" onClick={() => setIsBaggageModalOpen(false)}>
                            Batal
                        </Button>
                        <Button type="submit" variant="default">
                            Daftarkan Bagasi
                        </Button>
                    </div>
                </form>
            </Dialog>
        </AdminLayout>
    );
}
