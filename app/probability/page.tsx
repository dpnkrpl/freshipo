'use client';

import React, { useState, useEffect, Suspense, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { IPO, CacheApiResponse } from '@/types/ipo';
import { HISTORICAL_IPOS } from '@/lib/constants/mock-ipos';
import { AllotmentCalculator } from '@/components/calculator/AllotmentCalculator';
import { FlameBadge } from '@/components/gmp/FlameBadge';
import {
  Award,
  Users,
  ShieldCheck,
  RefreshCw,
  TrendingUp,
  Trophy,
  Medal,
  Star,
  ChevronUp,
  ChevronDown,
  ArrowRight,
  Building,
  Briefcase,
  Layers,
  Info,
  Percent,
  Flame,
  BarChart3,
} from 'lucide-react';
import Link from 'next/link';

/* ─────────────────────────────────────────────────────────
   Composite Ranking Logic
   
   Score (0–100) is a weighted sum of 4 factors:
     1. Allotment Probability   (40%) — P(1 lot) = min(1, 1/retailSub)
     2. GMP Upside %            (30%) — normalised across cohort
     3. Total Subscription      (20%) — inverse, lower = easier
     4. Issue Size              (10%) — smaller size = scarcer but also
                                        more lottery-like; treated as neutral signal
─────────────────────────────────────────────────────────── */
interface RankedIPO {
  ipo: IPO;
  rank: number;
  p1Percent: number;        // Single-PAN 1-lot probability in %
  compositeScore: number;   // 0-100
  verdictLabel: string;
  verdictColor: string;
  verdictBg: string;
}

function computeRankings(ipos: IPO[], category: 'ALL' | 'MAINBOARD' | 'SME' = 'ALL'): RankedIPO[] {
  const pool = ipos.filter((i) => {
    const active = i.status === 'ONGOING' || i.status === 'UPCOMING';
    if (!active) return false;
    if (category === 'ALL') return true;
    return i.category === category;
  });
  if (pool.length === 0) return [];

  // Compute raw factors per IPO
  const rows = pool.map((ipo) => {
    const retail = Math.max(0.5, ipo.subscription?.retail ?? 1);
    const p1 = Math.min(100, (1 / retail) * 100);

    const gmpPct = ipo.gmp?.percentage ?? 0;
    const totalSub = Math.max(0.5, ipo.subscription?.total ?? 1);
    const issueSizeCr = Math.max(1, ipo.issueSizeInCrores ?? 500);

    return { ipo, retail, p1, gmpPct, totalSub, issueSizeCr };
  });

  // Normalise each factor to 0–100
  const maxP1 = Math.max(...rows.map((r) => r.p1), 0.01);
  const minP1 = Math.min(...rows.map((r) => r.p1));
  const maxGmp = Math.max(...rows.map((r) => r.gmpPct), 0.01);
  const minGmp = Math.min(...rows.map((r) => r.gmpPct));
  const maxSub = Math.max(...rows.map((r) => r.totalSub), 0.01);
  const minSub = Math.min(...rows.map((r) => r.totalSub));

  const norm = (v: number, lo: number, hi: number) =>
    hi === lo ? 50 : ((v - lo) / (hi - lo)) * 100;

  const scored = rows.map((r) => {
    const p1Score = norm(r.p1, minP1, maxP1);           // higher probability → higher score
    const gmpScore = norm(r.gmpPct, minGmp, maxGmp);    // higher GMP → higher score
    const subScore = 100 - norm(r.totalSub, minSub, maxSub); // lower subscription → higher score

    const composite = p1Score * 0.40 + gmpScore * 0.30 + subScore * 0.20 + 10; // +10 base

    let verdictLabel = '';
    let verdictColor = '';
    let verdictBg = '';
    if (composite >= 75) {
      verdictLabel = 'Excellent Odds';
      verdictColor = 'text-emerald-700';
      verdictBg = 'bg-emerald-50 border-emerald-200';
    } else if (composite >= 55) {
      verdictLabel = 'Good Odds';
      verdictColor = 'text-cyan-700';
      verdictBg = 'bg-cyan-50 border-cyan-200';
    } else if (composite >= 35) {
      verdictLabel = 'Moderate';
      verdictColor = 'text-purple-700';
      verdictBg = 'bg-purple-50 border-purple-200';
    } else if (composite >= 18) {
      verdictLabel = 'Low Odds';
      verdictColor = 'text-amber-700';
      verdictBg = 'bg-amber-50 border-amber-200';
    } else {
      verdictLabel = 'Bumper Lottery';
      verdictColor = 'text-rose-700';
      verdictBg = 'bg-rose-50 border-rose-200';
    }

    return {
      ipo: r.ipo,
      rank: 0,
      p1Percent: Math.round(r.p1 * 100) / 100,
      compositeScore: Math.round(composite),
      verdictLabel,
      verdictColor,
      verdictBg,
    };
  });

  // Sort by composite score descending, assign ranks
  scored.sort((a, b) => b.compositeScore - a.compositeScore);
  scored.forEach((s, i) => (s.rank = i + 1));

  return scored;
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1)
    return (
      <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-yellow-400 to-amber-500 text-white flex items-center justify-center shadow-sm shrink-0">
        <Trophy className="w-4.5 h-4.5" />
      </div>
    );
  if (rank === 2)
    return (
      <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-slate-300 to-slate-400 text-white flex items-center justify-center shadow-sm shrink-0">
        <Medal className="w-4.5 h-4.5" />
      </div>
    );
  if (rank === 3)
    return (
      <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-600 text-white flex items-center justify-center shadow-sm shrink-0">
        <Star className="w-4.5 h-4.5" />
      </div>
    );
  return (
    <div className="w-9 h-9 rounded-2xl bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center font-mono font-black text-sm shrink-0">
      #{rank}
    </div>
  );
}

