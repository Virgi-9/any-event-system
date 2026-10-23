export type EventLifecycleStatus = 'draft' | 'ready' | 'live' | 'completed' | 'archived' | 'cancelled';

export interface EventModules {
    registration: boolean;
    onlineAccess: boolean;
    tournaments: boolean;
    logistics: boolean;
}

export interface EventItem {
    id: string;
    name: string;
    slug: string;
    client: string;
    timezone: string;
    status: EventLifecycleStatus;
    startsAt: string;
    endsAt: string;
    modules: EventModules;
    participantCount: number;
    description: string;
    venueName: string;
}

export interface OperationalMetrics {
    totalParticipants: number;
    checkedInCount: number;
    checkInPercentage: number;
    pendingImports: number;
    unresolvedMatches: number;
    activeDisputes: number;
    pendingApprovals: number;
}

export const mockEvent: EventItem = {
    id: 'evt_01j9a8b7c6d5e4f3g2h1',
    name: 'Event Management System Adaro-Alamtri',
    slug: 'adaro-alamtri-2026',
    client: 'PT Adaro-Alamtri',
    timezone: 'Asia/Jakarta (UTC+7)',
    status: 'live',
    startsAt: '2026-10-14T08:00:00Z',
    endsAt: '2026-10-16T18:00:00Z',
    modules: {
        registration: true,
        onlineAccess: true,
        tournaments: true,
        logistics: true,
    },
    participantCount: 1250,
    description: 'Konferensi tahunan teknologi komputasi awan, sesi hybrid AI & turnamen eksibisi esports regional.',
    venueName: 'Indonesia Convention Exhibition (ICE BSD) Hall 1-3',
};

export const mockEventsList: EventItem[] = [
    mockEvent,
    {
        id: 'evt_01j9a9c1d2e3f4g5h6',
        name: 'National Esports Championship 2026 - Season 4',
        slug: 'nec-2026-s4',
        client: 'Indo Esports League',
        timezone: 'Asia/Jakarta (UTC+7)',
        status: 'ready',
        startsAt: '2026-11-05T09:00:00Z',
        endsAt: '2026-11-08T21:00:00Z',
        modules: {
            registration: true,
            onlineAccess: false,
            tournaments: true,
            logistics: true,
        },
        participantCount: 480,
        description: 'Kejuaraan esports nasional babak playoff dan grand final untuk 16 tim kualifikasi regional.',
        venueName: 'Britama Arena, Kelapa Gading Jakarta',
    },
    {
        id: 'evt_01j9b0e3f4g5h6i7j8',
        name: 'Southeast Asia FinTech Leadership Forum',
        slug: 'sea-fintech-2026',
        client: 'Pacific Finance Consortium',
        timezone: 'Asia/Singapore (UTC+8)',
        status: 'draft',
        startsAt: '2026-12-01T08:30:00Z',
        endsAt: '2026-12-02T17:00:00Z',
        modules: {
            registration: true,
            onlineAccess: true,
            tournaments: false,
            logistics: true,
        },
        participantCount: 320,
        description: 'Pertemuan eksekutif perbankan dan inovator teknologi finansial tingkat tinggi se-Asia Tenggara.',
        venueName: 'Marina Bay Sands Expo Center, Singapore',
    },
    {
        id: 'evt_01j9b1h5i6j7k8l9m0',
        name: 'Corporate Internal Games & Family Day 2025',
        slug: 'internal-games-2025',
        client: 'Acme Enterprise Group',
        timezone: 'Asia/Jakarta (UTC+7)',
        status: 'completed',
        startsAt: '2025-11-20T07:00:00Z',
        endsAt: '2025-11-20T17:00:00Z',
        modules: {
            registration: true,
            onlineAccess: false,
            tournaments: true,
            logistics: false,
        },
        participantCount: 950,
        description: 'Pekan olahraga dan keakraban karyawan antar-divisi beserta keluarga.',
        venueName: 'Gelora Bung Karno Senayan, Jakarta',
    },
    {
        id: 'evt_01j9b2l7m8n9o0p1q2',
        name: 'Digital Transformation Seminar 2024 (Archived)',
        slug: 'digi-trans-2024',
        client: 'Kementerian Komunikasi & Informatika',
        timezone: 'Asia/Jakarta (UTC+7)',
        status: 'archived',
        startsAt: '2024-08-15T09:00:00Z',
        endsAt: '2024-08-15T16:00:00Z',
        modules: {
            registration: false,
            onlineAccess: true,
            tournaments: false,
            logistics: false,
        },
        participantCount: 2100,
        description: 'Webinar dan lokakarya literasi digital nasional berbasis daring.',
        venueName: 'Online Track Live Stream',
    },
];

export const mockMetrics: OperationalMetrics = {
    totalParticipants: 1250,
    checkedInCount: 842,
    checkInPercentage: 67.4,
    pendingImports: 1,
    unresolvedMatches: 2,
    activeDisputes: 1,
    pendingApprovals: 14,
};

export const mockRecentActivities = [
    {
        id: '1',
        time: '2 mins ago',
        actor: 'Staff #14 (Gate A)',
        action: 'Check-in validated',
        detail: 'Rian Pratama (VIP - Speaker)',
    },
    {
        id: '2',
        time: '8 mins ago',
        actor: 'Referee Danang',
        action: 'Result confirmed',
        detail: 'Match M-03: Team Alpha vs Omega (Best of 3)',
    },
    {
        id: '3',
        time: '15 mins ago',
        actor: 'Logistics Desk',
        action: 'Baggage received',
        detail: 'Tag #BAG-9921 for Sarah Jenkins (Hotel Room 402)',
    },
    {
        id: '4',
        time: '32 mins ago',
        actor: 'System Import Job',
        action: 'Import completed',
        detail: 'Batch #IMP-09: 140 participants validated without errors',
    },
];
