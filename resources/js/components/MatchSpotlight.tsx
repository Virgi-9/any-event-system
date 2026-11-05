import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Trophy, CheckCircle2, Swords, Calendar } from 'lucide-react';

export interface FeaturedMatchTeam {
    name: string;
    score: number | null;
    is_winner: boolean;
}

export interface FeaturedMatch {
    id: number;
    reference: string;
    competition_name: string;
    game_label: string;
    round_label: string;
    status: string;
    note: string | null;
    team_a: FeaturedMatchTeam;
    team_b: FeaturedMatchTeam;
}

interface MatchSpotlightProps {
    matches: FeaturedMatch[];
}

export function MatchSpotlight({ matches }: MatchSpotlightProps) {
    const [selectedSport, setSelectedSport] = useState<string>('all');

    if (!matches || matches.length === 0) {
        return null;
    }

    const sports = ['all', ...Array.from(new Set(matches.map((m) => m.game_label)))];
    const filteredMatches = selectedSport === 'all'
        ? matches
        : matches.filter((m) => m.game_label === selectedSport);

    return (
        <section className="py-12 sm:py-16 border-t border-border bg-muted/5">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
                    <div>
                        <div className="inline-flex items-center gap-1.5 text-xs font-mono text-primary font-semibold uppercase tracking-wider mb-1">
                            <Swords className="h-3.5 w-3.5" />
                            <span>Hasil Resmi Pertandingan</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                            Sorotan Laga & Skor Terkini
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                            Hasil babak semifinal, perebutan juara 3, dan grand final resmi AASC 2026.
                        </p>
                    </div>

                    {/* Filter Kategori Olahraga */}
                    {sports.length > 2 && (
                        <div className="flex flex-wrap gap-1.5">
                            {sports.map((sport) => {
                                const isSelected = selectedSport === sport;
                                const label = sport === 'all' ? 'Semua Cabang' : sport;
                                return (
                                    <button
                                        key={sport}
                                        type="button"
                                        onClick={() => setSelectedSport(sport)}
                                        className={`min-h-[44px] px-3 text-xs font-medium rounded-md transition-colors flex items-center ${
                                            isSelected
                                                ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                                                : 'bg-card text-muted-foreground hover:text-foreground border border-border'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Match Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredMatches.map((match) => {
                        const isFinal = match.round_label.toLowerCase().includes('final');
                        const isJuara3 = match.round_label.includes('3');

                        return (
                            <Card key={match.id} className="overflow-hidden border-border bg-card">
                                {/* Card Header */}
                                <div className="p-3 border-b border-border/80 bg-muted/20 flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <Badge variant="outline" className="text-[10px] uppercase font-mono">
                                            {match.game_label}
                                        </Badge>
                                        <Badge
                                            variant={isFinal && !isJuara3 ? 'primary' : 'secondary'}
                                            className="text-[10px]"
                                        >
                                            {match.round_label}
                                        </Badge>
                                    </div>
                                    <Badge variant="neutral" className="text-[10px]">
                                        {match.status === 'completed' ? 'Selesai' : match.status}
                                    </Badge>
                                </div>

                                {/* Opponents & Scores */}
                                <CardContent className="p-4 space-y-2.5">
                                    {/* Team A */}
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <div className="flex items-center gap-2 min-w-0">
                                            {match.team_a.is_winner && (
                                                <Trophy className="h-3.5 w-3.5 text-primary shrink-0" />
                                            )}
                                            <span
                                                className={`truncate ${
                                                    match.team_a.is_winner
                                                        ? 'font-bold text-foreground'
                                                        : 'text-muted-foreground font-normal'
                                                }`}
                                                title={match.team_a.name}
                                            >
                                                {match.team_a.name}
                                            </span>
                                        </div>
                                        <div
                                            className={`font-mono px-2.5 py-0.5 rounded-sm text-sm shrink-0 ${
                                                match.team_a.is_winner
                                                    ? 'bg-primary/10 text-primary font-bold border border-primary/30'
                                                    : 'bg-muted text-muted-foreground'
                                            }`}
                                        >
                                            {match.team_a.score !== null ? match.team_a.score : '-'}
                                        </div>
                                    </div>

                                    {/* Team B */}
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <div className="flex items-center gap-2 min-w-0">
                                            {match.team_b.is_winner && (
                                                <Trophy className="h-3.5 w-3.5 text-primary shrink-0" />
                                            )}
                                            <span
                                                className={`truncate ${
                                                    match.team_b.is_winner
                                                        ? 'font-bold text-foreground'
                                                        : 'text-muted-foreground font-normal'
                                                }`}
                                                title={match.team_b.name}
                                            >
                                                {match.team_b.name}
                                            </span>
                                        </div>
                                        <div
                                            className={`font-mono px-2.5 py-0.5 rounded-sm text-sm shrink-0 ${
                                                match.team_b.is_winner
                                                    ? 'bg-primary/10 text-primary font-bold border border-primary/30'
                                                    : 'bg-muted text-muted-foreground'
                                            }`}
                                        >
                                            {match.team_b.score !== null ? match.team_b.score : '-'}
                                        </div>
                                    </div>

                                    {/* Official Referee / Stage Note */}
                                    {match.note && (
                                        <div className="mt-3 pt-2.5 border-t border-border/60 flex items-start gap-1.5 text-[11px] text-muted-foreground">
                                            <CheckCircle2 className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                                            <span className="leading-tight">{match.note}</span>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
