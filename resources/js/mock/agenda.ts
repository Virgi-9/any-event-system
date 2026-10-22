export type ActivityType =
    | 'keynote'
    | 'workshop'
    | 'panel'
    | 'tournament'
    | 'networking'
    | 'break';

export type ActivityLocation =
    | 'Main Stage'
    | 'Breakout Room A'
    | 'Breakout Room B'
    | 'Arena Stage'
    | 'Virtual Track';

export type AttendanceMethod = 'self_checkin' | 'staff_verified';

export interface ActivitySpeaker {
    id: string;
    name: string;
    organization: string;
    avatarUrl?: string;
}

export interface ActivityItem {
    id: string;
    reference: string;
    title: string;
    description: string;
    day: 1 | 2 | 3;
    date: string;
    startTime: string; // WIB
    endTime: string; // WIB
    location: ActivityLocation;
    type: ActivityType;
    capacity: number;
    enrolledCount: number;
    waitlistCount: number;
    isOnline: boolean;
    streamUrl?: string;
    isEncryptedSecret: boolean;
    attendanceMethod: AttendanceMethod;
    publicationStatus: 'published' | 'draft';
    speakers: ActivitySpeaker[];
}

export const mockAvailableSpeakers: ActivitySpeaker[] = [
    {
        id: 'spk_01',
        name: 'Budi Santoso',
        organization: 'Ketua Panitia Pelaksana AASC 2026',
    },
    {
        id: 'spk_02',
        name: 'Wasit Resmi Perbasi',
        organization: 'Komisi Wasit & Perangkat Pertandingan',
    },
    {
        id: 'spk_03',
        name: 'Coach Alex Pratama',
        organization: 'Pelatih Kepala & Evaluator Taktik',
    },
    {
        id: 'spk_04',
        name: 'dr. Dian Permata',
        organization: 'Koordinator Medis Lapangan',
    },
];

export const mockActivities: ActivityItem[] = [
    {
        id: 'act_01',
        reference: 'ACT-D1-01',
        title: 'Opening Ceremony & Keynote: Future of Scalable Distributed Systems',
        description: 'Official opening address and industry keynote on modern resilient architectures.',
        day: 1,
        date: '16 October 2026',
        startTime: '09:00',
        endTime: '10:30',
        location: 'Main Stage',
        type: 'keynote',
        capacity: 350,
        enrolledCount: 312,
        waitlistCount: 0,
        isOnline: true,
        streamUrl: 'https://stream.internal.event.id/live/keynote-enc-9921',
        isEncryptedSecret: true,
        attendanceMethod: 'staff_verified',
        publicationStatus: 'published',
        speakers: [mockAvailableSpeakers[0], mockAvailableSpeakers[1]],
    },
    {
        id: 'act_02',
        reference: 'ACT-D1-02',
        title: 'Hands-on Lab: Resilient API Gateways with Zero-Downtime Migration',
        description: 'Interactive technical workshop with live cluster deployment scenarios.',
        day: 1,
        date: '16 October 2026',
        startTime: '11:00',
        endTime: '12:30',
        location: 'Breakout Room A',
        type: 'workshop',
        capacity: 40,
        enrolledCount: 40,
        waitlistCount: 12,
        isOnline: false,
        isEncryptedSecret: false,
        attendanceMethod: 'staff_verified',
        publicationStatus: 'published',
        speakers: [mockAvailableSpeakers[2]],
    },
    {
        id: 'act_03',
        reference: 'ACT-D1-03',
        title: 'Hybrid Panel: Cross-Border Cloud Compliance & Data Isolation',
        description: 'Discussion on data sovereignty and multi-tenant isolation patterns.',
        day: 1,
        date: '16 October 2026',
        startTime: '13:30',
        endTime: '15:00',
        location: 'Virtual Track',
        type: 'panel',
        capacity: 200,
        enrolledCount: 145,
        waitlistCount: 0,
        isOnline: true,
        streamUrl: 'https://meet.secure-internal.org/conf-hybrid-8410',
        isEncryptedSecret: true,
        attendanceMethod: 'self_checkin',
        publicationStatus: 'published',
        speakers: [mockAvailableSpeakers[1]],
    },
    {
        id: 'act_04',
        reference: 'ACT-D2-01',
        title: 'Esports Championship: Quarter-Finals Bracket Stage',
        description: 'Live broadcast of best-of-three knockout matches across group seeds.',
        day: 2,
        date: '17 October 2026',
        startTime: '10:00',
        endTime: '14:00',
        location: 'Arena Stage',
        type: 'tournament',
        capacity: 300,
        enrolledCount: 280,
        waitlistCount: 0,
        isOnline: true,
        streamUrl: 'https://stream.internal.event.id/live/arena-feed-02',
        isEncryptedSecret: true,
        attendanceMethod: 'staff_verified',
        publicationStatus: 'published',
        speakers: [mockAvailableSpeakers[3]],
    },
    {
        id: 'act_05',
        reference: 'ACT-D2-02',
        title: 'Architecture Review Clinic: High-Concurrency PostgreSQL Tuning',
        description: 'Focused session analyzing database schema partitioning and connection pooling.',
        day: 2,
        date: '17 October 2026',
        startTime: '14:30',
        endTime: '16:00',
        location: 'Breakout Room B',
        type: 'workshop',
        capacity: 50,
        enrolledCount: 38,
        waitlistCount: 0,
        isOnline: false,
        isEncryptedSecret: false,
        attendanceMethod: 'staff_verified',
        publicationStatus: 'published',
        speakers: [mockAvailableSpeakers[0]],
    },
    {
        id: 'act_06',
        reference: 'ACT-D3-01',
        title: 'Grand Finals & Award Ceremony',
        description: 'Championship victory ceremonies and official platform closing address.',
        day: 3,
        date: '18 October 2026',
        startTime: '15:00',
        endTime: '17:30',
        location: 'Main Stage',
        type: 'keynote',
        capacity: 400,
        enrolledCount: 390,
        waitlistCount: 0,
        isOnline: true,
        streamUrl: 'https://stream.internal.event.id/live/closing-ceremony',
        isEncryptedSecret: true,
        attendanceMethod: 'staff_verified',
        publicationStatus: 'published',
        speakers: [mockAvailableSpeakers[0], mockAvailableSpeakers[3]],
    },
];
