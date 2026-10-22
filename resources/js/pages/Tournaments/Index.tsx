import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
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
    Trophy,
    Check,
    Calendar,
    MapPin,
    Radio,
    FileCheck,
    Edit3,
} from 'lucide-react';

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

interface KnockoutMatchItem {
    id: string;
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

interface TournamentsIndexProps {
    event?: { id: string; name: string } | null;
    competition?: { id: string; name: string; category: string } | null;
    availableCategories?: { key: string; label: string }[];
    selectedCategory?: string;
    knockoutMatches?: KnockoutMatchItem[];
    roundRobinStandings?: RoundRobinRow[];
    lobbyLeaderboard?: LobbyLeaderboardRow[];
}

export default function TournamentsIndex({
    event,
    competition,
    availableCategories = [],
    selectedCategory = 'basket',
    knockoutMatches = [],
    roundRobinStandings = [],
    lobbyLeaderboard = [],
}: TournamentsIndexProps) {
    const { t } = useTranslation();
    const [modelTab, setModelTab] = useState<'knockout' | 'round_robin' | 'lobby'>('knockout');

    // Score edit modal state
    const [scoreModalOpen, setScoreModalOpen] = useState(false);
    const [editingMatch, setEditingMatch] = useState<KnockoutMatchItem | null>(null);
    const [scoreA, setScoreA] = useState(0);
    const [scoreB, setScoreB] = useState(0);
    const [matchStatus, setMatchStatus] = useState<'scheduled' | 'live' | 'final'>('live');

    // Confirm result modal state
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);
    const [confirmingMatch, setConfirmingMatch] = useState<KnockoutMatchItem | null>(null);
    const [reasonText, setReasonText] = useState('');

    const openScoreModal = (match: KnockoutMatchItem) => {
        setEditingMatch(match);
        setScoreA(match.scoreA);
        setScoreB(match.scoreB);
        setMatchStatus(match.status === 'confirmed' ? 'final' : (match.status === 'live' ? 'live' : 'live'));
        setScoreModalOpen(true);
    };

