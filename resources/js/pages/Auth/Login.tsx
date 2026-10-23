import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Mail, Eye, EyeOff, ArrowLeft, ShieldCheck, Loader2, AlertCircle } from 'lucide-react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useTranslation } from '@/lib/i18n';

interface LoginProps {
    status?: string | null;
}

export default function Login({ status }: LoginProps) {
    const { t } = useTranslation();
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col justify-between selection:bg-primary selection:text-primary-foreground font-sans">
            <Head title={t('auth.pageTitle', 'Masuk Staf - Sistem Manajemen Acara')} />

            {/* Header Mini dengan Kontrol Tema dan Bahasa */}
            <header className="border-b border-border bg-card/60 backdrop-blur-xs sticky top-0 z-20">
                <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <div className="h-7 w-7 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold text-[9px] shadow-xs">
                            EMS
                        </div>
                        <div className="leading-tight">
                            <span className="text-xs uppercase font-mono tracking-wider text-muted-foreground block">
                                Console
                            </span>
                            <span className="text-sm font-semibold text-foreground group-hover:text-foreground/80">
                                EMS Adaro-Alamtri
                            </span>
                        </div>
                    </Link>

                    <div className="flex items-center gap-2">
                        <LanguageToggle />
                        <ThemeToggle />
                        <Link href="/">
                            <button
                                type="button"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">{t('action.back', 'Kembali')}</span>
                            </button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Split Card Container (Mengikuti struktur form.css dengan token warna design.md) */}
            <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-auto">
                <div className="w-full max-w-[850px] min-h-[520px] bg-card border border-border rounded-xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2 relative">
                    {/* Panel Kiri: Informasi Sambutan & Peran (Latar Netral Muted) */}
                    <div className="bg-muted/40 text-foreground p-8 sm:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-border order-2 md:order-1 relative">
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-black text-[10px] shadow-xs">
                                    EMS
                                </div>
                                <div>
                                    <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground block">
                                        Operasional Internal
                                    </span>
                                    <span className="text-base font-bold text-foreground leading-none">
                                    Event Management System Adaro-Alamtri
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-3 pt-2">
                                <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                                    {t('auth.welcomeTitle', 'Selamat Datang!')}
                                </h2>
                                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                                    {t(
                                        'auth.welcomeDesc',
                                        'Sistem manajemen dan operasional multi-event terpadu. Masuk menggunakan akun staf yang telah terdaftar untuk mengelola modul acara.',
                                    )}
                                </p>
                            </div>

                            <div className="space-y-2.5 pt-1 text-xs font-medium text-muted-foreground">
                                <div className="flex items-center gap-2.5">
                                    <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                                    <span>Akses aman berbasis peran staf operasional</span>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                                    <span>Verifikasi peserta dan pemindaian pass gerbang</span>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                                    <span>Manajemen bagasi, kamar, dan jadwal kompetisi</span>
                                </div>
                            </div>
                        </div>

                        <div className="pt-8">
                            <Link
                                href="/"
                                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-background hover:bg-accent text-foreground text-xs font-semibold transition-colors shadow-xs"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                <span>{t('auth.backHome', 'Kembali ke Beranda')}</span>
                            </Link>
                        </div>
                    </div>

                    {/* Panel Kanan: Form Login (Latar Card dengan Aksen Lime Primary) */}
                    <div className="bg-card text-card-foreground p-8 sm:p-10 flex flex-col justify-center order-1 md:order-2 relative">
                        <div className="w-full max-w-sm mx-auto space-y-6">
                            <div className="space-y-1 text-center md:text-left">
                                <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                                    {t('auth.loginTitle', 'Masuk ke Sistem')}
                                </h1>
                                <p className="text-xs sm:text-sm text-muted-foreground">
                                    {t('auth.loginDesc', 'Masukkan kredensial staf operasional yang terdaftar')}
                                </p>
                            </div>

                            {status && (
                                <div className="bg-primary/10 border border-primary/20 text-foreground text-xs rounded-lg p-3">
                                    {status}
                                </div>
                            )}

                            {errors.email && (
                                <div className="bg-destructive/10 border border-destructive/30 text-destructive text-xs rounded-lg p-3 flex items-start gap-2.5">
                                    <AlertCircle className="h-4 w-4 shrink-0 text-destructive mt-0.5" />
                                    <span>{errors.email}</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Input Email */}
                                <div className="space-y-1.5 text-left">
                                    <label
                                        htmlFor="email"
                                        className="block text-xs font-semibold text-foreground"
                                    >
                                        {t('auth.email', 'Alamat Email')}
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="email"
                                            type="email"
                                            name="email"
                                            required
                                            autoComplete="username"
                                            placeholder="nama@adaro-alamtri.id"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            className="w-full h-11 bg-background text-foreground placeholder:text-muted-foreground text-sm font-medium rounded-lg px-3.5 pr-11 border border-input focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all shadow-xs"
                                        />
                                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                                            <Mail className="h-4 w-4" />
                                        </div>
                                    </div>
                                </div>

                                {/* Input Password */}
                                <div className="space-y-1.5 text-left">
                                    <div className="flex items-center justify-between">
                                        <label
                                            htmlFor="password"
                                            className="block text-xs font-semibold text-foreground"
                                        >
                                            {t('auth.password', 'Kata Sandi')}
                                        </label>
                                        <span className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                                            {t('auth.forgotPassword', 'Lupa sandi?')}
                                        </span>
                                    </div>
                                    <div className="relative">
                                        <input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            required
                                            autoComplete="current-password"
                                            placeholder="••••••••"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            className="w-full h-11 bg-background text-foreground placeholder:text-muted-foreground text-sm font-medium rounded-lg px-3.5 pr-11 border border-input focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all shadow-xs"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                                            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="text-xs text-destructive pt-1">{errors.password}</p>
                                    )}
                                </div>

                                {/* Remember Me */}
                                <div className="flex items-center justify-between pt-0.5">
                                    <label className="flex items-center gap-2 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            name="remember"
                                            checked={data.remember}
                                            onChange={(e) => setData('remember', e.target.checked)}
                                            className="h-4 w-4 rounded border-input bg-background text-primary focus:ring-ring"
                                        />
                                        <span className="text-xs text-muted-foreground">
                                            {t('auth.remember', 'Ingat saya di perangkat ini')}
                                        </span>
                                    </label>
                                </div>

                                {/* Tombol Submit Aksen Lime (Primary) */}
                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-bold text-sm tracking-wide shadow-xs transition-all active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        {processing ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                <span>{t('auth.submitting', 'Memverifikasi...')}</span>
                                            </>
                                        ) : (
                                            <span>{t('auth.submit', 'Masuk')}</span>
                                        )}
                                    </button>
                                </div>
                            </form>

                            <div className="text-center pt-1 border-t border-border">
                                <p className="text-[11px] text-muted-foreground pt-3">
                                    {t('auth.publicDisabled', 'Pendaftaran staf publik dinonaktifkan sesuai kebijakan PRD v1.0.')}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer Ringkas */}
            <footer className="border-t border-border py-4 bg-card text-xs text-muted-foreground text-center">
                <p>
                    © 2026 Event Management Platform · Nusantara Operations Console
                </p>
            </footer>
        </div>
    );
}
