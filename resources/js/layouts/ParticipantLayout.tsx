import React from 'react';
import { Link } from '@inertiajs/react';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { LanguageToggle } from '@/components/LanguageToggle';

export interface ParticipantLayoutProps {
    eventName?: string;
    guestName?: string;
    children: React.ReactNode;
}

export function ParticipantLayout({
    eventName = 'Global Tech Summit 2026',
    children,
}: ParticipantLayoutProps) {
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <header className="border-b border-border bg-card/80 backdrop-blur-xs sticky top-0 z-30">
                <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <Link
                            href="/"
                            className="min-h-[44px] min-w-[44px] -ml-2 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground text-xs flex items-center justify-center gap-1 shrink-0"
                            aria-label="Back to Portal Home"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            <span className="hidden sm:inline">Portal Home</span>
                        </Link>
                        <div className="flex items-center gap-1.5 min-w-0">
                            <Sparkles className="h-4 w-4 text-primary-foreground bg-primary rounded-xs p-0.5 shrink-0" />
                            <span className="font-semibold text-sm truncate max-w-[140px] sm:max-w-none">{eventName}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <LanguageToggle />
                    </div>
                </div>
            </header>

            <main className="flex-1 w-full max-w-2xl mx-auto p-4 sm:p-6 space-y-6">
                {children}
            </main>

            <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
                <p>Protected Event Guest Access · No Public Directory</p>
            </footer>
        </div>
    );
}