    const handleSaveScore = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingMatch) return;
        router.post(`/competitions/matches/${editingMatch.id}/score`, {
            score_a: scoreA,
            score_b: scoreB,
            status: matchStatus,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setScoreModalOpen(false);
            },
        });
    };

    const openConfirmModal = (match: KnockoutMatchItem) => {
        setConfirmingMatch(match);
        setReasonText('Hasil pertandingan telah diverifikasi wasit lapangan dan ditandatangani kedua kapten tim.');
        setConfirmModalOpen(true);
    };

    const handleConfirmResult = () => {
        if (!confirmingMatch || !reasonText.trim()) return;
        router.post(`/competitions/matches/${confirmingMatch.id}/confirm`, {
            reason: reasonText.trim(),
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setConfirmModalOpen(false);
            },
        });
    };

    const tabs = [
        { id: 'knockout', label: t('tournaments.tabKnockout', '1. Knockout (Single Elim)') },
        { id: 'round_robin', label: t('tournaments.tabRoundRobin', '2. Round Robin Group') },
        { id: 'lobby', label: t('tournaments.tabLobby', '3. Multi-Team Lobby') },
    ];

    const semifinals = knockoutMatches.filter((m) => m.stageSequence === 1);
    const finals = knockoutMatches.filter((m) => m.stageSequence === 2);

    return (
        <AdminLayout>
            <Head title={competition ? `${competition.name} — Bagan Turnamen` : 'Tournament Operations'} />

            <PageHeader
                title={competition ? competition.name : t('tournaments.title', 'Tournament Operations')}
                description={
                    event
                        ? `${event.name} · Kelola bagan sistem gugur, input skor pertandingan, dan pengesahan resmi wasit.`
                        : t('tournaments.desc', 'Manage fixtures across Single Elimination, Round Robin groups, and Multi-Team Lobby models.')
                }
                breadcrumbs={[{ label: 'Competitions' }, { label: 'Bagan & Jadwal' }]}
                action={
                    <Button variant="outline" size="sm" className="gap-1.5 font-semibold text-xs">
                        <Trophy className="h-4 w-4 text-primary" />
                        {competition ? competition.category : 'Basket Putra'}
                    </Button>
                }
            />

            {availableCategories && availableCategories.length > 0 && (
                <div className="flex items-center gap-2 mb-4 p-1 bg-muted/40 rounded-lg border border-border w-fit">
                    {availableCategories.map((cat) => (
                        <button
                            key={cat.key}
                            type="button"
                            onClick={() => router.get('/competitions', { category: cat.key }, { preserveState: false })}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                                selectedCategory === cat.key
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>
            )}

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

                                        <div className="flex items-center justify-between pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
                                            <div className="flex items-center gap-1.5 truncate">
                                                <MapPin className="h-3 w-3 shrink-0 text-muted-foreground" />
                                                <span className="truncate">{match.court}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 px-2 text-xs"
                                                    onClick={() => openScoreModal(match)}
                                                >
                                                    <Edit3 className="mr-1 h-3 w-3" />
                                                    Input Skor
                                                </Button>
                                                {!match.isConfirmed && (
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        className="h-7 px-2 text-xs"
                                                        onClick={() => openConfirmModal(match)}
                                                    >
                                                        <FileCheck className="mr-1 h-3 w-3" />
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
                                        <span className="font-mono font-bold text-foreground">{match.reference} — FINAL</span>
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
                                        <div className="flex items-center justify-between pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
                                            <div className="flex items-center gap-1.5">
                                                <Calendar className="h-3 w-3" />
                                                <span>{match.time} WIB</span>
                                            </div>
                                            {match.teamA !== 'TBD' && match.teamB !== 'TBD' && (
                                                <div className="flex items-center gap-1.5">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 px-2 text-xs"
                                                        onClick={() => openScoreModal(match)}
                                                    >
                                                        <Edit3 className="mr-1 h-3 w-3" />
                                                        Input Skor
                                                    </Button>
                                                    {!match.isConfirmed && (
                                                        <Button
                                                            variant="default"
                                                            size="sm"
                                                            className="h-7 px-2 text-xs"
                                                            onClick={() => openConfirmModal(match)}
                                                        >
                                                            <FileCheck className="mr-1 h-3 w-3" />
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
            )}

            {modelTab === 'round_robin' && (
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
            )}

            {modelTab === 'lobby' && (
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
            )}

            {/* Modal: Input / Edit Skor Pertandingan */}
            <Dialog
                open={scoreModalOpen}
                onClose={() => setScoreModalOpen(false)}
                title="Input Skor Pertandingan"
                description={editingMatch ? `${editingMatch.reference}: ${editingMatch.teamA} vs ${editingMatch.teamB}` : ''}
            >
                {editingMatch && (
                    <form onSubmit={handleSaveScore} className="space-y-4 pt-2">
                        <div className="grid grid-cols-2 gap-3 items-center">
                            <div className="space-y-1 p-3 rounded-lg border bg-card text-center">
                                <p className="font-semibold text-xs truncate mb-1">{editingMatch.teamA}</p>
                                <Input
                                    type="number"
                                    min="0"
                                    value={scoreA}
                                    onChange={(e) => setScoreA(parseInt(e.target.value) || 0)}
                                    className="text-center font-mono text-lg font-bold h-11"
                                    required
                                />
                            </div>
                            <div className="space-y-1 p-3 rounded-lg border bg-card text-center">
                                <p className="font-semibold text-xs truncate mb-1">{editingMatch.teamB}</p>
                                <Input
                                    type="number"
                                    min="0"
                                    value={scoreB}
                                    onChange={(e) => setScoreB(parseInt(e.target.value) || 0)}
                                    className="text-center font-mono text-lg font-bold h-11"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-foreground">Status Pertandingan</label>
                            <select
                                value={matchStatus}
                                onChange={(e) => setMatchStatus(e.target.value as any)}
                                className="w-full h-9 rounded-md border border-input bg-card px-3 text-xs text-foreground"
                            >
                                <option value="live">Live (Sedang Berlangsung)</option>
                                <option value="final">Final (Pertandingan Usai - Siap Disahkan)</option>
                                <option value="scheduled">Scheduled (Belum Mulai)</option>
                            </select>
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-border">
                            <Button type="button" variant="outline" onClick={() => setScoreModalOpen(false)}>
                                Batal
                            </Button>
                            <Button type="submit" variant="default">
                                Simpan Skor
                            </Button>
                        </div>
                    </form>
                )}
            </Dialog>

            {/* Modal: Pengesahan Hasil Wasit (Confirm Result) */}
            <Dialog
                open={confirmModalOpen}
                onClose={() => setConfirmModalOpen(false)}
                title="Pengesahan Resmi Wasit (Referee Sign-Off)"
                description={confirmingMatch ? `Verifikasi hasil ${confirmingMatch.reference} (${confirmingMatch.teamA} vs ${confirmingMatch.teamB})` : ''}
            >
                <div className="space-y-4 pt-2">
                    <div className="p-3 rounded-lg border border-primary/20 bg-primary/5 text-xs text-foreground space-y-1">
                        <p className="font-semibold">Aturan Pengesahan (Domain 06 PRD):</p>
                        <p className="text-muted-foreground">
                            Pengesahan ini mengunci skor pertandingan secara permanen di database transaksi, memajukan tim pemenang ke babak berikutnya, dan memperbarui klasemen.
                        </p>
                    </div>

                    <FormField>
                        <Label required>Catatan Verifikasi & Berita Acara Wasit</Label>
                        <Input
                            value={reasonText}
                            onChange={(e) => setReasonText(e.target.value)}
                            placeholder="e.g. Skor diverifikasi wasit utama dan disetujui kedua kapten tim."
                        />
                    </FormField>

                    <div className="flex justify-end gap-2 pt-2 border-t border-border">
                        <Button variant="ghost" onClick={() => setConfirmModalOpen(false)}>
                            {t('action.cancel', 'Batal')}
                        </Button>
                        <Button variant="default" onClick={handleConfirmResult}>
                            <FileCheck className="mr-2 h-4 w-4" />
                            Sahkan Hasil Resmi
                        </Button>
                    </div>
                </div>
            </Dialog>
        </AdminLayout>
    );
}
