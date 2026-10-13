import React from 'react';
import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { useTranslation } from '@/lib/i18n';
import { useTheme, Theme } from '@/lib/theme';
import { Sun, Moon, Laptop, CheckCircle2, Sliders, Info } from 'lucide-react';

export default function SettingsIndex() {
    const { t } = useTranslation();
    const { theme, resolvedTheme, setTheme } = useTheme();

    const themeOptions: {
        id: Theme;
        title: string;
        desc: string;
        icon: React.ComponentType<{ className?: string }>;
        previewBg: string;
        previewFg: string;
    }[] = [
        {
            id: 'light',
            title: t('settings.light', 'Light Mode'),
            desc: t('settings.lightDesc', 'High-contrast light appearance suited for daytime and brightly lit rooms.'),
            icon: Sun,
            previewBg: 'bg-white border-zinc-200',
            previewFg: 'text-zinc-900',
        },
        {
            id: 'dark',
            title: t('settings.dark', 'Dark Mode'),
            desc: t('settings.darkDesc', 'Low-glare dark appearance designed for extended operational sessions.'),
            icon: Moon,
            previewBg: 'bg-zinc-950 border-zinc-800',
            previewFg: 'text-zinc-100',
        },
        {
            id: 'system',
            title: t('settings.system', 'Auto / System'),
            desc: t('settings.systemDesc', 'Synchronizes automatically with your device operating system theme.'),
            icon: Laptop,
            previewBg: 'bg-gradient-to-r from-white to-zinc-950 border-zinc-300 dark:border-zinc-800',
            previewFg: 'text-foreground',
        },
    ];

    return (
        <AdminLayout>
            <Head title={t('settings.title', 'Settings')} />

            <PageHeader
                title={t('settings.title', 'Settings')}
                description={t('settings.desc', 'Configure operational workstation preferences and lighting appearance mode.')}
                breadcrumbs={[{ label: 'Admin' }, { label: t('nav.settings', 'Settings') }]}
            />

            <div className="space-y-6 max-w-4xl">
                <Card>
                    <CardHeader>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Sliders className="h-4 w-4" />
                                    {t('settings.themeSection', 'Lighting & Theme Mode')}
                                </CardTitle>
                                <CardDescription className="mt-1">
                                    {t('settings.themeSectionDesc', 'Choose your preferred visual lighting mode for the operations interface.')}
                                </CardDescription>
                            </div>
                            <Badge variant="primary" className="w-fit font-mono text-xs">
                                {t('settings.activeBadge', 'Active')}: {theme.toUpperCase()} ({resolvedTheme.toUpperCase()})
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {themeOptions.map((opt) => {
                                const Icon = opt.icon;
                                const isSelected = theme === opt.id;

                                return (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => setTheme(opt.id)}
                                        className={`group relative text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${
                                            isSelected
                                                ? 'border-primary ring-2 ring-primary/40 bg-accent/40 shadow-xs'
                                                : 'border-border bg-card hover:bg-muted/30 hover:border-border/80'
                                        }`}
                                    >
                                        <div className="space-y-3 w-full">
                                            <div className="flex items-center justify-between">
                                                <div
                                                    className={`h-10 w-10 rounded-lg flex items-center justify-center border ${
                                                        isSelected
                                                            ? 'bg-primary text-primary-foreground border-primary'
                                                            : 'bg-muted text-muted-foreground border-border group-hover:text-foreground'
                                                    }`}
                                                >
                                                    <Icon className="h-5 w-5" />
                                                </div>

                                                {isSelected && (
                                                    <div className="flex items-center gap-1 text-xs font-semibold text-primary">
                                                        <CheckCircle2 className="h-4 w-4" />
                                                    </div>
                                                )}
                                            </div>

                                            <div>
                                                <h3 className="font-semibold text-sm text-foreground">
                                                    {opt.title}
                                                </h3>
                                                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                                    {opt.desc}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-[11px] text-muted-foreground">
                                            <span>Display Sample</span>
                                            <div className={`h-4 w-12 rounded border ${opt.previewBg}`} />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="pt-2">
                            <Alert variant="neutral" icon={<Info className="h-4 w-4 text-foreground" />} title="Persistent Storage">
                                {t('settings.storageNotice', 'Preference is automatically stored in your browser session and persists across reloads.')}
                            </Alert>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
