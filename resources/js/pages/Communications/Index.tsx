import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
    CampaignItem,
    MessageTemplate,
} from '@/mock/communications';
import { CampaignComposerModal } from './components/CampaignComposerModal';
import { TemplateEditorModal } from './components/TemplateEditorModal';
import { TemplatesGrid } from './components/TemplatesGrid';
import { CampaignsTable } from './components/CampaignsTable';
import { CommMetricCards } from './components/CommMetricCards';
import { AnnouncementsPanel } from './components/AnnouncementsPanel';
import { AssetsPanel } from './components/AssetsPanel';
import { EventSelection } from '@/components/EventSelection';
import { useTranslation } from '@/lib/i18n';
import { router } from '@inertiajs/react';
import { Send, Plus, Search, FileText, Megaphone, Link2 } from 'lucide-react';

interface CommunicationsProps {
    event?: { id: number; name: string } | null;
    availableEvents?: { id: number; name: string }[];
    initialCampaigns?: CampaignItem[];
    templates?: MessageTemplate[];
    audienceOptions?: any[];
    mailAvailable?: boolean;
    announcements?: { id: number; title: string; body: string; kind: string; status: string }[];
    assets?: { id: number; purpose: string; external_url?: string | null; path?: string | null; published_at?: string | null; visibility: string }[];
}

