export type AudienceCategory =
    | 'all'
    | 'vip'
    | 'speakers'
    | 'competitors'
    | 'unconfirmed_rsvp'
    | 'session_ai_keynote';

export type CampaignStatus = 'draft' | 'approved' | 'queued' | 'sending' | 'sent' | 'failed';

export interface CampaignItem {
    id: string;
    reference: string;
    title: string;
    subject: string;
    channel: 'email' | 'announcement';
    audience: AudienceCategory;
    audienceLabel: string;
    recipientCount: number;
    missingContactCount: number;
    status: CampaignStatus;
    sentAt: string | null;
    createdBy: string;
    bodyContent: string;
}

export interface MessageTemplate {
    id: string;
    title: string;
    category: 'credential' | 'reminder' | 'update' | 'logistics';
    subject: string;
    body: string;
    variables: string[];
    updatedAt: string;
}

export const mockAudienceOptions: {
    id: AudienceCategory;
    label: string;
    totalCount: number;
    missingCount: number;
}[] = [
    { id: 'all', label: 'All Registered Participants', totalCount: 450, missingCount: 14 },
    { id: 'vip', label: 'VIP Delegates & Executives', totalCount: 42, missingCount: 0 },
    { id: 'speakers', label: 'Keynote Speakers & Panelists', totalCount: 18, missingCount: 0 },
    { id: 'competitors', label: 'Tournament Competitors', totalCount: 64, missingCount: 3 },
    { id: 'unconfirmed_rsvp', label: 'Unconfirmed RSVP Guests', totalCount: 88, missingCount: 8 },
    { id: 'session_ai_keynote', label: 'Keynote Hall Attendees', totalCount: 120, missingCount: 2 },
];

export const mockTemplates: MessageTemplate[] = [
    {
        id: 'tpl_01',
        title: 'Official QR Pass & Credential Dispatch',
        category: 'credential',
        subject: 'Your Access Pass for {{event_name}}',
        body: 'Dear {{guest_name}},\n\nYour registration for {{event_name}} is confirmed. Please present your digital pass at the check-in desk upon arrival.\n\nDigital Pass Link: {{qr_pass_link}}\nAssigned Room: {{assigned_room}}\nCategory: {{category}}\n\nWe look forward to welcoming you.',
        variables: ['{{guest_name}}', '{{event_name}}', '{{qr_pass_link}}', '{{assigned_room}}', '{{category}}'],
        updatedAt: '12 Oct 2026, 09:30 WIB',
    },
    {
        id: 'tpl_02',
        title: 'RSVP Confirmation & Schedule Reminder',
        category: 'reminder',
        subject: 'Action Required: Confirm Your Attendance for {{event_name}}',
        body: 'Dear {{guest_name}},\n\nPlease finalize your RSVP status before the deadline to secure your seating and hotel accommodations.\n\nPortal Link: {{portal_link}}\nEvent Date: 16-18 October 2026\n\nThank you for your prompt response.',
        variables: ['{{guest_name}}', '{{event_name}}', '{{portal_link}}'],
        updatedAt: '11 Oct 2026, 14:15 WIB',
    },
    {
        id: 'tpl_03',
        title: 'Esports Tournament Bracket & Fixture Notice',
        category: 'update',
        subject: 'Match Schedule & Lobby Instructions for {{event_name}}',
        body: 'Greetings Captain {{guest_name}},\n\nThe official tournament bracket has been published. Please inspect your scheduled match times and ensure your roster is online 15 minutes before match start.\n\nCompetition Portal: {{portal_link}}\nCategory: {{category}}',
        variables: ['{{guest_name}}', '{{event_name}}', '{{portal_link}}', '{{category}}'],
        updatedAt: '10 Oct 2026, 16:45 WIB',
    },
];

export const mockCampaigns: CampaignItem[] = [
    {
        id: 'cmp_01',
        reference: 'CMP-2026-001',
        title: 'Delegate Pass Credential Dispatch - Batch 01',
        subject: 'Your Official Pass for Event Management System Adaro-Alamtri',
        channel: 'email',
        audience: 'all',
        audienceLabel: 'All Registered Participants',
        recipientCount: 436,
        missingContactCount: 14,
        status: 'sent',
        sentAt: '12 Oct 2026, 10:15 WIB',
        createdBy: 'Raditya (Ops)',
        bodyContent: 'Dear {{guest_name}},\n\nYour event pass is ready. Tap below to access your digital badge and personalized timetable.',
    },
    {
        id: 'cmp_02',
        reference: 'CMP-2026-002',
        title: 'Keynote Speaker Itinerary & Rehearsal Schedule',
        subject: 'Speaker Briefing and Rehearsal Room Access',
        channel: 'email',
        audience: 'speakers',
        audienceLabel: 'Keynote Speakers & Panelists',
        recipientCount: 18,
        missingContactCount: 0,
        status: 'sent',
        sentAt: '12 Oct 2026, 14:00 WIB',
        createdBy: 'Virgi (Production)',
        bodyContent: 'Dear {{guest_name}},\n\nYour stage technical run is scheduled at Main Hall. Attached is your backstage credential pass.',
    },
    {
        id: 'cmp_03',
        reference: 'CMP-2026-003',
        title: 'RSVP Deadline Final Notice',
        subject: 'Final Call: Please Confirm Your Attendance',
        channel: 'email',
        audience: 'unconfirmed_rsvp',
        audienceLabel: 'Unconfirmed RSVP Guests',
        recipientCount: 80,
        missingContactCount: 8,
        status: 'queued',
        sentAt: null,
        createdBy: 'Fizwan (Admin)',
        bodyContent: 'Dear {{guest_name}},\n\nKindly indicate whether you can attend before registration closes at 18:00 WIB.',
    },
    {
        id: 'cmp_04',
        reference: 'CMP-2026-004',
        title: 'VIP Hotel Shuttle & Check-In Guide',
        subject: 'Private Transport Runs & Room Accommodation Details',
        channel: 'email',
        audience: 'vip',
        audienceLabel: 'VIP Delegates & Executives',
        recipientCount: 42,
        missingContactCount: 0,
        status: 'draft',
        sentAt: null,
        createdBy: 'Raditya (Ops)',
        bodyContent: 'Dear {{guest_name}},\n\nYour hotel suite and designated airport shuttle schedule are now confirmed. See portal for driver contacts.',
    },
];
