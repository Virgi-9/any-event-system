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
    { rank: 1, team: 'TIM BASKET BLUE', played: 3, won: 3, drawn: 0, lost: 0, points: 9, tiebreakerValue: '+24 Net Points' },
    { rank: 2, team: 'TIM BASKET TOSCA', played: 3, won: 2, drawn: 0, lost: 1, points: 6, tiebreakerValue: '+8 Net Points' },
    { rank: 3, team: 'TIM BASKET GREEN', played: 3, won: 1, drawn: 0, lost: 2, points: 3, tiebreakerValue: '-6 Net Points' },
    { rank: 4, team: 'TIM BASKET ORANGE', played: 3, won: 0, drawn: 0, lost: 3, points: 0, tiebreakerValue: '-26 Net Points' },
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
    { rank: 1, team: 'TIM BASKET BLUE', matchesPlayed: 3, placementPoints: 45, eliminations: 32, eliminationPoints: 32, totalPoints: 77 },
    { rank: 2, team: 'TIM BASKET TOSCA', matchesPlayed: 3, placementPoints: 38, eliminations: 28, eliminationPoints: 28, totalPoints: 66 },
    { rank: 3, team: 'TIM BASKET GREEN', matchesPlayed: 3, placementPoints: 30, eliminations: 22, eliminationPoints: 22, totalPoints: 52 },
    { rank: 4, team: 'TIM BASKET ORANGE', matchesPlayed: 3, placementPoints: 22, eliminations: 18, eliminationPoints: 18, totalPoints: 40 },
];
