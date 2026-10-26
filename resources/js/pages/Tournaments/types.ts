export interface RoundRobinRow {
    rank: number;
    team: string;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    points: number;
    tiebreakerValue: string;
}

export interface LobbyLeaderboardRow {
    rank: number;
    team: string;
    matchesPlayed: number;
    placementPoints: number;
    eliminations: number;
    eliminationPoints?: number;
    totalPoints: number;
}

export interface KnockoutMatchItem {
    id: string;
    version: number;
    submissionId?: number | null;
    submissionStatus?: string | null;
    entryAId?: number | null;
    entryBId?: number | null;
    games: { id: number; sequence: number }[];
    metricNames: string[];
    reference: string;
    stageSequence: number;
    roundName: string;
    teamA: string;
    teamB: string;
    scoreA: number;
    scoreB: number;
    status: 'scheduled' | 'live' | 'confirmed';
    isConfirmed: boolean;
    refereeReason?: string;
    court: string;
    time: string;
}

export type TournamentModelTab = 'knockout' | 'round_robin' | 'lobby';