function ScoreBar({ score }: { score: number }) {
  const color =
    score >= 75 ? 'bg-emerald-500' :
    score >= 55 ? 'bg-cyan-500' :
    score >= 35 ? 'bg-purple-500' :
    score >= 18 ? 'bg-amber-500' : 'bg-rose-500';
  return (
    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${Math.min(100, score)}%` }}
      />
    </div>
  );
}

type SortKey = 'rank' | 'p1' | 'gmp' | 'retail' | 'total' | 'issueSize';
type BoardFilter = 'ALL' | 'MAINBOARD' | 'SME';

function IPORankTable({ ranked, board }: { ranked: RankedIPO[]; board: BoardFilter }) {
  const [sortKey, setSortKey] = useState<SortKey>('rank');
  const [sortAsc, setSortAsc] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  const boardTitle =
    board === 'MAINBOARD'
      ? 'Mainboard IPO Allotment Probability Ranking'
      : board === 'SME'
      ? 'SME IPO Allotment Probability Ranking'
      : 'All IPO Allotment Probability Ranking';
  const boardCountLabel =
    board === 'MAINBOARD' ? 'Mainboard IPOs' : board === 'SME' ? 'SME IPOs' : 'Open / Upcoming IPOs';

  const sorted = useMemo(() => {
    const arr = [...ranked];
    arr.sort((a, b) => {
      let va = 0, vb = 0;
      switch (sortKey) {
        case 'rank':       va = a.rank;                          vb = b.rank; break;
        case 'p1':         va = a.p1Percent;                     vb = b.p1Percent; break;
        case 'gmp':        va = a.ipo.gmp?.percentage ?? 0;      vb = b.ipo.gmp?.percentage ?? 0; break;
        case 'retail':     va = a.ipo.subscription?.retail ?? 0; vb = b.ipo.subscription?.retail ?? 0; break;
        case 'total':      va = a.ipo.subscription?.total ?? 0;  vb = b.ipo.subscription?.total ?? 0; break;
        case 'issueSize':  va = a.ipo.issueSizeInCrores ?? 0;    vb = b.ipo.issueSizeInCrores ?? 0; break;
      }
      return sortAsc ? va - vb : vb - va;
    });
    return arr;
  }, [ranked, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };
  const setAsc = setSortAsc;

  const ColHeader = ({ label, col, className = '' }: { label: string; col: SortKey; className?: string }) => (
    <th
      className={`py-3.5 px-3 text-[10px] uppercase tracking-wide font-bold text-slate-500 cursor-pointer select-none whitespace-nowrap hover:text-slate-800 transition ${className}`}
      onClick={() => toggleSort(col)}
    >
      <span className="flex items-center gap-1">
        {label}
        {sortKey === col ? (
          sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
        ) : (
          <ChevronDown className="w-3 h-3 opacity-25" />
        )}
      </span>
    </th>
  );

  return (
    <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm">
      {/* Table Header */}
      <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Trophy className="w-4.5 h-4.5 text-amber-500" />
            {boardTitle}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
            Ranked by composite score: probability (40%) · GMP upside (30%) · subscription intensity (20%) · base (10%)
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-xl">
            {board === 'SME' ? (
              <Briefcase className="w-3 h-3 text-orange-600" />
            ) : board === 'MAINBOARD' ? (
              <Building className="w-3 h-3 text-cyan-600" />
            ) : (
              <Layers className="w-3 h-3 text-slate-600" />
            )}
            <span className="font-bold">
              {ranked.length} {boardCountLabel}
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700">
            <TrendingUp className="w-3 h-3" />
            <span className="font-bold">Open / Upcoming</span>
          </div>
        </div>
      </div>

      {/* Sortable Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs font-mono">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200">
              <ColHeader label="Rank" col="rank" className="pl-5 w-14" />
              <th className="py-3.5 px-3 text-[10px] uppercase tracking-wide font-bold text-slate-500 min-w-[180px]">Company</th>
              <ColHeader label="1-Lot P%" col="p1" />
              <ColHeader label="Retail Sub" col="retail" />
              <ColHeader label="Total Sub" col="total" />
              <ColHeader label="GMP %" col="gmp" />
              <ColHeader label="Issue ₹Cr" col="issueSize" />
              <th className="py-3.5 px-3 text-[10px] uppercase tracking-wide font-bold text-slate-500">Score</th>
              <th className="py-3.5 px-3 text-[10px] uppercase tracking-wide font-bold text-slate-500">Verdict</th>
              <th className="py-3.5 pr-5 px-3 text-[10px] uppercase tracking-wide font-bold text-slate-500 text-right">Simulate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100/80">
            {sorted.map((row) => {
              const isExp = expanded === row.ipo.id;
              const retail = row.ipo.subscription?.retail ?? 0;
              const qib = row.ipo.subscription?.qib ?? 0;
              const nii = row.ipo.subscription?.nii?.total ?? (row.ipo.subscription as any)?.nii ?? 0;
              const total = row.ipo.subscription?.total ?? 0;
              const lotCost = row.ipo.lotSize * (row.ipo.priceBand?.max ?? 0);

              return (
                <React.Fragment key={row.ipo.id}>
                  <tr
                    className={`hover:bg-slate-50/70 transition cursor-pointer group ${isExp ? 'bg-slate-50/50' : ''}`}
                    onClick={() => setExpanded(isExp ? null : row.ipo.id)}
                  >
                    {/* Rank */}
                    <td className="py-3.5 pl-5 pr-3">
                      <RankBadge rank={row.rank} />
                    </td>

                    {/* Company */}
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 border border-slate-200 flex items-center justify-center text-[10px] font-black text-slate-700 shrink-0">
                          {row.ipo.symbol?.slice(0, 3) || row.ipo.name.slice(0, 3)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 text-[12px] truncate max-w-[150px]">{row.ipo.name}</p>
                          <p className="text-[10px] text-slate-400">
                            {board === 'ALL' && (
                              <span className="mr-1 font-bold text-slate-500">{row.ipo.category}</span>
                            )}
                            {row.ipo.dates?.openDate} → {row.ipo.dates?.closeDate}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* 1-Lot Probability */}
                    <td className="py-3.5 px-3">
                      <span className={`text-sm font-black ${row.p1Percent >= 20 ? 'text-emerald-700' : row.p1Percent >= 8 ? 'text-cyan-700' : 'text-rose-600'}`}>
                        {row.p1Percent.toFixed(1)}%
                      </span>
                    </td>

                    {/* Retail Sub */}
                    <td className="py-3.5 px-3">
                      <span className={`font-bold ${retail >= 100 ? 'text-rose-600' : retail >= 30 ? 'text-amber-600' : 'text-emerald-700'}`}>
                        {retail > 0 ? `${retail.toFixed(1)}x` : '—'}
                      </span>
                    </td>

                    {/* Total Sub */}
                    <td className="py-3.5 px-3 text-slate-700 font-bold">
                      {total > 0 ? `${total.toFixed(1)}x` : '—'}
                    </td>

                    {/* GMP % */}
                    <td className="py-3.5 px-3">
                      <FlameBadge
                        fireRating={row.ipo.gmp?.fireRating ?? 1}
                        gmpValue={row.ipo.gmp?.value ?? 0}
                        gmpPercentage={row.ipo.gmp?.percentage ?? 0}
                        size="sm"
                      />
                    </td>

                    {/* Issue Size */}
                    <td className="py-3.5 px-3 text-slate-600 font-semibold">
                      ₹{(row.ipo.issueSizeInCrores ?? 0).toLocaleString('en-IN')}
                    </td>

                    {/* Score + Bar */}
                    <td className="py-3.5 px-3 min-w-[90px]">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-800 tabular-nums">{row.compositeScore}</span>
                        <div className="flex-1 min-w-[40px]">
                          <ScoreBar score={row.compositeScore} />
                        </div>
                      </div>
                    </td>

                    {/* Verdict */}
                    <td className="py-3.5 px-3">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${row.verdictBg} ${row.verdictColor} whitespace-nowrap`}>
                        {row.verdictLabel}
                      </span>
                    </td>

                    {/* Simulate Button */}
                    <td className="py-3.5 px-3 pr-5 text-right">
                      <Link
                        href={`/probability?ipo=${row.ipo.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-900 text-white text-[11px] font-bold rounded-xl hover:bg-slate-700 transition cursor-pointer"
                        title={`Simulate allotment for ${row.ipo.name}`}
                      >
                        Simulate
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>

                  {/* Expanded Detail Row */}
                  {isExp && (
                    <tr className="bg-gradient-to-r from-slate-50 to-slate-50/50 border-b border-slate-100">
                      <td colSpan={10} className="px-5 py-4">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-xs font-mono">
                          <div className="bg-white border border-slate-200 rounded-xl p-3">
                            <span className="text-slate-400 block text-[10px] uppercase">Price Band</span>
                            <span className="font-bold text-slate-900">₹{row.ipo.priceBand?.min} – ₹{row.ipo.priceBand?.max}</span>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-xl p-3">
                            <span className="text-slate-400 block text-[10px] uppercase">Lot Size</span>
                            <span className="font-bold text-slate-900">{row.ipo.lotSize} shares</span>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-xl p-3">
                            <span className="text-slate-400 block text-[10px] uppercase">1 Lot Cost</span>
                            <span className="font-bold text-emerald-700">₹{lotCost.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-xl p-3">
                            <span className="text-slate-400 block text-[10px] uppercase">QIB Sub</span>
                            <span className="font-bold text-cyan-700">{qib > 0 ? `${qib.toFixed(1)}x` : '—'}</span>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-xl p-3">
                            <span className="text-slate-400 block text-[10px] uppercase">NII Sub</span>
                            <span className="font-bold text-purple-700">{nii > 0 ? `${(typeof nii === 'object' ? (nii as any).total : nii).toFixed(1)}x` : '—'}</span>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-xl p-3">
                            <span className="text-slate-400 block text-[10px] uppercase">Est. Listing</span>
                            <span className="font-bold text-orange-700">₹{row.ipo.gmp?.estimatedListingPrice ?? '—'}</span>
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-2 font-mono">Click row again to collapse. Click Simulate to open full Multi-PAN odds calculator for this IPO.</p>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center gap-3 text-[10px] font-mono text-slate-500">
        <span className="font-bold text-slate-600">Score interpretation:</span>
        {[
          ['≥75', 'Excellent Odds', 'text-emerald-700'],
          ['55–74', 'Good Odds', 'text-cyan-700'],
          ['35–54', 'Moderate', 'text-purple-700'],
          ['18–34', 'Low Odds', 'text-amber-700'],
          ['<18', 'Bumper Lottery', 'text-rose-700'],
        ].map(([range, label, cls]) => (
          <span key={range} className="flex items-center gap-1">
            <span className={`font-bold ${cls}`}>{range}</span>
            <span className="text-slate-400">=</span>
            <span className={cls}>{label}</span>
          </span>
        ))}
        <span className="ml-auto flex items-center gap-1 italic text-slate-400">
          <Info className="w-3 h-3" />
          Click any row to expand details
        </span>
      </div>
    </div>
  );
}

function ProbabilityContent() {
  const searchParams = useSearchParams();
  const requestedIpoId = searchParams.get('ipo') || undefined;

  const [ipos, setIpos] = useState<IPO[]>(HISTORICAL_IPOS);
  const [loading, setLoading] = useState<boolean>(true);

  const [boardFilter, setBoardFilter] = useState<BoardFilter>('ALL');

  useEffect(() => {
    const loadIpos = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/ipo?forceSync=false');
        const json: CacheApiResponse = await res.json();
        if (json.success && json.data && json.data.length > 0) {
          setIpos(json.data);
        }
      } catch (err) {
        console.error('Failed to load IPOs for calculator:', err);
      } finally {
        setLoading(false);
      }
    };

    loadIpos();
  }, []);

  const rankedAll = useMemo(() => computeRankings(ipos, 'ALL'), [ipos]);
  const rankedMainboard = useMemo(() => computeRankings(ipos, 'MAINBOARD'), [ipos]);
  const rankedSme = useMemo(() => computeRankings(ipos, 'SME'), [ipos]);
  const ranked =
    boardFilter === 'MAINBOARD' ? rankedMainboard : boardFilter === 'SME' ? rankedSme : rankedAll;

  return (
    <div className="space-y-8 animate-fade-in">

      {/* IPO Probability Ranking Table — above the calculator */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-mono">
            {(
              [
                { id: 'ALL' as const, label: 'All', count: rankedAll.length, icon: Layers },
                { id: 'MAINBOARD' as const, label: 'Mainboard', count: rankedMainboard.length, icon: Building },
                { id: 'SME' as const, label: 'SME', count: rankedSme.length, icon: Briefcase },
              ]
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBoardFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer inline-flex items-center gap-1.5 ${
                    boardFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                  <span className="text-[10px] text-slate-500 font-semibold">{tab.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center shadow-sm">
            <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin mx-auto mb-3" />
            <p className="text-sm font-mono font-bold text-slate-700">Loading IPO rankings...</p>
          </div>
        ) : ranked.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center shadow-sm">
            <Trophy className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-base font-bold text-slate-700">
              No open or upcoming {boardFilter === 'ALL' ? '' : boardFilter === 'SME' ? 'SME ' : 'Mainboard '}
              IPOs available right now
            </p>
            <p className="text-xs text-slate-500 mt-1 font-mono">Rankings will populate once InvestorGain data is synced</p>
          </div>
        ) : (
          <IPORankTable key={boardFilter} ranked={ranked} board={boardFilter} />
        )}
      </div>

      {/* Main Interactive Calculator */}
      <AllotmentCalculator
        initialIpoId={requestedIpoId}
        availableIpos={ipos}
      />

      {/* SEBI Allotment Rules & Multi-PAN Mechanics Guide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold">
            <Award className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-900 text-base">SEBI Retail Allotment Rule</h4>
          <p className="text-xs text-slate-600 leading-relaxed font-sans">
            Under SEBI regulations, retail allotment in oversubscribed IPOs is conducted on a proportionate computerized lottery basis. Every valid retail applicant applying for minimum lot size has an equal probability regardless of the application amount.
          </p>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-700 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-900 text-base">The Multi-PAN Advantage</h4>
          <p className="text-xs text-slate-600 leading-relaxed font-sans">
            Applying 1 minimum retail lot across distinct family PAN accounts multiplies independent lottery trials: <br />
            <strong className="font-mono text-cyan-800 font-semibold">P(≥1 lot) = 1 - (1 - 1/Subscription)^N</strong>. This drastically raises your chances compared to bidding multiple lots under a single PAN.
          </p>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 border border-purple-200 text-purple-700 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-900 text-base">Duplicate PAN Rejection</h4>
          <p className="text-xs text-slate-600 leading-relaxed font-sans">
            Never submit multiple applications using the same PAN card across different brokers (e.g. Zerodha + Groww on same PAN). Registrars (Link Intime, KFintech) reject all applications under identical PANs as duplicate bids.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ProbabilityPage() {
  return (
    <Suspense
      fallback={
        <div className="p-16 text-center bg-white border border-slate-200 rounded-3xl shadow-sm">
          <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-3" />
          <p className="text-sm font-mono font-bold text-slate-700">Loading Allotment Simulator...</p>
        </div>
      }
    >
      <ProbabilityContent />
    </Suspense>
  );
}
