import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/lib/i18n';
import { Truck, Hotel, Luggage, Plus, Plane } from 'lucide-react';
import {
    LogisticsTab,
    ParticipantOption,
    ShuttleRowItem,
    RoomRowItem,
    BaggageRowItem,
} from './types';
import { TransportTab } from './components/TransportTab';
import { RoomsTab } from './components/RoomsTab';
import { BaggageTab } from './components/BaggageTab';
import { BaggageAuditSheet } from './components/BaggageAuditSheet';
import { RoomAllocationModal } from './components/RoomAllocationModal';
import { BaggageRegistrationModal } from './components/BaggageRegistrationModal';
import { EventSelection } from '@/components/EventSelection';

interface LogisticsIndexProps {
    event?: { id: string; name: string } | null;
    availableEvents?: { id: number; name: string }[];
    rooms?: any[];
    transportRuns?: any[];
    baggageItems?: any[];
    participants?: ParticipantOption[];
    travelRecords?: any[];
}

export default function LogisticsIndex({
    event,
    availableEvents = [],
    rooms: propRooms = [],
    transportRuns: propShuttles = [],
    baggageItems: propBaggage = [],
    participants = [],
    travelRecords = [],
}: LogisticsIndexProps) {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<LogisticsTab>('transport');
    const [activeBaggage, setActiveBaggage] = useState<BaggageRowItem | null>(null);

    // Modal state
    const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
    const [isBaggageModalOpen, setIsBaggageModalOpen] = useState(false);

    // Baggage Movement update state
    const [nextLocation, setNextLocation] = useState('');
    const [nextStatus, setNextStatus] = useState('in_transit');
    const [runForm, setRunForm] = useState({ vehicle_name: '', origin: '', destination: '', departure_time: '', arrival_time: '', capacity: 1 });
    const [passengerRunId, setPassengerRunId] = useState('');
    const [passengerId, setPassengerId] = useState('');
    const [travelForm, setTravelForm] = useState({ event_participant_id: '', type: 'arrival', mode: 'flight', carrier_identifier: '', scheduled_at: '', status: 'scheduled', location: '' });

    const tabs: { id: LogisticsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
        { id: 'travel', label: 'Perjalanan', icon: Plane },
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

    const baggageList: BaggageRowItem[] = propBaggage.map((b) => ({
        id: String(b.id),
        tagCode: b.tag_code,
        guestName: b.event_participant?.participant?.name || 'Delegate',
        reference: b.event_participant?.registration_number || 'EP-1000',
        pieces: 1,
        status: b.status,
        currentLocation: b.current_location || '',
        lastUpdated: b.updated_at || '',
        movements: b.movements || [],
    }));

    const handleLogMovement = (baggageId: string) => {
        if (!nextLocation.trim()) return;
        if (!event) return;
        router.post(
            `/events/${event.id}/logistics/baggage/${baggageId}/movement`,
            {
                status: nextStatus,
                location: nextLocation.trim(),
                notes: '',
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setActiveBaggage(null);
                    setNextLocation('');
                },
            }
        );
    };

    const handleStoreRun = (formEvent: React.FormEvent) => {
        formEvent.preventDefault();
        if (!event) return;
        router.post(`/events/${event.id}/logistics/transport-runs`, runForm, { preserveScroll: true });
    };

    const handleAssignPassenger = (formEvent: React.FormEvent) => {
        formEvent.preventDefault();
        if (!event || !passengerRunId || !passengerId) return;
        router.post(`/events/${event.id}/logistics/transport-runs/${passengerRunId}/passengers`, { event_participant_id: passengerId }, { preserveScroll: true });
    };

    const handleStoreTravel = (formEvent: React.FormEvent) => {
        formEvent.preventDefault();
        if (!event) return;
        router.post(`/events/${event.id}/logistics/travel`, travelForm, { preserveScroll: true });
    };

    if (!event) {
        return <EventSelection title="Logistik" section="logistics" events={availableEvents} />;
    }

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

            {activeTab === 'travel' && (
                <div className="space-y-4">
                    <form onSubmit={handleStoreTravel} className="grid gap-2 rounded-lg border p-4 grid-cols-1 sm:grid-cols-3">
                        <select required value={travelForm.event_participant_id} onChange={(e) => setTravelForm({ ...travelForm, event_participant_id: e.target.value })} className="rounded border bg-card px-3 text-sm min-h-[44px]"><option value="">Pilih peserta</option>{participants.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
                        <select value={travelForm.type} onChange={(e) => setTravelForm({ ...travelForm, type: e.target.value })} className="rounded border bg-card px-3 text-sm min-h-[44px]"><option value="arrival">Kedatangan</option><option value="departure">Keberangkatan</option></select>
                        <select value={travelForm.mode} onChange={(e) => setTravelForm({ ...travelForm, mode: e.target.value })} className="rounded border bg-card px-3 text-sm min-h-[44px]"><option value="flight">Pesawat</option><option value="train">Kereta</option><option value="bus">Bus</option><option value="self">Mandiri</option><option value="other">Lainnya</option></select>
                        <input className="rounded border bg-card px-3 text-sm min-h-[44px]" placeholder="Nomor perjalanan" value={travelForm.carrier_identifier} onChange={(e) => setTravelForm({ ...travelForm, carrier_identifier: e.target.value })} />
                        <input required type="datetime-local" className="rounded border bg-card px-3 text-sm min-h-[44px]" value={travelForm.scheduled_at} onChange={(e) => setTravelForm({ ...travelForm, scheduled_at: e.target.value })} />
                        <input className="rounded border bg-card px-3 text-sm min-h-[44px]" placeholder="Lokasi" value={travelForm.location} onChange={(e) => setTravelForm({ ...travelForm, location: e.target.value })} />
                        <Button type="submit">Simpan perjalanan</Button>
                    </form>
                    <div className="space-y-2">{travelRecords.map((record) => <div key={record.id} className="rounded border p-3 text-sm">{record.event_participant?.participant?.name} · {record.type} · {record.scheduled_at} · {record.status}</div>)}</div>
                </div>
            )}
            {activeTab === 'transport' && (
                <div className="space-y-4">
                    <form onSubmit={handleStoreRun} className="grid gap-2 rounded-lg border p-4 grid-cols-1 sm:grid-cols-3">
                        <input required placeholder="Kendaraan" value={runForm.vehicle_name} onChange={(e) => setRunForm({ ...runForm, vehicle_name: e.target.value })} className="rounded border bg-card px-3 text-sm min-h-[44px]" />
                        <input required placeholder="Asal" value={runForm.origin} onChange={(e) => setRunForm({ ...runForm, origin: e.target.value })} className="rounded border bg-card px-3 text-sm min-h-[44px]" />
                        <input required placeholder="Tujuan" value={runForm.destination} onChange={(e) => setRunForm({ ...runForm, destination: e.target.value })} className="rounded border bg-card px-3 text-sm min-h-[44px]" />
                        <input required type="datetime-local" value={runForm.departure_time} onChange={(e) => setRunForm({ ...runForm, departure_time: e.target.value })} className="rounded border bg-card px-3 text-sm min-h-[44px]" />
                        <input required type="datetime-local" value={runForm.arrival_time} onChange={(e) => setRunForm({ ...runForm, arrival_time: e.target.value })} className="rounded border bg-card px-3 text-sm min-h-[44px]" />
                        <input required type="number" min="1" value={runForm.capacity} onChange={(e) => setRunForm({ ...runForm, capacity: Number(e.target.value) })} className="rounded border bg-card px-3 text-sm min-h-[44px]" />
                        <Button type="submit">Tambah transportasi</Button>
                    </form>
                    <form onSubmit={handleAssignPassenger} className="flex flex-wrap gap-2 rounded-lg border p-4">
                        <select required value={passengerRunId} onChange={(e) => setPassengerRunId(e.target.value)} className="rounded border bg-card px-3 text-sm min-h-[44px]"><option value="">Pilih jadwal</option>{shuttles.map((run) => <option key={run.id} value={run.id}>{run.runCode}</option>)}</select>
                        <select required value={passengerId} onChange={(e) => setPassengerId(e.target.value)} className="rounded border bg-card px-3 text-sm min-h-[44px]"><option value="">Pilih peserta</option>{participants.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
                        <Button type="submit">Alokasikan penumpang</Button>
                    </form>
                    <TransportTab shuttles={shuttles} />
                </div>
            )}
            {activeTab === 'rooms' && <RoomsTab rooms={rooms} />}
            {activeTab === 'baggage' && (
                <BaggageTab baggageList={baggageList} onSelectBaggage={setActiveBaggage} />
            )}

            <BaggageAuditSheet
                activeBaggage={activeBaggage}
                onClose={() => setActiveBaggage(null)}
                nextStatus={nextStatus}
                setNextStatus={setNextStatus}
                nextLocation={nextLocation}
                setNextLocation={setNextLocation}
                onLogMovement={handleLogMovement}
            />

            <RoomAllocationModal
                eventId={event.id}
                open={isRoomModalOpen}
                onClose={() => setIsRoomModalOpen(false)}
                propRooms={propRooms}
                participants={participants}
            />

            <BaggageRegistrationModal
                eventId={event.id}
                open={isBaggageModalOpen}
                onClose={() => setIsBaggageModalOpen(false)}
                participants={participants}
            />
        </AdminLayout>
    );
}
