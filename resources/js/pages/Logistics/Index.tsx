import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/lib/i18n';
import { Truck, Hotel, Luggage, Plus } from 'lucide-react';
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
    const [activeBaggage, setActiveBaggage] = useState<BaggageRowItem | null>(null);

    // Modal state
    const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
    const [isBaggageModalOpen, setIsBaggageModalOpen] = useState(false);

    // Baggage Movement update state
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

    const baggageList: BaggageRowItem[] = propBaggage.map((b) => ({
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

    const handleLogMovement = (baggageId: string) => {
        if (!nextLocation.trim()) return;
        router.post(
            `/logistics/baggage/${baggageId}/movement`,
            {
                status: nextStatus,
                location: nextLocation.trim(),
                notes: 'Updated via operational desk',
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

            {activeTab === 'transport' && <TransportTab shuttles={shuttles} />}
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
                open={isRoomModalOpen}
                onClose={() => setIsRoomModalOpen(false)}
                propRooms={propRooms}
                participants={participants}
            />

            <BaggageRegistrationModal
                open={isBaggageModalOpen}
                onClose={() => setIsBaggageModalOpen(false)}
                participants={participants}
            />
        </AdminLayout>
    );
}
