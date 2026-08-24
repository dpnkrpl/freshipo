import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import { Flame, TrendingUp, Activity, ShieldCheck, Sparkles, BarChart2, LayoutDashboard } from 'lucide-react';

export const metadata: Metadata = {
  title: 'FreshIPO — Live Indian Mainboard & SME IPO Intelligence Tracker',
  description:
    'Real-time automated Indian Mainboard and SME IPO analytics featuring live IPOWatch GMP scraping, Gantt timelines, subscription multiples, and SEBI multi-PAN allotment calculator.',
  keywords: [
    'IPO Tracker India',
    'IPO GMP Today',
    'IPOWatch GMP Live',
    'Mainboard IPO GMP',
    'SME IPO listing',
    'SEBI Retail Allotment Calculator',
    'Live Subscription Multiples',
    'FreshIPO',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-screen flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
        {/* Top Market Indices Ticker Bar */}
        <div className="bg-slate-900 text-slate-300 text-xs font-mono py-2 px-4 overflow-x-auto whitespace-nowrap scrollbar-none flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <Activity className="w-3.5 h-3.5" />
              NIFTY 50: <strong className="text-white font-bold">24,820.50</strong> (+0.45%)
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              SENSEX: <strong className="text-white font-bold">81,086.20</strong> (+0.38%)
            </span>
            <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
              BSE SME INDEX: <strong className="text-white font-bold">104,210.15</strong> (+1.12%)
            </span>
          </div>

          <div className="hidden md:flex items-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Scraper: <strong className="text-emerald-400">IPOWatch Live</strong>
            </span>
            <span>Update Frequency: <strong className="text-cyan-400">Realtime Ingestion</strong></span>
          </div>
        </div>

        {/* Main Header with Navigation */}
        <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200 shadow-sm px-4 md:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-teal-600 to-emerald-600 p-0.5 shadow-md shadow-cyan-500/20 group-hover:scale-105 transition duration-200">
                <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
                  <Flame className="w-5 h-5 text-orange-500 animate-pulse" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-cyan-700 transition">
                    Fresh<span className="text-cyan-600">IPO</span>
                  </h1>
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                    Live GMP
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                  Live IPO GMP Tracker & Allotment Simulator
                </p>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
              <Link
                href="/"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-slate-700 hover:text-cyan-700 hover:bg-white transition"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-cyan-600" />
                <span>Dashboard</span>
              </Link>
              <Link
                href="/gmp"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-slate-900 shadow-sm border border-slate-200/60 font-bold hover:text-orange-600 transition"
              >
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                <span>Live GMP</span>
                <span className="px-1.5 py-0.2 text-[9px] rounded-full bg-orange-100 text-orange-700 font-bold border border-orange-200">
                  HOT
                </span>
              </Link>
              <Link
                href="/#calculator"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-slate-700 hover:text-emerald-700 hover:bg-white transition"
              >
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                <span>Multi-PAN Calculator</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/gmp"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 transition shadow-sm"
            >
              <Flame className="w-3.5 h-3.5 text-orange-600" />
              <span className="hidden sm:inline">Main & SME</span> GMP
            </Link>
            <a
              href="/#calculator"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow transition"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Odds Calc</span>
            </a>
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
              <span>Data source: Live ipowatch.in ingestion</span>
              <span>•</span>
              <Link href="/gmp" className="text-cyan-600 hover:underline font-semibold">Live GMP</Link>
              <span>•</span>
              <Link href="/#calculator" className="text-emerald-600 hover:underline font-semibold">SEBI Odds Calculator</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
