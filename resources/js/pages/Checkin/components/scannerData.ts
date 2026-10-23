export type ScanOutcome =
    | 'idle'
    | 'accepted'
    | 'already_checked_in'
    | 'cancelled'
    | 'wrong_location'
    | 'revoked'
    | 'outside_window'
    | 'invalid_pass'
    | 'unverified';

export interface ScanResultData {
    outcome: ScanOutcome;
    titleKey: string;
    descKey: string;
    defaultTitle: string;
    defaultDesc: string;
    guestName?: string;
    category?: string;
    reference?: string;
    timestamp?: string;
}

export function buildOutcomesMap(dynamicGuest?: {
    name?: string;
    category?: string;
    reference?: string;
    timestamp?: string;
} | null): Record<ScanOutcome, ScanResultData> {
    return {
        idle: { outcome: 'idle', titleKey: '', descKey: '', defaultTitle: '', defaultDesc: '' },
        accepted: {
            outcome: 'accepted',
            titleKey: 'scan.acceptedTitle',
            descKey: 'scan.acceptedDesc',
            defaultTitle: 'Accepted',
            defaultDesc: 'Check-in recorded idempotently.',
            guestName: dynamicGuest?.name,
            category: dynamicGuest?.category,
            reference: dynamicGuest?.reference,
            timestamp: dynamicGuest?.timestamp || 'Just now',
        },
        already_checked_in: {
            outcome: 'already_checked_in',
            titleKey: 'scan.alreadyTitle',
            descKey: 'scan.alreadyDesc',
            defaultTitle: 'Already Checked In',
            defaultDesc: 'First attendance was already recorded.',
            guestName: dynamicGuest?.name,
            category: dynamicGuest?.category,
            reference: dynamicGuest?.reference,
            timestamp: dynamicGuest?.timestamp || 'Earlier today',
        },
        cancelled: {
            outcome: 'cancelled',
            titleKey: 'scan.cancelledTitle',
            descKey: 'scan.cancelledDesc',
            defaultTitle: 'Registration Cancelled',
            defaultDesc: 'This guest registration was cancelled. Entry denied.',
            guestName: dynamicGuest?.name,
            category: dynamicGuest?.category,
            reference: dynamicGuest?.reference,
        },
        wrong_location: {
            outcome: 'wrong_location',
            titleKey: 'scan.wrongLocationTitle',
            descKey: 'scan.wrongLocationDesc',
            defaultTitle: 'Wrong Location / Activity',
            defaultDesc: 'Pass is valid for another gate or hall.',
            guestName: dynamicGuest?.name,
            category: dynamicGuest?.category,
        },
        revoked: {
            outcome: 'revoked',
            titleKey: 'scan.revokedTitle',
            descKey: 'scan.revokedDesc',
            defaultTitle: 'Pass Revoked / Expired',
            defaultDesc: 'Credential was superseded by an operator. Request reissue.',
        },
        outside_window: {
            outcome: 'outside_window',
            titleKey: 'scan.outsideWindowTitle',
            descKey: 'scan.outsideWindowDesc',
            defaultTitle: 'Outside Access Window',
            defaultDesc: 'Current time is outside session interval.',
        },
        invalid_pass: {
            outcome: 'invalid_pass',
            titleKey: 'scan.invalidTitle',
            descKey: 'scan.invalidDesc',
            defaultTitle: 'Invalid Pass Token',
            defaultDesc: 'QR payload does not match any recognized event pass credential.',
        },
        unverified: {
            outcome: 'unverified',
            titleKey: 'scan.unverifiedTitle',
            descKey: 'scan.unverifiedDesc',
            defaultTitle: 'Not Verified: Retry',
            defaultDesc: 'Connection timed out. Never cached as success. Please retry when connected.',
        },
    };
}
