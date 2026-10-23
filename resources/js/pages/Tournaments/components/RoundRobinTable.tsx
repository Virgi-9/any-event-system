import React from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { RoundRobinRow } from '../types';

interface RoundRobinTableProps {
    roundRobinStandings: RoundRobinRow[];
}

export const RoundRobinTable: React.FC<RoundRobinTableProps> = ({ roundRobinStandings }) => {
    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-muted-foreground bg-muted/20 p-2.5 rounded-lg border border-border">
                <span>Klasemen Grup Round Robin · Dihitung dari hasil pertandingan yang telah disahkan</span>
                <span>Tiebreak: Head-to-Head & Selisih Poin (PRD Domain 07)</span>
            </div>

            <Table minWidth="min-w-[620px]">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-12">Rank</TableHead>
                        <TableHead>Tim Peserta</TableHead>
                        <TableHead className="text-center">Tanding</TableHead>
                        <TableHead className="text-center">Menang</TableHead>
                        <TableHead className="text-center">Seri</TableHead>
                        <TableHead className="text-center">Kalah</TableHead>
                        <TableHead className="text-center font-bold">Poin</TableHead>
                        <TableHead className="text-right">Metrik Tiebreaker</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {roundRobinStandings.map((row) => (
                        <TableRow key={row.rank}>
                            <TableCell className="font-bold">{row.rank}</TableCell>
                            <TableCell className="font-semibold text-foreground">{row.team}</TableCell>
                            <TableCell className="text-center font-mono">{row.played}</TableCell>
                            <TableCell className="text-center font-mono text-primary font-bold">{row.won}</TableCell>
                            <TableCell className="text-center font-mono">{row.drawn}</TableCell>
                            <TableCell className="text-center font-mono">{row.lost}</TableCell>
                            <TableCell className="text-center font-bold font-mono text-base">{row.points}</TableCell>
                            <TableCell className="text-right text-xs text-muted-foreground font-mono">{row.tiebreakerValue}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
};
