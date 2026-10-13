export interface BracketMatch {
    id: string;
    reference: string;
    roundName: string;
    stageSequence: number;
    team1: { name: string; score?: number; isWinner?: boolean; isBye?: boolean };
    team2: { name: string; score?: number; isWinner?: boolean; isBye?: boolean };
    status: 'scheduled' | 'live' | 'completed' | 'disputed';
    venue: string;
    time: string;
}

export const mockKnockoutMatches: BracketMatch[] = [
    {
        id: 'm_101',
        reference: 'M-QF1',
        roundName: 'Quarter Finals',
        stageSequence: 1,
        team1: { name: 'RRQ Hoshi', score: 2, isWinner: true },
        team2: { name: 'Evos Legends', score: 1, isWinner: false },
        status: 'completed',
        venue: 'Main Stage Arena',
        time: '13:00 UTC+7',
    },
    {
        id: 'm_102',
        reference: 'M-QF2',
        roundName: 'Quarter Finals',
        stageSequence: 1,
        team1: { name: 'Fnatic ONIC', score: 2, isWinner: true },
        team2: { name: 'Bigetron Alpha', score: 0, isWinner: false },
        status: 'completed',
        venue: 'Stage B Hall',
        time: '14:30 UTC+7',
    },
    {
        id: 'm_103',
        reference: 'M-QF3',
        roundName: 'Quarter Finals',
        stageSequence: 1,
        team1: { name: 'Geek Fam', isBye: false },
        team2: { name: 'BYE (Automatic Advance)', isBye: true },
        status: 'completed',
        venue: 'Online Server A',
        time: '16:00 UTC+7',
    },
    {
        id: 'm_104',
        reference: 'M-QF4',
        roundName: 'Quarter Finals',
        stageSequence: 1,
        team1: { name: 'Alter Ego', score: 1 },
        team2: { name: 'Rebellion Esports', score: 1 },
        status: 'live',
        venue: 'Main Stage Arena',
        time: 'In Progress (Game 3)',
    },
    {
        id: 'm_201',
        reference: 'M-SF1',
        roundName: 'Semi Finals',
        stageSequence: 2,
        team1: { name: 'RRQ Hoshi' },
        team2: { name: 'Fnatic ONIC' },
        status: 'scheduled',
        venue: 'Main Stage Arena',
        time: 'Tomorrow, 14:00 UTC+7',
    },
    {
        id: 'm_202',
        reference: 'M-SF2',
        roundName: 'Semi Finals',
        stageSequence: 2,
        team1: { name: 'Geek Fam' },
        team2: { name: 'Winner M-QF4 (TBD)' },
        status: 'scheduled',
        venue: 'Main Stage Arena',
        time: 'Tomorrow, 16:30 UTC+7',
    },
];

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

export const mockRoundRobinStandings: RoundRobinRow[] = [
    { rank: 1, team: 'Fnatic ONIC', played: 5, won: 4, drawn: 1, lost: 0, points: 13, tiebreakerValue: '+7 Net Games' },
    { rank: 2, team: 'RRQ Hoshi', played: 5, won: 4, drawn: 0, lost: 1, points: 12, tiebreakerValue: '+5 Net Games' },
    { rank: 3, team: 'Bigetron Alpha', played: 5, won: 3, drawn: 1, lost: 1, points: 10, tiebreakerValue: '+3 Net Games' },
    { rank: 4, team: 'Evos Legends', played: 5, won: 2, drawn: 0, lost: 3, points: 6, tiebreakerValue: '-1 Net Games' },
    { rank: 5, team: 'Geek Fam', played: 5, won: 1, drawn: 0, lost: 4, points: 3, tiebreakerValue: '-6 Net Games' },
];

export interface LobbyLeaderboardRow {
    rank: number;
    team: string;
    matchesPlayed: number;
    placementPoints: number;
    eliminations: number;
    eliminationPoints: number;
    totalPoints: number;
}

export const mockLobbyLeaderboard: LobbyLeaderboardRow[] = [
    { rank: 1, team: 'Vampire Esports', matchesPlayed: 4, placementPoints: 38, eliminations: 29, eliminationPoints: 29, totalPoints: 67 },
    { rank: 2, team: 'Alpha 7 Esports', matchesPlayed: 4, placementPoints: 32, eliminations: 26, eliminationPoints: 26, totalPoints: 58 },
    { rank: 3, team: 'Dplus KIA', matchesPlayed: 4, placementPoints: 26, eliminations: 24, eliminationPoints: 24, totalPoints: 50 },
    { rank: 4, team: 'Alter Ego Ares', matchesPlayed: 4, placementPoints: 20, eliminations: 22, eliminationPoints: 22, totalPoints: 42 },
];
