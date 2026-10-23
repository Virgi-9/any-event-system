import React from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { LobbyLeaderboardRow } from '../types';

interface LobbyLeaderboardTableProps {
    lobbyLeaderboard: LobbyLeaderboardRow[];
}

export const LobbyLeaderboardTable: React.FC<LobbyLeaderboardTableProps> = ({ lobbyLeaderboard }) => {
    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-muted-foreground bg-muted/20 p-2.5 rounded-lg border border-border">
                <span>Multi-Entrant Leaderboard · Placement Points + Eliminations</span>
                <span>Snapshot Real-time Terverifikasi</span>
            </div>

            <Table minWidth="min-w-[560px]">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-12">Rank</TableHead>
                        <TableHead>Tim Peserta</TableHead>
                        <TableHead className="text-center">Total Match</TableHead>
                        <TableHead className="text-center">Placement PTS</TableHead>
                        <TableHead className="text-center">Elims</TableHead>
                        <TableHead className="text-right font-bold">Total Skor</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {lobbyLeaderboard.map((row) => (
                        <TableRow key={row.rank}>
                            <TableCell className="font-bold">{row.rank}</TableCell>
                            <TableCell className="font-semibold text-foreground">{row.team}</TableCell>
                            <TableCell className="text-center font-mono">{row.matchesPlayed}</TableCell>
                            <TableCell className="text-center font-mono">{row.placementPoints}</TableCell>
                            <TableCell className="text-center font-mono">{row.eliminations}</TableCell>
                            <TableCell className="text-right font-bold font-mono text-base text-primary">{row.totalPoints}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
};
