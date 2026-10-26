export type LogisticsTab = 'travel' | 'transport' | 'rooms' | 'baggage';

export interface ParticipantOption {
    id: string;
    name: string;
    reference: string;
    organization?: string;
}

export interface ShuttleRowItem {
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

export interface RoomRowItem {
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

export interface BaggageMovementItem {
    id?: string;
    location: string;
    status: string;
    notes?: string;
    recorded_at?: string;
    created_at?: string;
}

export interface BaggageRowItem {
    id: string;
    tagCode: string;
    guestName: string;
    reference: string;
    pieces: number;
    status: string;
    currentLocation: string;
    lastUpdated: string;
    movements: BaggageMovementItem[];
}
