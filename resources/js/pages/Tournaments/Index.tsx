import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { FormField, Label } from '@/components/ui/FormField';
import { useTranslation } from '@/lib/i18n';
import {
    mockKnockoutMatches,
    mockRoundRobinStandings,
    mockLobbyLeaderboard,
    BracketMatch,
} from '@/mock/competitions';
import {
    Trophy,
    Check,
    Calendar,
    MapPin,
    Radio,
    FileCheck,
} from 'lucide-react';

export default function TournamentsIndex() {
    const { t } = useTranslation();
    const [modelTab, setModelTab] = useState<'knockout' | 'round_robin' | 'lobby'>('knockout');
    const [selectedMatch, setSelectedMatch] = useState<BracketMatch | null>(null);
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);
    const [reasonText, setReasonText] = useState('');

    const openConfirmModal = (match: BracketMatch) => {
        setSelectedMatch(match);
        setReasonText('Verified match replay and signed score sheet by referee.');
        setConfirmModalOpen(true);
    };

    const tabs = [
        { id: 'knockout', label: t('tournaments.tabKnockout', '1. Knockout (Single Elim)') },
        { id: 'round_robin', label: t('tournaments.tabRoundRobin', '2. Round Robin Group') },
        { id: 'lobby', label: t('tournaments.tabLobby', '3. Multi-Team Lobby') },
    ];

    return (
        <AdminLayout>
            <Head title={t('tournaments.title', 'Tournament Operations')} />

            <PageHeader
                title={t('tournaments.title', 'Tournament Operations')}
                description={t('tournaments.desc', 'Manage fixtures across Single Elimination, Round Robin groups, and Multi-Team Lobby models.')}
                breadcrumbs={[{ label: 'Competitions' }, { label: 'Active Fixtures' }]}
                action={
                    <Button variant="outline" size="sm">
                        <Trophy className="mr-2 h-4 w-4" />
                        Preset Snapshot: v1.2
                    </Button>
                }
            />

            <div className="flex items-center gap-2 mb-6 border-b border-border pb-3 overflow-x-auto no-scrollbar">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setModelTab(tab.id as any)}
                        className={`min-h-[44px] px-3.5 py-2 text-sm rounded-md font-medium transition-colors shrink-0 whitespace-nowrap ${
                            modelTab === tab.id
                                ? 'bg-accent text-accent-foreground font-semibold'
                                : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {modelTab === 'knockout' && (
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-muted-foreground">
                        <span>Format: Single Elimination Best-of-3 · Seeded with Byes</span>
                        <span>Stage: Main Event Knockout</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                                Quarter Finals (Stage 1)
                            </h3>
                            {mockKnockoutMatches.filter((m) => m.stageSequence === 1).map((match) => (
                                <Card key={match.id} className="relative overflow-hidden">
                                    <div className="p-3 border-b border-border flex items-center justify-between text-xs bg-muted/20">
                                        <span className="font-mono font-medium">{match.reference}</span>
                                        <div className="flex items-center gap-2">
                                            {match.status === 'live' && (
                                                <Badge variant="primary" icon={<Radio className="h-3 w-3 animate-pulse" />}>
                                                    LIVE
                                                </Badge>
                                            )}
                                            {match.status === 'completed' && (
                                                <Badge variant="neutral" icon={<Check className="h-3 w-3" />}>Final</Badge>
                                            )}
                                            {match.status === 'scheduled' && (
                                                <Badge variant="outline">Scheduled</Badge>
                                            )}
                                        </div>
                                    </div>

                                    <CardContent className="p-3 space-y-2">
                                        <div className={`flex items-center justify-between p-2 rounded ${match.team1.isWinner ? 'bg-accent font-semibold text-foreground' : 'text-foreground/90'}`}>
                                            <span className="truncate">{match.team1.name}</span>
                                            {match.team1.score !== undefined && (
                                                <span className="font-mono text-sm ml-2">{match.team1.score}</span>
                                            )}
                                        </div>
                                        <div className={`flex items-center justify-between p-2 rounded ${match.team2.isWinner ? 'bg-accent font-semibold text-foreground' : match.team2.isBye ? 'italic text-muted-foreground text-xs' : 'text-foreground/90'}`}>
                                            <span className="truncate">{match.team2.name}</span>
                                            {match.team2.score !== undefined && (
                                                <span className="font-mono text-sm ml-2">{match.team2.score}</span>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
                                            <div className="flex items-center gap-1 truncate">
                                                <MapPin className="h-3 w-3 shrink-0" />
                                                <span className="truncate">{match.venue}</span>
                                            </div>
                                            <Button variant="ghost" size="sm" onClick={() => openConfirmModal(match)}>
                                                Review Result
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                                Semi Finals (Stage 2)
                            </h3>
                            {mockKnockoutMatches.filter((m) => m.stageSequence === 2).map((match) => (
                                <Card key={match.id} className="relative overflow-hidden">
                                    <div className="p-3 border-b border-border flex items-center justify-between text-xs bg-muted/20">
                                        <span className="font-mono font-medium">{match.reference}</span>
                                        <Badge variant="outline">Scheduled</Badge>
                                    </div>
                                    <CardContent className="p-3 space-y-2">
                                        <div className="flex items-center justify-between p-2 rounded text-foreground/90">
                                            <span className="truncate">{match.team1.name}</span>
                                        </div>
                                        <div className="flex items-center justify-between p-2 rounded text-muted-foreground italic text-xs">
                                            <span className="truncate">{match.team2.name}</span>
                                        </div>
                                        <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                <span>{match.time}</span>
                                            </div>
                                            <span className="text-[11px]">Advancement pending</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {modelTab === 'round_robin' && (
                <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-muted-foreground">
                        <span>Group Stage Standings · Computed from confirmed matches only</span>
                        <span>Tiebreak: Head-to-head subset, then Net Games</span>
                    </div>

                    <Table minWidth="min-w-[620px]">
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12">Rank</TableHead>
                                <TableHead>Team Name</TableHead>
                                <TableHead className="text-center">Pld</TableHead>
                                <TableHead className="text-center">W</TableHead>
                                <TableHead className="text-center">D</TableHead>
                                <TableHead className="text-center">L</TableHead>
                                <TableHead className="text-center font-bold">PTS</TableHead>
                                <TableHead className="text-right">Tiebreak Metric</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockRoundRobinStandings.map((row) => (
                                <TableRow key={row.rank}>
                                    <TableCell className="font-bold">{row.rank}</TableCell>
                                    <TableCell className="font-medium">{row.team}</TableCell>
                                    <TableCell className="text-center font-mono">{row.played}</TableCell>
                                    <TableCell className="text-center font-mono">{row.won}</TableCell>
                                    <TableCell className="text-center font-mono">{row.drawn}</TableCell>
                                    <TableCell className="text-center font-mono">{row.lost}</TableCell>
                                    <TableCell className="text-center font-bold font-mono text-base">{row.points}</TableCell>
                                    <TableCell className="text-right text-xs text-muted-foreground font-mono">{row.tiebreakerValue}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            {modelTab === 'lobby' && (
                <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-muted-foreground">
                        <span>Multi-Entrant Lobby Aggregate · Placement Points + Eliminations</span>
                        <span>Versioned Snapshot #04</span>
                    </div>

                    <Table minWidth="min-w-[560px]">
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-12">Rank</TableHead>
                                <TableHead>Team</TableHead>
                                <TableHead className="text-center">Lobbies</TableHead>
                                <TableHead className="text-center">Placement PTS</TableHead>
                                <TableHead className="text-center">Elims</TableHead>
                                <TableHead className="text-right font-bold">Total Points</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockLobbyLeaderboard.map((row) => (
                                <TableRow key={row.rank}>
                                    <TableCell className="font-bold">{row.rank}</TableCell>
                                    <TableCell className="font-medium">{row.team}</TableCell>
                                    <TableCell className="text-center font-mono">{row.matchesPlayed}</TableCell>
                                    <TableCell className="text-center font-mono">{row.placementPoints}</TableCell>
                                    <TableCell className="text-center font-mono">{row.eliminations}</TableCell>
                                    <TableCell className="text-right font-bold font-mono text-base">{row.totalPoints}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            <Dialog
                open={confirmModalOpen}
                onClose={() => setConfirmModalOpen(false)}
                title={t('action.confirmResult', 'Confirm Official Result')}
                description={selectedMatch ? `Match ${selectedMatch.reference} (${selectedMatch.team1.name} vs ${selectedMatch.team2.name})` : ''}
            >
                <div className="space-y-4">
                    <div className="p-3 rounded-lg border border-border bg-muted/20 text-xs text-muted-foreground">
                        <strong>Rule Invariant:</strong> Confirming this result will supersede any earlier submission inside a database transaction, lock the score revision, and advance dependent bracket slots.
                    </div>

                    <FormField>
                        <Label required>Confirmation Reason & Official Note</Label>
                        <Input
                            value={reasonText}
                            onChange={(e) => setReasonText(e.target.value)}
                        />
                    </FormField>

                    <div className="flex justify-end gap-2 pt-2 border-t border-border">
                        <Button variant="ghost" onClick={() => setConfirmModalOpen(false)}>
                            {t('action.cancel', 'Cancel')}
                        </Button>
                        <Button variant="default" onClick={() => setConfirmModalOpen(false)}>
                            <FileCheck className="mr-2 h-4 w-4" />
                            {t('action.confirmResult', 'Confirm Result')}
                        </Button>
                    </div>
                </div>
            </Dialog>
        </AdminLayout>
    );
}
