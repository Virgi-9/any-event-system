export interface ParticipantItem {
    id: string;
    reference: string;
    name: string;
    email: string | null;
    phone: string | null;
    organization: string | null;
    category: 'VIP' | 'Speaker' | 'Regular' | 'Staff' | 'Competitor';
    registrationStatus: 'imported' | 'submitted' | 'cancelled';
    approvalStatus: 'not_required' | 'pending' | 'approved' | 'rejected';
    rsvpStatus: 'not_requested' | 'pending' | 'accepted' | 'declined';
    checkedIn: boolean;
    checkedInAt?: string;
    passStatus: 'active' | 'revoked';
}

export const mockParticipants: ParticipantItem[] = [
    {
        id: 'p_01',
        reference: 'EP-GUEST-1001',
        name: 'Budi Santoso',
        email: 'budi.santoso@example.com',
        phone: '+6281234567890',
        organization: 'Nusantara Cloud Tech',
        category: 'Speaker',
        registrationStatus: 'submitted',
        approvalStatus: 'approved',
        rsvpStatus: 'accepted',
        checkedIn: true,
        checkedInAt: '08:45 WIB',
        passStatus: 'active',
    },
    {
        id: 'p_02',
        reference: 'EP-GUEST-1002',
        name: 'Siti Rahmawati',
        email: 'siti.rahma@company.id',
        phone: '+6281987654321',
        organization: 'Fintech Maju Bersama',
        category: 'VIP',
        registrationStatus: 'imported',
        approvalStatus: 'approved',
        rsvpStatus: 'accepted',
        checkedIn: true,
        checkedInAt: '09:12 WIB',
        passStatus: 'active',
    },
    {
        id: 'p_03',
        reference: 'EP-GUEST-1003',
        name: 'Michael Chen',
        email: 'michael.c@esports-apac.org',
        phone: null,
        organization: 'Apex Predators Gaming',
        category: 'Competitor',
        registrationStatus: 'imported',
        approvalStatus: 'approved',
        rsvpStatus: 'pending',
        checkedIn: false,
        passStatus: 'active',
    },
    {
        id: 'p_04',
        reference: 'EP-GUEST-1004',
        name: 'Dewi Lestari',
        email: 'dewi.lestari@mediapartner.com',
        phone: '+6281122334455',
        organization: 'Tech Media Daily',
        category: 'Regular',
        registrationStatus: 'submitted',
        approvalStatus: 'pending',
        rsvpStatus: 'not_requested',
        checkedIn: false,
        passStatus: 'active',
    },
    {
        id: 'p_05',
        reference: 'EP-GUEST-1005',
        name: 'Ahmad Fauzi',
        email: null,
        phone: '+6285566778899',
        organization: 'Indo Hardware Logistics',
        category: 'Staff',
        registrationStatus: 'imported',
        approvalStatus: 'not_required',
        rsvpStatus: 'not_requested',
        checkedIn: true,
        checkedInAt: '07:30 WIB',
        passStatus: 'active',
    },
    {
        id: 'p_06',
        reference: 'EP-GUEST-1006',
        name: 'Jonathan Miller',
        email: 'jonathan@globalgaming.net',
        phone: null,
        organization: 'Vanguard Esports',
        category: 'Competitor',
        registrationStatus: 'cancelled',
        approvalStatus: 'rejected',
        rsvpStatus: 'declined',
        checkedIn: false,
        passStatus: 'revoked',
    },
];
