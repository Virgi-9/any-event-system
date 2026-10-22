import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
    CampaignItem,
    MessageTemplate,
} from '@/mock/communications';
import { CampaignComposerModal } from './components/CampaignComposerModal';
import { TemplateEditorModal } from './components/TemplateEditorModal';
import { TemplatesGrid } from './components/TemplatesGrid';
import { useTranslation } from '@/lib/i18n';
import { router } from '@inertiajs/react';
import {
    Mail,
    Send,
    Plus,
    Search,
    Clock,
    CheckCircle2,
    FileText,
    ShieldCheck,
} from 'lucide-react';

interface CommunicationsProps {
    event?: { id: number; name: string };
    initialCampaigns?: CampaignItem[];
    templates?: MessageTemplate[];
    audienceOptions?: any[];
}

export default function CommunicationsIndex({
    event,
    initialCampaigns = [],
    templates = [],
}: CommunicationsProps) {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<'campaigns' | 'templates'>('campaigns');
    const [campaigns, setCampaigns] = useState<CampaignItem[]>(initialCampaigns);
    const [templateList, setTemplateList] = useState<MessageTemplate[]>(templates);
    const [search, setSearch] = useState('');
    const [isComposerOpen, setIsComposerOpen] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<MessageTemplate | null>(null);

    const filteredCampaigns = campaigns.filter(
        (c) =>
            c.title.toLowerCase().includes(search.toLowerCase()) ||
            c.reference.toLowerCase().includes(search.toLowerCase()) ||
            c.audienceLabel.toLowerCase().includes(search.toLowerCase()),
    );

    const handleNewCampaign = (newCamp: CampaignItem) => {
        router.post(
            '/communications',
            {
                title: newCamp.title,
                subject: newCamp.subject,
                bodyContent: newCamp.bodyContent,
                audience: newCamp.audience,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCampaigns((prev) => [newCamp, ...prev]);
                },
            }
        );
    };

    const handleUpdateTemplate = (updated: MessageTemplate) => {
        setTemplateList((prev) => prev.map((tpl) => (tpl.id === updated.id ? updated : tpl)));
    };

    const totalDelivered = campaigns
        .filter((c) => c.status === 'sent')
        .reduce((acc, c) => acc + c.recipientCount, 0);

    const totalQueued = campaigns
        .filter((c) => c.status === 'queued')
        .reduce((acc, c) => acc + c.recipientCount, 0);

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

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between p-3 sm:p-6 pb-1 sm:pb-2 space-y-0 gap-1">
                        <CardTitle className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-muted-foreground truncate">
                            {t('comm.metricTotalSent', 'Delivered Dispatches')}
                        </CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    </CardHeader>
                    <CardContent className="p-3 sm:p-6 pt-0">
                        <div className="text-xl sm:text-2xl font-bold font-mono text-foreground">{totalDelivered.toLocaleString()}</div>
                        <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
                            {t('comm.metricZeroAutoNote', 'Zero auto-messages policy active')}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between p-3 sm:p-6 pb-1 sm:pb-2 space-y-0 gap-1">
                        <CardTitle className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-muted-foreground truncate">
                            {t('comm.metricInQueue', 'In Background Queue')}
                        </CardTitle>
                        <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                    </CardHeader>
                    <CardContent className="p-3 sm:p-6 pt-0">
                        <div className="text-xl sm:text-2xl font-bold font-mono text-foreground">{totalQueued.toLocaleString()}</div>
                        <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
                            {t('comm.metricQueueStatus', 'Awaiting worker execution')}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between p-3 sm:p-6 pb-1 sm:pb-2 space-y-0 gap-1">
                        <CardTitle className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-muted-foreground truncate">
                            {t('comm.metricTemplates', 'Configured Templates')}
                        </CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                    </CardHeader>
                    <CardContent className="p-3 sm:p-6 pt-0">
                        <div className="text-xl sm:text-2xl font-bold font-mono text-foreground">{templates.length}</div>
                        <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
                            {t('comm.metricTemplatesNote', 'Dynamic variable tokenization')}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between p-3 sm:p-6 pb-1 sm:pb-2 space-y-0 gap-1">
                        <CardTitle className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-muted-foreground truncate">
                            {t('comm.metricIdempotency', 'Delivery Security')}
                        </CardTitle>
                        <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                    </CardHeader>
                    <CardContent className="p-3 sm:p-6 pt-0">
                        <div className="text-xl sm:text-2xl font-bold font-mono text-foreground">100%</div>
                        <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">
                            {t('comm.metricIdempotencyNote', 'Idempotent provider keys enforced')}
                        </p>
                    </CardContent>
                </Card>
            </div>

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

                    <Card>
                        <Table minWidth="min-w-[640px]">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t('comm.colRef', 'Reference')}</TableHead>
                                    <TableHead>{t('comm.colTitle', 'Campaign Name & Subject')}</TableHead>
                                    <TableHead>{t('comm.colAudience', 'Audience Scope')}</TableHead>
                                    <TableHead>{t('comm.colRecipients', 'Recipients')}</TableHead>
                                    <TableHead>{t('comm.colStatus', 'Status')}</TableHead>
                                    <TableHead>{t('comm.colTimestamp', 'Dispatch Timestamp')}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredCampaigns.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                            {t('comm.emptyCampaigns', 'No broadcast campaigns matching the query.')}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredCampaigns.map((camp) => (
                                        <TableRow key={camp.id}>
                                            <TableCell className="font-mono text-xs font-medium text-muted-foreground">
                                                {camp.reference}
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-medium text-foreground text-sm">{camp.title}</div>
                                                <div className="text-xs text-muted-foreground truncate max-w-xs sm:max-w-md">
                                                    {camp.subject}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="secondary" className="text-xs">
                                                    {camp.audienceLabel}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-mono text-xs font-semibold text-foreground">
                                                    {camp.recipientCount} {t('comm.recipientsUnit', 'sent')}
                                                </div>
                                                {camp.missingContactCount > 0 && (
                                                    <div className="text-[11px] text-amber-500 font-mono">
                                                        {camp.missingContactCount} {t('comm.missingSkipped', 'skipped')}
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {camp.status === 'sent' && (
                                                    <Badge variant="primary" className="bg-emerald-600 text-white hover:bg-emerald-700">
                                                        {t('status.sent', 'Delivered')}
                                                    </Badge>
                                                )}
                                                {camp.status === 'queued' && (
                                                    <Badge variant="outline" className="border-amber-500 text-amber-600 dark:text-amber-400">
                                                        {t('status.queued', 'Queued')}
                                                    </Badge>
                                                )}
                                                {camp.status === 'draft' && (
                                                    <Badge variant="secondary">
                                                        {t('status.draft', 'Draft')}
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground font-mono">
                                                {camp.sentAt || t('comm.notSentYet', 'Pending dispatch')}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </div>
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
