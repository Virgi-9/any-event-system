export interface TransportRunItem {
    id: string;
    name: string;
    vehicle: string;
    route: string;
    departsAt: string;
    assignedCount: number;
    capacity: number;
    status: 'scheduled' | 'boarding' | 'completed' | 'cancelled';
}

export const mockTransportRuns: TransportRunItem[] = [
    {
        id: 'run_1',
        name: 'Airport Shuttle Alpha',
        vehicle: 'HiAce Executive (B 1234 ABC)',
        route: 'Soekarno-Hatta T3 ➔ Grand Hyatt Hotel',
        departsAt: '10:30 UTC+7',
        assignedCount: 12,
        capacity: 14,
        status: 'boarding',
    },
    {
        id: 'run_2',
        name: 'Venue VIP Express',
        vehicle: 'Mercedes Sprinter (B 5678 XYZ)',
        route: 'Grand Hyatt Hotel ➔ ICE BSD Convention Center',
        departsAt: '12:00 UTC+7',
        assignedCount: 8,
        capacity: 10,
        status: 'scheduled',
    },
    {
        id: 'run_3',
        name: 'Late Arrivals Shuttle',
        vehicle: 'Coaster Bus (B 9012 DEF)',
        route: 'Soekarno-Hatta T2 ➔ Grand Hyatt Hotel',
        departsAt: '16:00 UTC+7',
        assignedCount: 18,
        capacity: 20,
        status: 'scheduled',
    },
];

export interface RoomItem {
    id: string;
    property: string;
    roomNumber: string;
    type: string;
    occupiedCount: number;
    capacity: number;
    guests: string[];
}

export const mockRooms: RoomItem[] = [
    {
        id: 'rm_1',
        property: 'Grand Hyatt Jakarta',
        roomNumber: 'Suite 401',
        type: 'VIP Executive',
        occupiedCount: 1,
        capacity: 1,
        guests: ['Budi Santoso (Keynote Speaker)'],
    },
    {
        id: 'rm_2',
        property: 'Grand Hyatt Jakarta',
        roomNumber: 'Deluxe Twin 512',
        type: 'Twin Sharing',
        occupiedCount: 2,
        capacity: 2,
        guests: ['Michael Chen (Apex Team)', 'Kevin Tan (Apex Team)'],
    },
    {
        id: 'rm_3',
        property: 'Grand Hyatt Jakarta',
        roomNumber: 'Deluxe King 514',
        type: 'Standard King',
        occupiedCount: 1,
        capacity: 1,
        guests: ['Siti Rahmawati (VIP Delegate)'],
    },
];

export interface BaggageItem {
    id: string;
    tagReference: string;
    guestName: string;
    currentStatus: 'received' | 'loaded' | 'delivered' | 'collected';
    location: string;
    lastUpdated: string;
    timeline: { time: string; location: string; status: string; actor: string }[];
}

export const mockBaggage: BaggageItem[] = [
    {
        id: 'bag_1',
        tagReference: 'BAG-9921',
        guestName: 'Sarah Jenkins',
        currentStatus: 'delivered',
        location: 'Room 402 - Concierge Desk',
        lastUpdated: '15 mins ago',
        timeline: [
            { time: '11:15', location: 'Airport T3 Baggage Claim', status: 'Received', actor: 'Staff Ahmad' },
            { time: '11:45', location: 'Shuttle Alpha', status: 'Loaded', actor: 'Driver Supri' },
            { time: '13:00', location: 'Hotel Lobby', status: 'Unloaded', actor: 'Bellboy Dika' },
            { time: '13:30', location: 'Room 402', status: 'Delivered', actor: 'Front Desk' },
        ],
    },
    {
        id: 'bag_2',
        tagReference: 'BAG-9922',
        guestName: 'Michael Chen',
        currentStatus: 'loaded',
        location: 'In Transit (Shuttle Alpha)',
        lastUpdated: '25 mins ago',
        timeline: [
            { time: '11:20', location: 'Airport T3 Baggage Claim', status: 'Received', actor: 'Staff Ahmad' },
            { time: '11:45', location: 'Shuttle Alpha', status: 'Loaded', actor: 'Driver Supri' },
        ],
    },
];
