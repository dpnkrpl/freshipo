import type { Metadata } from 'next';
import './globals.css';
import {
  Flame,
  LayoutDashboard,
  ShieldCheck,
  TrendingUp,
  BarChart3,
  Calendar,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { FloatingDisclaimer } from '@/components/common/FloatingDisclaimer';

export const metadata: Metadata = {
  title: 'FreshIPO — Live IPO Grey Market Premium & Gantt Calendar',
  description:
    'Real-time Indian Mainboard and SME IPO intelligence, live GMP tracker, SEBI Multi-PAN allotment probability simulator, and subscription bids.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 flex flex-col antialiased selection:bg-cyan-500 selection:text-white">
        {/* Top Market Bar */}
        {/* <div className="bg-slate-900 text-slate-200 border-b border-slate-800 text-xs font-mono py-1 px-4 sm:px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto gap-4 scrollbar-none">
            <div className="flex items-center gap-4 shrink-0">
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                PRIMARY MARKET LIVE
              </span>
              <span className="text-slate-400">|</span>
              <span className="text-slate-300">NIFTY 50: <strong className="text-emerald-400">24,823.15 (+0.42%)</strong></span>
              <span className="text-slate-300">SENSEX: <strong className="text-emerald-400">81,086.21 (+0.38%)</strong></span>
              <span className="text-slate-300">BSE SME INDEX: <strong className="text-emerald-400">98,410.50 (+1.15%)</strong></span>
            </div>
          </div>
        </div> */}

        {/* Global Navigation Header (Fresh Light Mode) */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3 sm:px-8 py-3 flex items-center justify-between shadow-xs">
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group">
            <div className="p-1.5 sm:p-2 rounded-xl bg-gradient-to-tr from-cyan-600 to-emerald-500 text-white shadow-sm group-hover:scale-105 transition transform">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-900 flex items-center gap-1">
                Fresh<span className="text-cyan-600">IPO</span>
              </h1>
              <p className="hidden sm:block text-[10px] font-mono text-slate-500 font-medium">
                Live GMP & Allotment Simulator
              </p>
            </div>
          </Link>

          {/* Navigation Tabs - Right Aligned */}
          <div className="flex items-center gap-3">
            <nav className="hidden md:flex items-center gap-1 text-xs font-mono p-1 bg-slate-100/90 rounded-xl border border-slate-200/60">
              <Link
                href="/"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-slate-700 hover:text-cyan-700 hover:bg-white transition font-bold"
              >
                <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                <span>Calendar</span>
              </Link>
              <Link
                href="/gmp"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-slate-700 hover:text-orange-600 hover:bg-white transition font-bold"
              >
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                <span>GMP</span>
                <span className="px-1.5 py-0.2 text-[9px] rounded-full bg-orange-100 text-orange-700 font-bold border border-orange-200">
                  HOT
                </span>
              </Link>
              <Link
                href="/analytics"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-slate-700 hover:text-purple-700 hover:bg-white transition font-bold"
              >
                <BarChart3 className="w-3.5 h-3.5 text-purple-600" />
                <span>Stats</span>
              </Link>
              <Link
                href="/probability"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-slate-700 hover:text-emerald-700 hover:bg-white transition font-bold"
              >
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                <span>Probability</span>
              </Link>
            </nav>

            {/* Quick Mobile Navigation */}
            <div className="flex md:hidden items-center gap-1 text-xs font-mono">
              <Link
                href="/"
                className="p-1.5 sm:p-2 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-200"
                title="Calendar"
              >
                <Calendar className="w-4 h-4" />
              </Link>
              <Link
                href="/gmp"
                className="p-1.5 sm:p-2 rounded-xl bg-orange-50 text-orange-700 border border-orange-200"
                title="GMP"
              >
                <Flame className="w-4 h-4" />
              </Link>
              <Link
                href="/analytics"
                className="p-1.5 sm:p-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200"
                title="Stats"
              >
                <BarChart3 className="w-4 h-4" />
              </Link>
              <Link
                href="/probability"
                className="p-1.5 sm:p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200"
                title="Probability"
              >
                <TrendingUp className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
          {children}
        </main>

        {/* Responsive Light Mode Footer */}
        <footer className="mt-16 bg-white border-t border-slate-200 py-8 px-4 sm:px-8 text-xs font-mono text-slate-500">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold text-slate-700">FreshIPO — Real-time Indian Primary Market Analytics</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-500">
              <Link href="/gmp" className="text-orange-600 hover:underline font-semibold">Live GMP</Link>
              <span>•</span>
              <Link href="/analytics" className="text-purple-600 hover:underline font-semibold">Market Stats</Link>
              <span>•</span>
              <Link href="/probability" className="text-emerald-600 hover:underline font-semibold">Probability Simulator</Link>
            </div>
          </div>
        </footer>

        {/* Global Floating Disclaimer & Compliance Notice */}
        <FloatingDisclaimer />
      </body>
    </html>
  );
}
