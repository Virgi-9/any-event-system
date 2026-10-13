import { Head } from '@inertiajs/react';
import { useState } from 'react';

interface WelcomeProps {
    laravelVersion: string;
    phpVersion: string;
}

export default function Welcome({ laravelVersion, phpVersion }: WelcomeProps) {
    const [count, setCount] = useState<number>(0);

    return (
        <>
            <Head title="Welcome to Laravel + Inertia React" />

            <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between p-6 sm:p-10 font-sans selection:bg-indigo-500 selection:text-white">
                {/* Header */}
                <header className="max-w-6xl w-full mx-auto flex items-center justify-between py-4 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-rose-500 flex items-center justify-center font-bold text-white text-lg shadow-lg shadow-indigo-500/20">
                            ⚡
                        </div>
                        <span className="font-semibold text-lg tracking-tight text-white">
                            Laravel + Inertia <span className="text-indigo-400">TSX</span>
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-2 animate-pulse" />
                            Backend &amp; Frontend Siap
                        </span>
                    </div>
                </header>

                {/* Main Content */}
                <main className="max-w-6xl w-full mx-auto my-auto py-12">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <div className="inline-block px-4 py-1.5 mb-4 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-medium text-slate-300">
                            🚀 Modern Fullstack Stack
                        </div>
                        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
                            Laravel <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-orange-400">&amp;</span> Inertia React TSX
                        </h1>
                        <p className="text-slate-400 text-base sm:text-lg">
                            Backend bertenaga Laravel dengan frontend Single Page Application (SPA) berbasis React dan TypeScript tanpa repot membuat REST API manual.
                        </p>
                    </div>

                    {/* Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                        {/* Backend Card */}
                        <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm hover:border-slate-600 transition duration-200">
                            <div className="w-10 h-10 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold mb-4">
                                🐘
                            </div>
                            <h2 className="text-lg font-semibold text-white mb-2">Laravel Backend</h2>
                            <p className="text-slate-400 text-sm mb-4">
                                Ditenagai framework PHP modern dengan routing, middleware, dan ORM Eloquent.
                            </p>
                            <div className="space-y-2 text-xs text-slate-400">
                                <div className="flex justify-between py-1 border-t border-slate-700/50">
                                    <span>Laravel</span>
                                    <span className="font-mono text-slate-200">v{laravelVersion}</span>
                                </div>
                                <div className="flex justify-between py-1 border-t border-slate-700/50">
                                    <span>PHP</span>
                                    <span className="font-mono text-slate-200">v{phpVersion}</span>
                                </div>
                            </div>
                        </div>

                        {/* Inertia Card */}
                        <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm hover:border-slate-600 transition duration-200">
                            <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold mb-4">
                                🔗
                            </div>
                            <h2 className="text-lg font-semibold text-white mb-2">Inertia.js Bridge</h2>
                            <p className="text-slate-400 text-sm mb-4">
                                Menghubungkan controller Laravel langsung dengan komponen React tanpa API client khusus.
                            </p>
                            <div className="space-y-2 text-xs text-slate-400">
                                <div className="flex justify-between py-1 border-t border-slate-700/50">
                                    <span>Adapter</span>
                                    <span className="font-mono text-slate-200">@inertiajs/react</span>
                                </div>
                                <div className="flex justify-between py-1 border-t border-slate-700/50">
                                    <span>Middleware</span>
                                    <span className="font-mono text-slate-200">HandleInertiaRequests</span>
                                </div>
                            </div>
                        </div>

                        {/* Frontend Card */}
                        <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-sm hover:border-slate-600 transition duration-200">
                            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold mb-4">
                                ⚛️
                            </div>
                            <h2 className="text-lg font-semibold text-white mb-2">React + TSX</h2>
                            <p className="text-slate-400 text-sm mb-4">
                                Komponen UI berbasis TypeScript (TSX) dengan auto-type checking dan Tailwind CSS styling.
                            </p>
                            <div className="space-y-2 text-xs text-slate-400">
                                <div className="flex justify-between py-1 border-t border-slate-700/50">
                                    <span>TypeScript</span>
                                    <span className="font-mono text-slate-200">Enabled (.tsx)</span>
                                </div>
                                <div className="flex justify-between py-1 border-t border-slate-700/50">
                                    <span>Styling</span>
                                    <span className="font-mono text-slate-200">Tailwind CSS v4</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Interactive React Verification */}
                    <div className="bg-gradient-to-r from-indigo-950/60 to-purple-950/60 border border-indigo-500/30 rounded-2xl p-6 text-center max-w-xl mx-auto">
                        <h3 className="text-sm font-semibold text-indigo-300 uppercase tracking-wider mb-2">
                            Tes Interaktivitas Komponen React
                        </h3>
                        <p className="text-xs text-slate-400 mb-4">
                            Klik tombol di bawah untuk memverifikasi bahwa React State dan TSX berjalan dengan lancar.
                        </p>
                        <div className="flex items-center justify-center gap-4">
                            <button
                                type="button"
                                onClick={() => setCount((prev) => prev + 1)}
                                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition shadow-lg shadow-indigo-600/30 active:scale-95 cursor-pointer"
                            >
                                Counter: {count}
                            </button>
                            {count > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setCount(0)}
                                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition cursor-pointer"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>
                </main>

                {/* Footer */}
                <footer className="max-w-6xl w-full mx-auto text-center py-6 border-t border-slate-800 text-xs text-slate-500">
                    Laravel Inertia React TypeScript Setup &bull; Siap dikembangkan untuk proyek PKL
                </footer>
            </div>
        </>
    );
}
