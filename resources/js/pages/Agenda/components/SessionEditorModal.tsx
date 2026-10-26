import React, { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FormField, Label } from '@/components/ui/FormField';
import {
    ActivityItem,
    ActivityLocation,
    ActivityType,
    AttendanceMethod,
    mockAvailableSpeakers,
} from '@/mock/agenda';
import { useTranslation } from '@/lib/i18n';
import { Save } from 'lucide-react';
import { SessionSpeakersSelect } from './SessionSpeakersSelect';
import { SessionHybridConfig } from './SessionHybridConfig';

interface SessionEditorModalProps {
    open: boolean;
    session: ActivityItem | null;
    availableSpeakers?: { id: string; name: string; organization?: string }[];
    onClose: () => void;
    onSave: (session: ActivityItem) => void;
}

export function SessionEditorModal({ open, session, availableSpeakers, onClose, onSave }: SessionEditorModalProps) {
    const { t } = useTranslation();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [day, setDay] = useState<1 | 2 | 3>(1);
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('10:30');
    const [location, setLocation] = useState<ActivityLocation>('Main Stage');
    const [type, setType] = useState<ActivityType>('keynote');
    const [capacity, setCapacity] = useState(100);
    const [isOnline, setIsOnline] = useState(false);
    const [streamUrl, setStreamUrl] = useState('');
    const [attendanceMethod, setAttendanceMethod] = useState<AttendanceMethod>('staff_verified');
    const [selectedSpeakerIds, setSelectedSpeakerIds] = useState<string[]>([]);

    useEffect(() => {
        if (session) {
            setTitle(session.title);
            setDescription(session.description);
            setDay(session.day);
            setStartTime(session.startTime);
            setEndTime(session.endTime);
            setLocation(session.location);
            setType(session.type);
            setCapacity(session.capacity);
            setIsOnline(session.isOnline);
            setStreamUrl(session.streamUrl || '');
            setAttendanceMethod(session.attendanceMethod);
            setSelectedSpeakerIds(session.speakers.map((s) => s.id));
        } else {
            setTitle('');
            setDescription('');
            setDay(1);
            setStartTime('09:00');
            setEndTime('10:00');
            setLocation('Main Stage');
            setType('keynote');
            setCapacity(100);
            setIsOnline(false);
            setStreamUrl('');
            setAttendanceMethod('staff_verified');
            setSelectedSpeakerIds([]);
        }
    }, [session, open]);

    const toggleSpeaker = (id: string) => {
        setSelectedSpeakerIds((prev) =>
            prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
        );
    };

    const hasSpeakerOverlap =
        selectedSpeakerIds.includes('spk_01') && day === 1 && startTime === '11:00';

    const handleSave = () => {
        const pool = availableSpeakers && availableSpeakers.length > 0 ? availableSpeakers : mockAvailableSpeakers;
        const assignedSpeakers = pool
            .filter((s) => selectedSpeakerIds.includes(s.id))
            .map((s) => ({ id: s.id, name: s.name, organization: s.organization || '' }));

        const savedSession: ActivityItem = {
            id: session ? session.id : `act_${Date.now()}`,
            reference: session ? session.reference : `ACT-D${day}-${Date.now().toString().slice(-2)}`,
            title: title.trim() || t('agenda.untitledSession', 'Untitled Activity'),
            description: description.trim(),
            day,
            date: day === 1 ? '16 October 2026' : day === 2 ? '17 October 2026' : '18 October 2026',
            startTime,
            endTime,
            location,
            type,
            capacity: Number(capacity) || 50,
            enrolledCount: session ? session.enrolledCount : 0,
            waitlistCount: session ? session.waitlistCount : 0,
            isOnline,
            streamUrl: isOnline ? streamUrl : undefined,
            isEncryptedSecret: isOnline,
            attendanceMethod,
            publicationStatus: 'published',
            speakers: assignedSpeakers,
        };

        onSave(savedSession);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title={session ? t('agenda.editTitle', 'Edit Agenda Activity') : t('agenda.createTitle', 'Schedule New Activity')}
            description={t('agenda.modalDesc', 'Manage schedule timing, venue room, speaker allocations, and hybrid streaming security.')}
            maxWidth="xl"
        >
            <div className="space-y-4 pt-2">
                <FormField>
                    <Label htmlFor="act-title">{t('agenda.activityTitleLabel', 'Activity Title')}</Label>
                    <Input
                        id="act-title"
                        placeholder={t('agenda.activityTitlePlaceholder', 'e.g. Distributed Computing Keynote')}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <FormField>
                        <Label htmlFor="act-day">{t('agenda.dayLabel', 'Event Day')}</Label>
                        <select
                            id="act-day"
                            className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            value={day}
                            onChange={(e) => setDay(Number(e.target.value) as 1 | 2 | 3)}
                        >
                            <option value={1}>Day 1 (16 Oct 2026)</option>
                            <option value={2}>Day 2 (17 Oct 2026)</option>
                            <option value={3}>Day 3 (18 Oct 2026)</option>
                        </select>
                    </FormField>

                    <FormField>
                        <Label htmlFor="act-start">{t('agenda.startLabel', 'Start Time (WIB)')}</Label>
                        <Input
                            id="act-start"
                            type="time"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                        />
                    </FormField>

                    <FormField>
                        <Label htmlFor="act-end">{t('agenda.endLabel', 'End Time (WIB)')}</Label>
                        <Input
                            id="act-end"
                            type="time"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                        />
                    </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <FormField>
                        <Label htmlFor="act-location">{t('agenda.locationLabel', 'Stage / Room')}</Label>
                        <select
                            id="act-location"
                            className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            value={location}
                            onChange={(e) => setLocation(e.target.value as ActivityLocation)}
                        >
                            <option value="Main Stage">Main Stage</option>
                            <option value="Breakout Room A">Breakout Room A</option>
                            <option value="Breakout Room B">Breakout Room B</option>
                            <option value="Arena Stage">Arena Stage</option>
                            <option value="Virtual Track">Virtual Track</option>
                        </select>
                    </FormField>

                    <FormField>
                        <Label htmlFor="act-type">{t('agenda.typeLabel', 'Activity Type')}</Label>
                        <select
                            id="act-type"
                            className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            value={type}
                            onChange={(e) => setType(e.target.value as ActivityType)}
                        >
                            <option value="keynote">Keynote</option>
                            <option value="workshop">Workshop</option>
                            <option value="panel">Panel</option>
                            <option value="tournament">Tournament</option>
                            <option value="networking">Networking</option>
                        </select>
                    </FormField>

                    <FormField>
                        <Label htmlFor="act-cap">{t('agenda.capLabel', 'Max Seating Capacity')}</Label>
                        <Input
                            id="act-cap"
                            type="number"
                            min={5}
                            max={1000}
                            value={capacity}
                            onChange={(e) => setCapacity(Number(e.target.value))}
                        />
                    </FormField>
                </div>

                <SessionSpeakersSelect
                    selectedSpeakerIds={selectedSpeakerIds}
                    onToggleSpeaker={toggleSpeaker}
                    hasSpeakerOverlap={hasSpeakerOverlap}
                    speakers={availableSpeakers}
                />

                <SessionHybridConfig
                    isOnline={isOnline}
                    onIsOnlineChange={setIsOnline}
                    streamUrl={streamUrl}
                    onStreamUrlChange={setStreamUrl}
                    attendanceMethod={attendanceMethod}
                    onAttendanceMethodChange={setAttendanceMethod}
                />

                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t border-border">
                    <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
                        {t('action.cancel', 'Cancel')}
                    </Button>
                    <Button variant="default" onClick={handleSave} className="w-full sm:w-auto">
                        <Save className="mr-2 h-4 w-4" />
                        {t('action.save', 'Save Activity')}
                    </Button>
                </div>
            </div>
        </Dialog>
    );
}
