import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MessageTemplate } from '@/mock/communications';
import { useTranslation } from '@/lib/i18n';
import { Settings2 } from 'lucide-react';

interface TemplatesGridProps {
    templates: MessageTemplate[];
    onSelectTemplate: (template: MessageTemplate) => void;
}

export function TemplatesGrid({ templates, onSelectTemplate }: TemplatesGridProps) {
    const { t } = useTranslation();

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((tpl) => (
                <Card key={tpl.id} className="flex flex-col justify-between">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between mb-1.5">
                            <Badge variant="outline" className="uppercase text-[10px] font-mono">
                                {tpl.category}
                            </Badge>
                            <span className="text-xs text-muted-foreground">{tpl.updatedAt}</span>
                        </div>
                        <CardTitle className="text-base font-semibold text-foreground font-sans">
                            {tpl.title}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            <strong>{t('comm.subjectPreview', 'Subject:')}</strong> {tpl.subject}
                        </p>
                    </CardHeader>
                    <CardContent className="pt-0">
                        <div className="p-2.5 rounded-md bg-muted/50 border border-border text-xs text-foreground font-sans line-clamp-3 mb-3 whitespace-pre-wrap">
                            {tpl.body}
                        </div>
                        <div className="flex flex-wrap gap-1 mb-4">
                            {tpl.variables.slice(0, 3).map((v) => (
                                <span
                                    key={v}
                                    className="text-[10px] font-mono bg-card px-1.5 py-0.5 rounded border border-border text-muted-foreground"
                                >
                                    {v}
                                </span>
                            ))}
                            {tpl.variables.length > 3 && (
                                <span className="text-[10px] font-mono text-muted-foreground pt-0.5">
                                    +{tpl.variables.length - 3} {t('comm.moreTokens', 'more')}
                                </span>
                            )}
                        </div>
                        <Button
                            variant="secondary"
                            size="sm"
                            className="w-full"
                            onClick={() => onSelectTemplate(tpl)}
                        >
                            <Settings2 className="mr-2 h-3.5 w-3.5" />
                            {t('comm.customizeTemplate', 'Customize Template')}
                        </Button>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
