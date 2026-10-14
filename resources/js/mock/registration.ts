export interface TicketCategory {
    id: string;
    name: string;
    categoryCode: 'vip' | 'regular' | 'speaker' | 'competitor';
    description: string;
    totalQuota: number;
    remainingQuota: number;
    status: 'open' | 'sold_out' | 'invitation_only';
    perks: string[];
}

export interface InvitedGuest {
    invitationCode: string;
    reference: string;
    name: string;
    email: string;
    company: string;
    category: string;
    rsvpStatus: 'pending' | 'accepted' | 'declined';
    roomAssigned?: string;
    shuttleRun?: string;
}

export const mockTicketCategories: TicketCategory[] = [
    {
        id: 'cat_reg_01',
        name: 'Regular Attendee Pass',
        categoryCode: 'regular',
        description: 'Akses penuh ke seluruh sesi Main Stage, Exhibition Hall, dan materi presentasi digital.',
        totalQuota: 800,
        remainingQuota: 142,
        status: 'open',
        perks: ['Main Stage Access', 'Exhibition Hall Access', 'Digital Pass QR', 'Lunch & Coffee Breaks'],
    },
    {
        id: 'cat_comp_02',
        name: 'Tournament Competitor Pass',
        categoryCode: 'competitor',
        description: 'Khusus atlet esports & tim terdaftar untuk akses player lounge, turnamen bracket, dan warm-up zone.',
        totalQuota: 200,
        remainingQuota: 18,
        status: 'open',
        perks: ['Player Warm-up Lounge', 'Tournament Bracket Entry', 'Dedicated Referee Support', 'Digital Pass QR'],
    },
    {
        id: 'cat_vip_03',
        name: 'VIP Guest & Delegate',
        categoryCode: 'vip',
        description: 'Tiket khusus tamu undangan eksekutif, C-level summit, reserved seating, dan VIP Networking Dinner.',
        totalQuota: 150,
        remainingQuota: 0,
        status: 'sold_out',
        perks: ['Front Row Reserved Seating', 'VIP Lounge & Dining', 'Dedicated Fast-Track Check-in', 'Logistics & Shuttle Priority'],
    },
    {
        id: 'cat_spk_04',
        name: 'Speaker & Keynote Presenter',
        categoryCode: 'speaker',
        description: 'Pendaftaran khusus pemateri terkonfirmasi. Memerlukan kode undangan resmi dari komite kurasi sesi.',
        totalQuota: 50,
        remainingQuota: 8,
        status: 'invitation_only',
        perks: ['Speaker Green Room', 'AV Tech Check Priority', 'VIP Hospitality', 'Panel Session Lead'],
    },
];

export const mockInvitedGuests: InvitedGuest[] = [
    {
        invitationCode: 'INV-SPK-9921',
        reference: 'PAR-0021-ID',
        name: 'Dr. Nadia Arisandi',
        email: 'nadia.arisandi@techfuture.id',
        company: 'AI Research Institute Indonesia',
        category: 'Speaker',
        rsvpStatus: 'pending',
        roomAssigned: 'Grand Mercure Room 512',
        shuttleRun: 'Shuttle Alpha (Arrival 09:15)',
    },
    {
        invitationCode: 'INV-VIP-8814',
        reference: 'PAR-0045-ID',
        name: 'Bambang Soedjarwo',
        email: 'bambang.s@acmepartners.com',
        company: 'Acme Enterprise Group',
        category: 'VIP',
        rsvpStatus: 'pending',
        roomAssigned: 'Grand Mercure Suite 801',
    },
];
