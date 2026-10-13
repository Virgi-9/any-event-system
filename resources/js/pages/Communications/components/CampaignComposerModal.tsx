import React, { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { FormField, Label } from '@/components/ui/FormField';
import {
    mockAudienceOptions,
    mockTemplates,
    AudienceCategory,
    CampaignItem,
} from '@/mock/communications';
import { useTranslation } from '@/lib/i18n';
import {
    Mail,
    Send,
    AlertTriangle,
    Eye,
    CheckCircle2,
    ArrowRight,
    ArrowLeft,
    Smartphone,
    Monitor,
    Sparkles,
} from 'lucide-react';

interface CampaignComposerModalProps {
    open: boolean;
    onClose: () => void;
    onDispatch: (campaign: CampaignItem) => void;
}

export function CampaignComposerModal({
    open,
    onClose,
    onDispatch,
}: CampaignComposerModalProps) {
    const { t } = useTranslation();
    const [step, setStep] = useState<'compose' | 'review'>('compose');
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState('');
    const [audience, setAudience] = useState<AudienceCategory>('all');
    const [selectedTemplateId, setSelectedTemplateId] = useState('');
    const [body, setBody] = useState('');
    const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
    const [isConfirmed, setIsConfirmed] = useState(false);

    const activeAudience =
        mockAudienceOptions.find((a) => a.id === audience) || mockAudienceOptions[0];

    const handleTemplateSelect = (templateId: string) => {
        setSelectedTemplateId(templateId);
        const tpl = mockTemplates.find((t) => t.id === templateId);
        if (tpl) {
            setSubject(tpl.subject);
            setBody(tpl.body);
            if (!title) {
                setTitle(tpl.title);
            }
        }
    };

    const insertVariable = (variable: string) => {
        setBody((prev) => `${prev} ${variable} `);
    };

    const handleConfirmDispatch = () => {
        const newCampaign: CampaignItem = {
            id: `cmp_${Date.now()}`,
            reference: `CMP-${Date.now().toString().slice(-4)}`,
            title: title || t('comm.untitledCampaign', 'Untitled Broadcast'),
            subject: subject || t('comm.untitledSubject', 'Important Event Update'),
            channel: 'email',
            audience,
            audienceLabel: activeAudience.label,
            recipientCount: activeAudience.totalCount - activeAudience.missingCount,
            missingContactCount: activeAudience.missingCount,
            status: 'queued',
            sentAt: null,
            createdBy: 'Current Operator',
            bodyContent: body,
        };
        onDispatch(newCampaign);
        onClose();
        setStep('compose');
        setIsConfirmed(false);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title={
                step === 'compose'
                    ? t('comm.modalCreateTitle', 'Create Broadcast Campaign')
                    : t('comm.modalReviewTitle', 'Review & Approval Gate')
            }
            description={
                step === 'compose'
                    ? t('comm.modalCreateDesc', 'Select recipient audience, choose message template, and compose dispatch content.')
                    : t('comm.modalReviewDesc', 'Verify recipient metrics and message content before authorizing background job dispatch.')
            }
            maxWidth="xl"
        >
            {step === 'compose' ? (
                <div className="space-y-4 pt-2">
                    <FormField>
                        <Label htmlFor="camp-title">{t('comm.campaignTitleLabel', 'Internal Campaign Reference')}</Label>
                        <Input
                            id="camp-title"
                            placeholder={t('comm.campaignTitlePlaceholder', 'e.g. VIP Dinner Venue Announcement')}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </FormField>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField>
                            <Label htmlFor="camp-audience">{t('comm.audienceLabel', 'Recipient Audience Group')}</Label>
                            <select
                                id="camp-audience"
                                className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                value={audience}
                                onChange={(e) => setAudience(e.target.value as AudienceCategory)}
                            >
                                {mockAudienceOptions.map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                        {opt.label} ({opt.totalCount} recipients)
                                    </option>
                                ))}
                            </select>
                        </FormField>

                        <FormField>
                            <Label htmlFor="camp-template">{t('comm.loadTemplateLabel', 'Preset Message Template')}</Label>
                            <select
                                id="camp-template"
                                className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                value={selectedTemplateId}
                                onChange={(e) => handleTemplateSelect(e.target.value)}
                            >
                                <option value="">-- {t('comm.customDraftOption', 'Custom Draft')} --</option>
                                {mockTemplates.map((tpl) => (
                                    <option key={tpl.id} value={tpl.id}>
                                        {tpl.title}
                                    </option>
                                ))}
                            </select>
                        </FormField>
                    </div>

                    {activeAudience.missingCount > 0 && (
                        <Alert
                            variant="neutral"
                            title={t('comm.missingContactsTitle', 'Audience Contact Notice')}
                            icon={<AlertTriangle className="h-4 w-4 text-amber-500" />}
                        >
                            {activeAudience.missingCount} {t('comm.missingContactsDesc', 'participants in this filter lack valid email addresses and will be skipped.')}
                        </Alert>
                    )}

                    <FormField>
                        <Label htmlFor="camp-subject">{t('comm.subjectLabel', 'Email Subject Line')}</Label>
                        <Input
                            id="camp-subject"
                            placeholder={t('comm.subjectPlaceholder', 'Subject line visible to recipient...')}
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        />
                    </FormField>

                    <FormField>
                        <div className="flex items-center justify-between pb-1">
                            <Label htmlFor="camp-body">{t('comm.bodyLabel', 'Message Body')}</Label>
                            <span className="text-xs text-muted-foreground">
                                {t('comm.insertChips', 'Insert Dynamic Variable:')}
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                            {['{{guest_name}}', '{{qr_pass_link}}', '{{event_name}}', '{{assigned_room}}', '{{category}}'].map((v) => (
                                <button
                                    key={v}
                                    type="button"
                                    onClick={() => insertVariable(v)}
                                    className="font-mono text-xs px-2 py-0.5 rounded-sm bg-secondary text-secondary-foreground hover:bg-accent border border-border transition-colors select-none"
                                >
                                    {v}
                                </button>
                            ))}
                        </div>
                        <textarea
                            id="camp-body"
                            rows={6}
                            className="flex w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            placeholder={t('comm.bodyPlaceholder', 'Write email content here. Variables will be resolved per recipient...')}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                        />
                    </FormField>

                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
                        <Button variant="outline" onClick={onClose}>
                            {t('action.cancel', 'Cancel')}
                        </Button>
                        <Button
                            variant="default"
                            onClick={() => setStep('review')}
                            disabled={!title.trim() || !subject.trim() || !body.trim()}
                        >
                            {t('comm.nextReview', 'Proceed to Approval Gate')}
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="rounded-lg border border-border bg-muted/40 p-3">
                            <span className="text-xs text-muted-foreground block uppercase font-medium">{t('comm.metricAudience', 'Audience')}</span>
                            <span className="text-sm font-semibold text-foreground mt-0.5 block truncate">{activeAudience.label}</span>
                        </div>
                        <div className="rounded-lg border border-border bg-muted/40 p-3">
                            <span className="text-xs text-muted-foreground block uppercase font-medium">{t('comm.metricDeliverable', 'Deliverable Emails')}</span>
                            <span className="text-lg font-bold text-foreground font-mono">
                                {activeAudience.totalCount - activeAudience.missingCount}
                            </span>
                        </div>
                        <div className="rounded-lg border border-border bg-muted/40 p-3">
                            <span className="text-xs text-muted-foreground block uppercase font-medium">{t('comm.metricMissing', 'Missing Email')}</span>
                            <span className="text-lg font-bold text-muted-foreground font-mono">
                                {activeAudience.missingCount}
                            </span>
                        </div>
                    </div>

                    <div className="border border-border rounded-lg overflow-hidden bg-card">
                        <div className="bg-muted px-4 py-2 border-b border-border flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium text-foreground">
                                    {subject || t('comm.noSubject', 'No subject provided')}
                                </span>
                            </div>
                            <div className="flex items-center gap-1 border border-border rounded-md bg-card p-0.5">
                                <button
                                    type="button"
                                    onClick={() => setPreviewDevice('desktop')}
                                    className={`p-1 rounded-sm ${previewDevice === 'desktop' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'}`}
                                    aria-label="Desktop preview"
                                >
                                    <Monitor className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPreviewDevice('mobile')}
                                    className={`p-1 rounded-sm ${previewDevice === 'mobile' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'}`}
                                    aria-label="Mobile preview"
                                >
                                    <Smartphone className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>

                        <div className={`p-4 bg-card transition-all ${previewDevice === 'mobile' ? 'max-w-xs mx-auto border-x border-border my-2' : ''}`}>
                            <div className="text-xs text-muted-foreground mb-3 pb-2 border-b border-border">
                                <div><strong className="text-foreground">To:</strong> Budi Santoso &lt;budi.santoso@example.com&gt;</div>
                                <div><strong className="text-foreground">From:</strong> Global Tech Summit Operations &lt;noreply@eventplatform.id&gt;</div>
                            </div>
                            <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed font-sans">
                                {body
                                    .replace(/{{guest_name}}/g, 'Budi Santoso')
                                    .replace(/{{event_name}}/g, 'Global Tech & Gaming Summit 2026')
                                    .replace(/{{qr_pass_link}}/g, 'https://event.id/pass/EP-GUEST-1001')
                                    .replace(/{{assigned_room}}/g, 'Room 402, Tower B')
                                    .replace(/{{category}}/g, 'Speaker')}
                            </div>
                        </div>
                    </div>

                    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={isConfirmed}
                                onChange={(e) => setIsConfirmed(e.target.checked)}
                                className="mt-1 h-4 w-4 rounded border-input text-primary focus:ring-ring"
                            />
                            <div className="text-xs text-foreground">
                                <span className="font-medium block">{t('comm.confirmGateTitle', 'Authorize Asynchronous Dispatch')}</span>
                                <span className="text-muted-foreground block mt-0.5 leading-normal">
                                    {t('comm.confirmGateDesc', 'I confirm that audience filters are accurate and this campaign complies with PRD Zero Auto-Messages idempotency policies.')}
                                </span>
                            </div>
                        </label>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-border">
                        <Button variant="outline" onClick={() => setStep('compose')}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {t('action.back', 'Back to Edit')}
                        </Button>
                        <Button
                            variant="default"
                            onClick={handleConfirmDispatch}
                            disabled={!isConfirmed}
                        >
                            <Send className="mr-2 h-4 w-4" />
                            {t('comm.authorizeDispatchBtn', 'Authorize & Queue Blast')}
                        </Button>
                    </div>
                </div>
            )}
        </Dialog>
    );
}
