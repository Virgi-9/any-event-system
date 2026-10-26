export type ExportDatasetType = 'attendance' | 'competitions' | 'participants' | 'standings' | 'travel' | 'transport' | 'rooms' | 'baggage' | 'communications' | 'logistics';
export type ExportStatus = 'queued' | 'processing' | 'ready' | 'failed' | 'expired';
export type ExportFormat = 'csv' | 'xlsx';

export interface ExportJob {
    id: string;
    dataset: ExportDatasetType;
    datasetLabel: string;
    format: ExportFormat;
    status: ExportStatus;
    requestedBy: string;
    requestedAt: string;
    expiresAt: string;
    rowCount: number;
    fileSizeBytes: number;
    downloadUrl: string;
    sanitized: boolean;
    filters: {
        category?: string;
        dateRange?: string;
        scope?: string;
    };
}

export interface DatasetOption {
    type: ExportDatasetType;
    title: string;
    description: string;
    recordCountEst: number;
    supportedFormats: ExportFormat[];
    fields: string[];
}

export const mockDatasets: DatasetOption[] = [
    {
        type: 'attendance',
        title: 'Attendance & Check-in Manifest',
        description: 'Rekapitulasi presensi per gerbang check-in, sesi breakout agenda, dan stempel waktu pemindaian staff.',
        recordCountEst: 842,
        supportedFormats: ['csv', 'xlsx'],
        fields: ['Participant ULID', 'Full Name', 'Category', 'Gate ID', 'Scan Timestamp (UTC)', 'Operator ID', 'Method'],
    },
    {
        type: 'competitions',
        title: 'Tournament Brackets & Results',
        description: 'Bagan pertandingan, riwayat skor game confirmed wasit, standings snapshot, dan jejak audit revisi poin.',
        recordCountEst: 36,
        supportedFormats: ['csv', 'xlsx'],
        fields: ['Match ID', 'Stage', 'Entry A', 'Entry B', 'Score Line', 'Winner', 'Referee Official', 'Status'],
    },
    {
        type: 'logistics',
        title: 'Logistics, Rooms & Baggage',
        description: 'Manifest penjemputan shuttle armada, alokasi kamar hotel tamu, dan linimasa pergerakan tag bagasi.',
        recordCountEst: 215,
        supportedFormats: ['csv', 'xlsx'],
        fields: ['Guest Name', 'Flight Ref', 'Shuttle Run ID', 'Hotel Property', 'Room No', 'Baggage Tag', 'Last Movement'],
    },
    {
        type: 'participants',
        title: 'Participant Master Directory',
        description: 'Master list partisipan terdaftar lengkap dengan 4 status terpisah (Registration, Approval, RSVP, Attendance).',
        recordCountEst: 1250,
        supportedFormats: ['csv', 'xlsx'],
        fields: ['Reference', 'Name', 'Email Snapshot', 'Category', 'Registration Status', 'Approval Status', 'RSVP Status', 'Attendance'],
    },
];

export const mockExportJobs: ExportJob[] = [
    {
        id: 'exp_01j9b2a1c4d5e6f7',
        dataset: 'participants',
        datasetLabel: 'Participant Master Directory',
        format: 'xlsx',
        status: 'ready',
        requestedBy: 'Virgi (Event Manager)',
        requestedAt: '2026-10-13T14:30:00Z',
        expiresAt: '2026-11-12T14:30:00Z',
        rowCount: 1250,
        fileSizeBytes: 148520,
        downloadUrl: '/storage/exports/participants-summit2026-01j9b2.xlsx',
        sanitized: true,
        filters: {
            category: 'All Categories',
            scope: 'Adaro-Alamtri 2026',
        },
    },
    {
        id: 'exp_01j9b3f8g9h0i1j2',
        dataset: 'attendance',
        datasetLabel: 'Attendance & Check-in Manifest',
        format: 'csv',
        status: 'ready',
        requestedBy: 'Danang (Head of Ops)',
        requestedAt: '2026-10-13T12:15:00Z',
        expiresAt: '2026-11-12T12:15:00Z',
        rowCount: 842,
        fileSizeBytes: 86400,
        downloadUrl: '/storage/exports/attendance-manifest-summit2026.csv',
        sanitized: true,
        filters: {
            dateRange: 'Day 1 (14 Oct)',
            scope: 'Gate A + Gate B',
        },
    },
    {
        id: 'exp_01j9b4k3l4m5n6o7',
        dataset: 'competitions',
        datasetLabel: 'Tournament Brackets & Results',
        format: 'xlsx',
        status: 'processing',
        requestedBy: 'Virgi (Event Manager)',
        requestedAt: '2026-10-13T15:40:00Z',
        expiresAt: '2026-11-12T15:40:00Z',
        rowCount: 36,
        fileSizeBytes: 0,
        downloadUrl: '',
        sanitized: true,
        filters: {
            scope: 'Valorant Invitational + Tekken 8',
        },
    },
    {
        id: 'exp_01j9b5p8q9r0s1t2',
        dataset: 'logistics',
        datasetLabel: 'Logistics, Rooms & Baggage',
        format: 'csv',
        status: 'queued',
        requestedBy: 'Siti Rahma (Logistics Lead)',
        requestedAt: '2026-10-13T15:44:00Z',
        expiresAt: '2026-11-12T15:44:00Z',
        rowCount: 0,
        fileSizeBytes: 0,
        downloadUrl: '',
        sanitized: true,
        filters: {
            scope: 'Hotel Grand Mercure + Shuttle 1-4',
        },
    },
];