export default function CommunicationsIndex({
    event,
    availableEvents = [],
    initialCampaigns = [],
    templates = [],
    audienceOptions = [],
    mailAvailable = false,
    announcements = [],
    assets = [],
}: CommunicationsProps) {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<'campaigns' | 'templates' | 'announcements' | 'assets'>('campaigns');
    const [campaigns, setCampaigns] = useState<CampaignItem[]>(initialCampaigns);
    const [templateList, setTemplateList] = useState<MessageTemplate[]>(templates);
    const [search, setSearch] = useState('');
    const [isComposerOpen, setIsComposerOpen] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<MessageTemplate | null>(null);
    const [recipientPreview, setRecipientPreview] = useState<{ campaignId: string; valid: number; missing: number; invalid: number } | null>(null);
    const [notification, setNotification] = useState<string | null>(null);
    const [announcementForm, setAnnouncementForm] = useState({ title: '', body: '', kind: 'general' });
    const [linkForm, setLinkForm] = useState({ url: '', purpose: 'documentation', visibility: 'participant' });
    const [assetFile, setAssetFile] = useState<File | null>(null);

    useEffect(() => setCampaigns(initialCampaigns), [initialCampaigns]);

    const filteredCampaigns = campaigns.filter(
        (c) =>
            c.title.toLowerCase().includes(search.toLowerCase()) ||
            c.reference.toLowerCase().includes(search.toLowerCase()) ||
            c.audienceLabel.toLowerCase().includes(search.toLowerCase()),
    );

    const totalDelivered = campaigns
        .filter((c) => c.status === 'sent')
        .reduce((acc, c) => acc + c.recipientCount, 0);

    const totalQueued = campaigns
        .filter((c) => c.status === 'queued')
        .reduce((acc, c) => acc + c.recipientCount, 0);

    const handleNewCampaign = (newCamp: CampaignItem) => {
        if (!event) { return; }
        router.post(
            `/events/${event.id}/communications/campaigns`,
            { title: newCamp.title, subject: newCamp.subject, bodyContent: newCamp.bodyContent, audience: newCamp.audience },
            { preserveScroll: true, onSuccess: () => setIsComposerOpen(false) },
        );
    };

    const handleUpdateTemplate = (updated: MessageTemplate) => {
        setTemplateList((prev) => prev.map((tpl) => (tpl.id === updated.id ? updated : tpl)));
    };

    const handlePreview = async (campaign: CampaignItem) => {
        if (!event) { return; }
        const token = decodeURIComponent(document.cookie.split('; ').find((cookie) => cookie.startsWith('XSRF-TOKEN='))?.split('=')[1] ?? '');
        const response = await fetch(`/events/${event.id}/communications/campaigns/${campaign.id}/preview`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': token, Accept: 'application/json' },
            body: JSON.stringify({ category_ids: [] }),
        });
        if (!response.ok) {
            setNotification('Pratinjau penerima gagal dimuat.');
            return;
        }
        setRecipientPreview({ campaignId: campaign.id, ...await response.json() });
    };

    const handleApprove = (campaign: CampaignItem) => {
        if (!event || recipientPreview?.campaignId !== campaign.id) { return; }
        router.post(`/events/${event.id}/communications/campaigns/${campaign.id}/approve`, { category_ids: [] }, {
            onSuccess: () => setRecipientPreview(null), preserveScroll: true,
        });
    };

    const handleSend = (campaign: CampaignItem) => {
        if (!event || !mailAvailable) { return; }
        router.post(`/events/${event.id}/communications/campaigns/${campaign.id}/send`, {}, { preserveScroll: true });
    };

    const handleAnnouncement = (formEvent: React.FormEvent) => {
        formEvent.preventDefault();
        if (!event) { return; }
        const path = announcementForm.kind === 'schedule_change' ? 'schedule-changes' : 'announcements';
        router.post(`/events/${event.id}/communications/${path}`, {
            title: announcementForm.title, body: announcementForm.body,
            audience_type: 'all', audience_ids: [],
        }, { preserveScroll: true, onSuccess: () => setAnnouncementForm({ title: '', body: '', kind: 'general' }) });
    };

    const handleLink = (formEvent: React.FormEvent) => {
        formEvent.preventDefault();
        if (!event) { return; }
        router.post(`/events/${event.id}/communications/links`, linkForm, { preserveScroll: true });
    };

    const handleAssetUpload = (formEvent: React.FormEvent) => {
        formEvent.preventDefault();
        if (!event || !assetFile) { return; }
        router.post(`/events/${event.id}/communications/assets`, {
            file: assetFile, purpose: 'documentation', visibility: linkForm.visibility,
        }, { forceFormData: true, preserveScroll: true });
    };

    if (!event) {
        return <EventSelection title="Komunikasi" section="communications" events={availableEvents} />;
    }

    return (
        <AdminLayout>
            <Head title={t('comm.pageTitle', 'Broadcast Campaigns & Communications')} />

            <PageHeader
                title={t('comm.pageTitle', 'Communications & Broadcast')}
                description={t('comm.pageDesc', 'Manage targeted participant email dispatches, credentials, and message templates with approval gate controls.')}
                breadcrumbs={[{ label: 'Operations' }, { label: 'Communications' }]}
                action={
                    <Button variant="default" onClick={() => setIsComposerOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        {t('comm.actionCreate', 'New Broadcast Campaign')}
                    </Button>
                }
            />

            <CommMetricCards totalDelivered={totalDelivered} totalQueued={totalQueued} templateCount={templates.length} />

            <div className="flex border-b border-border mb-6 overflow-x-auto no-scrollbar">
                <button
                    type="button"
                    onClick={() => setActiveTab('campaigns')}
                    className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition-colors select-none shrink-0 whitespace-nowrap min-h-[44px] ${
                        activeTab === 'campaigns'
                            ? 'border-primary text-foreground font-semibold'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                >
                    <Send className="h-4 w-4" />
                    {t('comm.tabCampaigns', 'Broadcast History & Queue')}
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('templates')}
                    className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition-colors select-none shrink-0 whitespace-nowrap min-h-[44px] ${
                        activeTab === 'templates'
                            ? 'border-primary text-foreground font-semibold'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                >
                    <FileText className="h-4 w-4" />
                    {t('comm.tabTemplates', 'Message Templates')}
                </button>
                <button type="button" onClick={() => setActiveTab('announcements')}
                    className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition-colors select-none shrink-0 whitespace-nowrap min-h-[44px] ${activeTab === 'announcements' ? 'border-primary text-foreground font-semibold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                >
                    <Megaphone className="h-4 w-4" />
                    Pengumuman
                </button>
                <button type="button" onClick={() => setActiveTab('assets')}
                    className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition-colors select-none shrink-0 whitespace-nowrap min-h-[44px] ${activeTab === 'assets' ? 'border-primary text-foreground font-semibold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                >
                    <Link2 className="h-4 w-4" />
                    Aset & Tautan
                </button>
            </div>

            {activeTab === 'campaigns' ? (
                <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder={t('comm.searchCampaigns', 'Search campaigns by title, ref or audience...')}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9"
                            />
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {filteredCampaigns.length} {t('comm.campaignsFound', 'campaigns logged')}
                        </div>
                    </div>

                    {notification && <p role="alert" className="mb-3 text-sm text-destructive">{notification}</p>}
                    {recipientPreview && (
                        <div className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border p-3 text-sm">
                            <span>{recipientPreview.valid} valid · {recipientPreview.missing} tanpa email · {recipientPreview.invalid} email tidak valid</span>
                            <Button size="sm" onClick={() => {
                                const campaign = campaigns.find((item) => item.id === recipientPreview.campaignId);
                                if (campaign) { handleApprove(campaign); }
                            }}>Setujui snapshot penerima</Button>
                        </div>
                    )}
                    <CampaignsTable campaigns={filteredCampaigns} onPreview={handlePreview} onSend={handleSend} mailAvailable={mailAvailable} />
                </div>
            ) : activeTab === 'announcements' ? (
                <AnnouncementsPanel
                    event={event}
                    announcements={announcements}
                    form={announcementForm}
                    onFormChange={setAnnouncementForm}
                    onSubmit={handleAnnouncement}
                />
            ) : activeTab === 'assets' ? (
                <AssetsPanel
                    event={event}
                    assets={assets}
                    linkForm={linkForm}
                    onLinkFormChange={setLinkForm}
                    assetFile={assetFile}
                    onAssetFileChange={setAssetFile}
                    onLinkSubmit={handleLink}
                    onAssetUpload={handleAssetUpload}
                />
            ) : (
                <TemplatesGrid
                    templates={templateList}
                    onSelectTemplate={(tpl) => setSelectedTemplate(tpl)}
                />
            )}

            <CampaignComposerModal
                open={isComposerOpen}
                onClose={() => setIsComposerOpen(false)}
                onDispatch={handleNewCampaign}
                audienceOptions={audienceOptions}
            />

            <TemplateEditorModal
                open={selectedTemplate !== null}
                template={selectedTemplate}
                onClose={() => setSelectedTemplate(null)}
                onSave={handleUpdateTemplate}
            />
        </AdminLayout>
    );
}
