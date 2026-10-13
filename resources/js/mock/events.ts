export interface OperationalMetrics {
    totalParticipants: number;
    checkedInCount: number;
    checkInPercentage: number;
    pendingImports: number;
    unresolvedMatches: number;
    activeDisputes: number;
    pendingApprovals: number;
}

export const mockEvent = {
    id: 'evt_01j9a8b7c6d5e4f3g2h1',
    name: 'Global Tech & Gaming Summit 2026',
    slug: 'summit-2026',
    client: 'Acme Enterprise Group',
    timezone: 'Asia/Jakarta (UTC+7)',
    status: 'live' as const,
    startsAt: '2026-10-14T08:00:00Z',
    endsAt: '2026-10-16T18:00:00Z',
    modules: {
        registration: true,
        onlineAccess: true,
        tournaments: true,
        logistics: true,
    },
};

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
