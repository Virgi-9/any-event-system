import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { LanguageToggle } from '@/components/LanguageToggle';
import { ThemeToggle } from '@/components/ThemeToggle';
import { mockTicketCategories, TicketCategory, InvitedGuest } from '@/mock/registration';
import { RegistrationSuccessCard } from './components/RegistrationSuccessCard';
import { RsvpActionBox } from './components/RsvpActionBox';
import { TicketCategorySelector } from './components/TicketCategorySelector';
import { useTranslation } from '@/lib/i18n';
import {
    Ticket,
    CheckCircle2,
    ArrowLeft,
    UserCheck,
} from 'lucide-react';

export default function Register() {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<'register' | 'rsvp'>('register');
    const [selectedCategory, setSelectedCategory] = useState<TicketCategory>(mockTicketCategories[0]);

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [company, setCompany] = useState('');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [successData, setSuccessData] = useState<{
        type: 'registration' | 'rsvp';
        name: string;
        ticket: string;
        reference: string;
    } | null>(null);

    const handleSubmitRegistration = (e: React.FormEvent) => {
        e.preventDefault();
        if (!fullName.trim() || !email.trim()) return;

        setIsSubmitting(true);
        setTimeout(() => {
            setIsSubmitting(false);
            const refCode = `PAR-${Math.floor(1000 + Math.random() * 9000)}-ID`;
            setSuccessData({
                type: 'registration',
                name: fullName,
                ticket: selectedCategory.name,
                reference: refCode,
            });
        }, 600);
    };

    const handleRsvpSuccess = (guest: InvitedGuest, status: 'accepted' | 'declined') => {
        setSuccessData({
            type: 'rsvp',
            name: guest.name,
            ticket: `${guest.category} (${status === 'accepted' ? 'Confirmed' : 'Declined'})`,
            reference: guest.reference,
        });
    };

    const handleReset = () => {
        setSuccessData(null);
        setFullName('');
        setEmail('');
        setPhone('');
        setCompany('');
        setNotes('');
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <Head title={t('register.pageTitle', 'Event Registration & RSVP')} />

            {/* Header Publik */}
            <header className="border-b border-border bg-card sticky top-0 z-30 select-none">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="h-7 w-7 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold text-xs">
                                EP
                            </div>
                            <div className="leading-tight">
                                <span className="text-sm font-semibold text-foreground group-hover:text-foreground/80">
                                    Summit 2026
                                </span>
                            </div>
                        </Link>
                    </div>

                    <div className="flex items-center gap-2">
                        <LanguageToggle />
                        <ThemeToggle />
                        <Link href="/" className="ml-1">
                            <Button variant="ghost" size="sm" className="gap-1 text-xs min-h-[44px]">
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Back to Overview</span>
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Content Container (Max width 720px sesuai PRD) */}
            <main className="flex-1 max-w-[720px] w-full mx-auto px-4 py-8 space-y-6">
                {!successData ? (
                    <>
                        <div className="space-y-1.5 text-center">
                            <Badge variant="primary" className="mb-1 text-xs">
                                Official Pass Registration
                            </Badge>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                                {t('register.pageTitle', 'Event Registration & RSVP')}
                            </h1>
                            <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">
                                {t(
                                    'register.pageDesc',
                                    'Register your attendance for Event Management System Adaro-Alamtri or confirm official delegate RSVP.',
                                )}
                            </p>
                        </div>

                        {/* Navigation Tabs */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1 rounded-lg bg-secondary border border-border">
                            <button
                                type="button"
                                onClick={() => setActiveTab('register')}
                                className={`min-h-[44px] py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${
                                    activeTab === 'register'
                                        ? 'bg-card text-foreground font-semibold shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <Ticket className="h-4 w-4" />
                                {t('register.tabRegister', '1. New Registration')}
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('rsvp')}
                                className={`min-h-[44px] py-2 px-3 text-xs sm:text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${
                                    activeTab === 'rsvp'
                                        ? 'bg-card text-foreground font-semibold shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <UserCheck className="h-4 w-4" />
                                {t('register.tabRsvp', '2. Delegate RSVP Confirmation')}
                            </button>
                        </div>

                        {activeTab === 'register' ? (
                            <form onSubmit={handleSubmitRegistration} className="space-y-5">
                                <TicketCategorySelector
                                    categories={mockTicketCategories}
                                    selectedCategory={selectedCategory}
                                    onSelect={setSelectedCategory}
                                />

                                {/* Form Fields */}
                                <Card>
                                    <CardHeader className="p-5 pb-3">
                                        <CardTitle className="text-base">Attendee Information</CardTitle>
                                        <CardDescription className="text-xs">
                                            Ticket will be registered under your official name.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="p-5 pt-0 space-y-3.5">
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-foreground">
                                                {t('register.fullName', 'Full Legal Name')} *
                                            </label>
                                            <Input
                                                required
                                                value={fullName}
                                                onChange={(e) => setFullName(e.target.value)}
                                                placeholder={t('register.fullNamePlaceholder', 'e.g. Sarah Jenkins')}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div className="space-y-1">
                                                <label className="text-xs font-semibold text-foreground">
                                                    {t('register.email', 'Corporate / Active Email')} *
                                                </label>
                                                <Input
                                                    required
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    placeholder={t('register.emailPlaceholder', 'e.g. sarah.j@acme.com')}
                                                />
                                            </div>

                                            <div className="space-y-1">
                                                <label className="text-xs font-semibold text-foreground">
                                                    {t('register.phone', 'WhatsApp / Phone Number')}
                                                </label>
                                                <Input
                                                    type="tel"
                                                    value={phone}
                                                    onChange={(e) => setPhone(e.target.value)}
                                                    placeholder={t('register.phonePlaceholder', 'e.g. +62 812 3456 7890')}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-foreground">
                                                {t('register.company', 'Company / Institution')}
                                            </label>
                                            <Input
                                                value={company}
                                                onChange={(e) => setCompany(e.target.value)}
                                                placeholder={t('register.companyPlaceholder', 'e.g. Acme Cloud Solutions')}
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-foreground">
                                                {t('register.notes', 'Special Dietary / Access Requirements')}
                                            </label>
                                            <Input
                                                value={notes}
                                                onChange={(e) => setNotes(e.target.value)}
                                                placeholder={t('register.notesPlaceholder', 'Optional: vegetarian, wheelchair, etc.')}
                                            />
                                        </div>

                                        <Button
                                            type="submit"
                                            size="lg"
                                            variant="default"
                                            isLoading={isSubmitting}
                                            className="w-full gap-2 mt-2"
                                        >
                                            <CheckCircle2 className="h-4 w-4" />
                                            {t('register.submitBtn', 'Complete Registration')}
                                        </Button>
                                    </CardContent>
                                </Card>
                            </form>
                        ) : (
                            <RsvpActionBox onRsvpSuccess={handleRsvpSuccess} />
                        )}
                    </>
                ) : (
                    <RegistrationSuccessCard
                        type={successData.type}
                        participantName={successData.name}
                        ticketName={successData.ticket}
                        reference={successData.reference}
                        onReset={handleReset}
                    />
                )}
            </main>

            <footer className="border-t border-border py-4 text-center text-xs text-muted-foreground select-none">
                Event Management System Adaro-Alamtri. Reusable Operations Platform.
            </footer>
        </div>
    );
}
