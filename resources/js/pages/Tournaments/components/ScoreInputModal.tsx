import React, { useEffect, useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { router } from '@inertiajs/react';
import { KnockoutMatchItem } from '../types';

interface ScoreInputModalProps {
    open: boolean;
    onClose: () => void;
    eventId: string;
    editingMatch: KnockoutMatchItem | null;
}

export function ScoreInputModal({ open, onClose, eventId, editingMatch }: ScoreInputModalProps) {
    const [values, setValues] = useState<Record<string, number>>({});
    const [selectedGames, setSelectedGames] = useState<number[]>([]);

    useEffect(() => {
        if (!editingMatch) return;
        setSelectedGames(editingMatch.games.length ? [editingMatch.games[0].id] : []);
        setValues({});
    }, [editingMatch]);

    const key = (gameId: number, entryId: number, metric: string) => `${gameId}:${entryId}:${metric}`;

    const handleSave = (event: React.FormEvent) => {
        event.preventDefault();
        if (!editingMatch?.entryAId || !editingMatch.entryBId) return;
        const lines = selectedGames.flatMap((gameId) =>
            [editingMatch.entryAId!, editingMatch.entryBId!].map((entryId) => ({
                game_id: gameId,
                entry_id: entryId,
                metrics: Object.fromEntries(editingMatch.metricNames.map((metric) => [metric, values[key(gameId, entryId, metric)] ?? 0])),
            })),
        );
        router.post(`/events/${eventId}/competitions/matches/${editingMatch.id}/draft`, {
            expected_version: editingMatch.version,
            lines,
        }, { preserveScroll: true, onSuccess: onClose });
    };

    const handleSubmit = () => {
        if (!editingMatch?.submissionId) return;
        router.post(`/events/${eventId}/competitions/matches/${editingMatch.id}/submissions/${editingMatch.submissionId}/submit`, {
            expected_version: editingMatch.version,
        }, { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <Dialog open={open} onClose={onClose} title="Draft hasil pertandingan"
            description={editingMatch ? `${editingMatch.reference}: ${editingMatch.teamA} vs ${editingMatch.teamB}` : ''}>
            {editingMatch && (
                <form onSubmit={handleSave} className="space-y-4 pt-2">
                    {editingMatch.games.map((game) => (
                        <div key={game.id} className="space-y-2 rounded-lg border p-3">
                            <label className="flex items-center gap-2 text-sm font-semibold">
                                <input type="checkbox" checked={selectedGames.includes(game.id)}
                                    onChange={(event) => setSelectedGames((current) => event.target.checked
                                        ? [...current, game.id] : current.filter((id) => id !== game.id))} />
                                Game {game.sequence}
                            </label>
                            {selectedGames.includes(game.id) && [
                                { id: editingMatch.entryAId, name: editingMatch.teamA },
                                { id: editingMatch.entryBId, name: editingMatch.teamB },
                            ].map((entry) => entry.id && (
                                <div key={entry.id} className="space-y-1">
                                    <p className="text-xs font-medium">{entry.name}</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        {editingMatch.metricNames.map((metric) => (
                                            <label key={metric} className="text-xs">
                                                {metric}
                                                <Input type="number" min="0" value={values[key(game.id, entry.id!, metric)] ?? 0}
                                                    onChange={(event) => setValues((current) => ({ ...current, [key(game.id, entry.id!, metric)]: Number(event.target.value) }))}
                                                    required />
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))}
                    <div className="flex justify-end gap-2 border-t pt-3">
                        <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
                        <Button type="submit" disabled={selectedGames.length === 0 || editingMatch.metricNames.length === 0}>Simpan Draft</Button>
                        {editingMatch.submissionStatus === 'draft' && (
                            <Button type="button" onClick={handleSubmit}>Ajukan Hasil</Button>
                        )}
                    </div>
                </form>
            )}
        </Dialog>
    );
}
