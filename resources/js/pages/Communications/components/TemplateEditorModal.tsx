import React, { useState, useEffect } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { FormField, Label } from '@/components/ui/FormField';
import { MessageTemplate } from '@/mock/communications';
import { useTranslation } from '@/lib/i18n';
import { FileText, Save, Check, Copy } from 'lucide-react';

interface TemplateEditorModalProps {
    open: boolean;
    template: MessageTemplate | null;
    onClose: () => void;
    onSave: (updatedTemplate: MessageTemplate) => void;
}

export function TemplateEditorModal({
    open,
    template,
    onClose,
    onSave,
}: TemplateEditorModalProps) {
    const { t } = useTranslation();
    const [title, setTitle] = useState('');
    const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const [copiedVar, setCopiedVar] = useState<string | null>(null);

    useEffect(() => {
        if (template) {
            setTitle(template.title);
            setSubject(template.subject);
            setBody(template.body);
        }
    }, [template]);

    if (!template) return null;

    const handleCopy = (variable: string) => {
        setBody((prev) => `${prev} ${variable} `);
        setCopiedVar(variable);
        setTimeout(() => setCopiedVar(null), 1500);
    };

    const handleSave = () => {
        onSave({
            ...template,
            title,
            subject,
            body,
            updatedAt: 'Just now',
        });
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            title={t('comm.templateModalTitle', 'Inspect & Customize Message Template')}
            description={t('comm.templateModalDesc', 'Pre-configured email schema with dynamic tokens for automated event dispatches.')}
            maxWidth="lg"
        >
            <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between pb-2 border-b border-border">
                    <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-semibold text-foreground font-sans">{title}</span>
                    </div>
                    <Badge variant="outline" className="uppercase text-[10px] tracking-wider font-mono">
                        {template.category}
                    </Badge>
                </div>

                <FormField>
                    <Label htmlFor="tpl-title">{t('comm.templateNameLabel', 'Template Internal Identifier')}</Label>
                    <Input
                        id="tpl-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </FormField>

                <FormField>
                    <Label htmlFor="tpl-subject">{t('comm.templateSubjectLabel', 'Subject Line Pattern')}</Label>
                    <Input
                        id="tpl-subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                    />
                </FormField>

                <FormField>
                    <div className="flex items-center justify-between pb-1">
                        <Label htmlFor="tpl-body">{t('comm.templateBodyLabel', 'Body Template Content')}</Label>
                        <span className="text-xs text-muted-foreground">
                            {t('comm.clickToInsert', 'Click to insert token')}
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-2">
                        {template.variables.map((variable) => (
                            <button
                                key={variable}
                                type="button"
                                onClick={() => handleCopy(variable)}
                                className="inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded-sm bg-secondary text-secondary-foreground hover:bg-accent border border-border transition-colors select-none"
                            >
                                {copiedVar === variable ? (
                                    <Check className="h-3 w-3 text-emerald-600" />
                                ) : (
                                    <Copy className="h-3 w-3 text-muted-foreground" />
                                )}
                                {variable}
                            </button>
                        ))}
                    </div>

                    <textarea
                        id="tpl-body"
                        rows={7}
                        className="flex w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground font-sans shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                    />
                </FormField>

                <div className="flex items-center justify-between pt-3 border-t border-border">
                    <span className="text-xs text-muted-foreground">
                        {t('comm.lastModified', 'Last modified:')} {template.updatedAt}
                    </span>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" onClick={onClose}>
                            {t('action.cancel', 'Cancel')}
                        </Button>
                        <Button variant="default" onClick={handleSave}>
                            <Save className="mr-2 h-4 w-4" />
                            {t('action.save', 'Save Changes')}
                        </Button>
                    </div>
                </div>
            </div>
        </Dialog>
    );
}
