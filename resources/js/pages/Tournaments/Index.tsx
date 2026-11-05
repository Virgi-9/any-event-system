import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/lib/i18n';
import { Trophy } from 'lucide-react';
import {
    TournamentModelTab,
    RoundRobinRow,
    LobbyLeaderboardRow,
    KnockoutMatchItem,
} from './types';
import { KnockoutBracketsView } from './components/KnockoutBracketsView';
import { RoundRobinTable } from './components/RoundRobinTable';
import { LobbyLeaderboardTable } from './components/LobbyLeaderboardTable';
import { ScoreInputModal } from './components/ScoreInputModal';
import { RefereeSignOffModal } from './components/RefereeSignOffModal';
import { RosterImportPanel } from './components/RosterImportPanel';
import { EventSelection } from '@/components/EventSelection';

export type { RoundRobinRow, LobbyLeaderboardRow, KnockoutMatchItem };

interface TournamentsIndexProps {
    event?: { id: string; name: string } | null;
    availableEvents?: { id: number; name: string }[];
    competition?: { id: string; name: string; category: string } | null;
    availableCategories?: { key: string; label: string }[];
    selectedCategory?: string;
    knockoutMatches?: KnockoutMatchItem[];
    roundRobinStandings?: RoundRobinRow[];
    lobbyLeaderboard?: LobbyLeaderboardRow[];
    rosterImports?: { id: number; fileName: string; status: string; headers: string[]; validRows: number; invalidRows: number; rows: { rowNumber: number; status: string; parsed: Record<string, string> | null; errors: string[] }[] }[];
}

export default function TournamentsIndex({
    event,
    availableEvents = [],
    competition,
    availableCategories = [],
    selectedCategory = '',
    knockoutMatches = [],
    roundRobinStandings = [],
    lobbyLeaderboard = [],
    rosterImports = [],
}: TournamentsIndexProps) {
    const { t } = useTranslation();
    const [modelTab, setModelTab] = useState<TournamentModelTab>('knockout');

    // Score edit modal state
    const [scoreModalOpen, setScoreModalOpen] = useState(false);
    const [editingMatch, setEditingMatch] = useState<KnockoutMatchItem | null>(null);

    // Confirm result modal state
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);
    const [confirmingMatch, setConfirmingMatch] = useState<KnockoutMatchItem | null>(null);

    const openScoreModal = (match: KnockoutMatchItem) => {
        setEditingMatch(match);
        setScoreModalOpen(true);
    };

    const openConfirmModal = (match: KnockoutMatchItem) => {
        setConfirmingMatch(match);
        setConfirmModalOpen(true);
    };

    const tabs = [
        { id: 'knockout' as const, label: t('tournaments.tabKnockout', '1. Knockout (Single Elim)') },
        { id: 'round_robin' as const, label: t('tournaments.tabRoundRobin', '2. Round Robin Group') },
        { id: 'lobby' as const, label: t('tournaments.tabLobby', '3. Multi-Team Lobby') },
    ];

    if (!event) {
        return <EventSelection title="Kompetisi" section="competitions" events={availableEvents} />;
    }

    return (
        <AdminLayout>
            <Head title={competition ? `${competition.name}: Bagan Turnamen` : 'Tournament Operations'} />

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
                <div className="flex flex-wrap items-center gap-2 mb-4 p-1 bg-muted/40 rounded-lg border border-border">
                    {availableCategories.map((cat) => (
                        <button
                            key={cat.key}
                            type="button"
                            onClick={() => router.get(`/events/${event.id}/competitions`, { competition: cat.key }, { preserveState: false })}
                            className={`min-h-[44px] px-3 rounded-md text-xs font-semibold transition-all ${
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
                        onClick={() => setModelTab(tab.id)}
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
                <KnockoutBracketsView
                    knockoutMatches={knockoutMatches}
                    onOpenScoreModal={openScoreModal}
                    onOpenConfirmModal={openConfirmModal}
                />
            )}

            {modelTab === 'round_robin' && (
                <RoundRobinTable roundRobinStandings={roundRobinStandings} />
            )}

            {modelTab === 'lobby' && (
                <LobbyLeaderboardTable lobbyLeaderboard={lobbyLeaderboard} />
            )}

            {competition && <div className="mt-6"><RosterImportPanel key={competition.id} eventId={event.id} competitionId={competition.id} batches={rosterImports} /></div>}

            <ScoreInputModal
                eventId={event.id}
                open={scoreModalOpen}
                onClose={() => setScoreModalOpen(false)}
                editingMatch={editingMatch}
            />

            <RefereeSignOffModal
                eventId={event.id}
                open={confirmModalOpen}
                onClose={() => setConfirmModalOpen(false)}
                confirmingMatch={confirmingMatch}
            />
        </AdminLayout>
    );
}
