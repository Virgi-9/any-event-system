import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Trophy, Check, Calendar, MapPin, Radio, FileCheck, Edit3 } from 'lucide-react';
import { KnockoutMatchItem } from '../types';

interface KnockoutBracketsViewProps {
    knockoutMatches: KnockoutMatchItem[];
    onOpenScoreModal: (match: KnockoutMatchItem) => void;
    onOpenConfirmModal: (match: KnockoutMatchItem) => void;
}

export const KnockoutBracketsView: React.FC<KnockoutBracketsViewProps> = ({
    knockoutMatches,
    onOpenScoreModal,
    onOpenConfirmModal,
}) => {
    const semifinals = knockoutMatches.filter((m) => m.stageSequence === 1);
    const finals = knockoutMatches.filter((m) => m.stageSequence === 2);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-muted-foreground bg-muted/20 p-2.5 rounded-lg border border-border">
                <span>Format: <strong>Single Elimination (Sistem Gugur)</strong> · 4 Tim Semifinal & Final</span>
                <span>Stage: <strong>AASC 2026 Knockout Stage</strong></span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Semifinals */}
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-primary" />
                        Babak Semifinal (Round 1)
                    </h3>
                    {semifinals.map((match) => (
                        <Card key={match.id} className="relative overflow-hidden border shadow-sm">
                            <div className="p-3 border-b border-border flex items-center justify-between text-xs bg-muted/30">
                                <span className="font-mono font-bold text-foreground">{match.reference}</span>
                                <div className="flex items-center gap-2">
                                    {match.isConfirmed ? (
                                        <Badge variant="primary" icon={<Check className="h-3 w-3" />}>
                                            Disahkan Wasit
                                        </Badge>
                                    ) : match.status === 'live' ? (
                                        <Badge variant="secondary" icon={<Radio className="h-3 w-3 animate-pulse" />}>
                                            LIVE SCORE
                                        </Badge>
                                    ) : (
                                        <Badge variant="outline">Scheduled</Badge>
                                    )}
                                </div>
                            </div>

                            <CardContent className="p-3.5 space-y-2">
                                <div className={`flex items-center justify-between p-2.5 rounded-md ${match.scoreA > match.scoreB && match.isConfirmed ? 'bg-primary/10 border border-primary/20 font-bold text-foreground' : 'bg-muted/10 text-foreground'}`}>
                                    <span className="truncate font-semibold text-sm">{match.teamA}</span>
                                    <span className="font-mono text-base font-bold ml-2">{match.scoreA}</span>
                                </div>
                                <div className={`flex items-center justify-between p-2.5 rounded-md ${match.scoreB > match.scoreA && match.isConfirmed ? 'bg-primary/10 border border-primary/20 font-bold text-foreground' : 'bg-muted/10 text-foreground'}`}>
                                    <span className="truncate font-semibold text-sm">{match.teamB}</span>
                                    <span className="font-mono text-base font-bold ml-2">{match.scoreB}</span>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-2.5 border-t border-border/50 text-[11px] text-muted-foreground gap-2">
                                    <div className="flex items-center gap-1.5 truncate">
                                        <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                        <span className="truncate">{match.court}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <Button
                                            variant="outline"
                                            className="min-h-[44px] px-3 text-xs flex-1 sm:flex-initial"
                                            onClick={() => onOpenScoreModal(match)}
                                        >
                                            <Edit3 className="mr-1 h-3.5 w-3.5" />
                                            Input Skor
                                        </Button>
                                        {!match.isConfirmed && (
                                            <Button
                                                variant="default"
                                                className="min-h-[44px] px-3 text-xs flex-1 sm:flex-initial"
                                                onClick={() => onOpenConfirmModal(match)}
                                            >
                                                <FileCheck className="mr-1 h-3.5 w-3.5" />
                                                Sahkan Hasil
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Grand Finals */}
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                        <Trophy className="h-3.5 w-3.5 text-primary" />
                        Babak Grand Final (Championship)
                    </h3>
                    {finals.map((match) => (
                        <Card key={match.id} className="relative overflow-hidden border-2 border-primary/30 shadow-md">
                            <div className="p-3 border-b border-border flex items-center justify-between text-xs bg-primary/5">
                                <span className="font-mono font-bold text-foreground">{match.reference}: FINAL</span>
                                {match.isConfirmed ? (
                                    <Badge variant="primary" icon={<Check className="h-3 w-3" />}>Juara Disahkan</Badge>
                                ) : (
                                    <Badge variant="outline">{match.teamA !== 'TBD' && match.teamB !== 'TBD' ? 'Siap Tanding' : 'Menunggu Pemenang SF'}</Badge>
                                )}
                            </div>
                            <CardContent className="p-3.5 space-y-2">
                                <div className="flex items-center justify-between p-2.5 rounded-md bg-muted/20 text-foreground">
                                    <span className={`truncate text-sm ${match.teamA === 'TBD' ? 'italic text-muted-foreground' : 'font-semibold'}`}>
                                        {match.teamA}
                                    </span>
                                    <span className="font-mono text-base font-bold ml-2">{match.scoreA}</span>
                                </div>
                                <div className="flex items-center justify-between p-2.5 rounded-md bg-muted/20 text-foreground">
                                    <span className={`truncate text-sm ${match.teamB === 'TBD' ? 'italic text-muted-foreground' : 'font-semibold'}`}>
                                        {match.teamB}
                                    </span>
                                    <span className="font-mono text-base font-bold ml-2">{match.scoreB}</span>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-2.5 border-t border-border/50 text-[11px] text-muted-foreground gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="h-3.5 w-3.5" />
                                        <span>{match.time} WIB</span>
                                    </div>
                                    {match.teamA !== 'TBD' && match.teamB !== 'TBD' && (
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <Button
                                                variant="outline"
                                                className="min-h-[44px] px-3 text-xs flex-1 sm:flex-initial"
                                                onClick={() => onOpenScoreModal(match)}
                                            >
                                                <Edit3 className="mr-1 h-3.5 w-3.5" />
                                                Input Skor
                                            </Button>
                                            {!match.isConfirmed && (
                                                <Button
                                                    variant="default"
                                                    className="min-h-[44px] px-3 text-xs flex-1 sm:flex-initial"
                                                    onClick={() => onOpenConfirmModal(match)}
                                                >
                                                    <FileCheck className="mr-1 h-3.5 w-3.5" />
                                                    Sahkan Juara
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
};
