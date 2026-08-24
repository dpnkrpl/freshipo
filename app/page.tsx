'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { IPO, CacheApiResponse } from '@/types/ipo';
import { IPOCalendarGantt } from '@/components/timeline/IPOCalendarGantt';
import { IPOCard } from '@/components/ipo/IPOCard';
import { IPODetailModal } from '@/components/ipo/IPODetailModal';
import { AllotmentCalculator } from '@/components/calculator/AllotmentCalculator';
import { FlameBadge } from '@/components/gmp/FlameBadge';
import { GanttTimeline } from '@/components/timeline/GanttTimeline';
import Link from 'next/link';
import {
  Calendar as CalendarIcon,
  Search,
  Flame,
  TrendingUp,
  LayoutGrid,
  ListFilter,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  BarChart3,
  Calendar,
  Building,
  Briefcase,
  Layers,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';

export default function Dashboard() {
  const [ipos, setIpos] = useState<IPO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isLiveSync, setIsLiveSync] = useState<boolean>(true);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');

  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'MAINBOARD' | 'SME'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'ACTIVE_UPCOMING' | 'ONGOING' | 'UPCOMING' | 'CLOSED' | 'LISTED'>('ACTIVE_UPCOMING');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'gantt' | 'table' | 'grid'>('gantt');

  const [selectedDetailIpo, setSelectedDetailIpo] = useState<IPO | null>(null);
  const [calculatorIpoId, setCalculatorIpoId] = useState<string>('');

  // Fetch IPO Data from API route handler (live crawled source of truth)
  const fetchIpoData = async (forceSync = false) => {
    setLoading(true);
    try {
      const url = `/api/ipo?forceSync=${forceSync}`;
      const res = await fetch(url);
      const json: CacheApiResponse = await res.json();

      if (json.success && json.data) {
        setIpos(json.data);
        setIsLiveSync(json.isLiveSync);
        setSyncNotice(json.notice || null);
        setLastSyncedAt(json.lastSyncedAt);
      }
    } catch {
      // Keep existing state or fallback gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIpoData();
  }, []);

  // Filtered and searched IPO list
  const filteredIpos = useMemo(() => {
    let result = [...ipos];

    // Category filter
    if (selectedCategory !== 'ALL') {
      result = result.filter((item) => item.category === selectedCategory);
    }

    // Status filter
    if (selectedStatus === 'ACTIVE_UPCOMING') {
      result = result.filter((item) => item.status === 'ONGOING' || item.status === 'UPCOMING');
    } else if (selectedStatus !== 'ALL') {
      result = result.filter((item) => item.status === selectedStatus);
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.symbol.toLowerCase().includes(q) ||
          item.dates.openDate.includes(q) ||
          item.dates.closeDate.includes(q)
      );
    }

    // Sort: Ongoing (Open) first, then Upcoming by date, then Closed
    return result.sort((a, b) => {
      const statusOrder = { ONGOING: 0, UPCOMING: 1, CLOSED: 2, LISTED: 3 };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      return new Date(a.dates.openDate).getTime() - new Date(b.dates.openDate).getTime();
    });
  }, [ipos, selectedCategory, selectedStatus, searchQuery]);

  // Key KPI stats
  const stats = useMemo<{
    totalCount: number;
    activeCount: number;
    upcomingCount: number;
    maxGmpGain: string;
    maxGmpName: string;
    avgGmpGain: string;
  }>(() => {
    const activeCount = ipos.filter((i) => i.status === 'ONGOING').length;
    const upcomingCount = ipos.filter((i) => i.status === 'UPCOMING').length;

    let maxGmpVal = 0;
    let maxGmpName = '';
    let totalGmpGainSum = 0;

    for (const item of ipos) {
      totalGmpGainSum += item.gmp.percentage;
      if (item.gmp.percentage > maxGmpVal) {
        maxGmpVal = item.gmp.percentage;
        maxGmpName = item.name;
      }
    }

    const avgGmpGain = ipos.length > 0 ? (totalGmpGainSum / ipos.length).toFixed(1) : '0';

    return {
      totalCount: ipos.length,
      activeCount,
      upcomingCount,
      maxGmpGain: maxGmpVal > 0 ? maxGmpVal.toFixed(0) : '0',
      maxGmpName,
      avgGmpGain,
    };
  }, [ipos]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Banner with Calendar Highlights */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold font-mono tracking-wide border border-white/20">
            <CalendarIcon className="w-3.5 h-3.5 text-cyan-400" />
            <span>LIVE BIDDING SCHEDULE • OPEN TO CLOSE DATES</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            IPO Calendar & Timeline Tracker
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl font-medium">
            At-a-glance Gantt timeline of all open and upcoming Indian Mainboard & SME IPO bidding dates, price bands, and live grey market premiums.
          </p>
        </div>

        <div className="flex items-center gap-3 z-10 shrink-0">
          <Link
            href="/gmp"
            className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xs hover:brightness-110 transition shadow-md cursor-pointer"
          >
            <Flame className="w-4 h-4 text-white" />
            <span>View Full GMP Rates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Live Market Notice Banner (if fallback active) */}
      {!isLiveSync && syncNotice && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between text-xs text-amber-900 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-xl text-amber-700">
              <AlertTriangle className="w-5 h-5 shrink-0" />
            </div>
            <div>
              <strong className="text-amber-900 font-bold block text-sm">
                Market Data Pipeline Notice
              </strong>
              <p className="text-amber-800">{syncNotice}</p>
            </div>
          </div>
          <button
            onClick={() => fetchIpoData(true)}
            className="shrink-0 font-mono font-bold px-3 py-1.5 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 flex items-center gap-1.5 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry Sync
          </button>
        </div>
      )}

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 shadow-sm hover:shadow-md transition flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 uppercase font-mono font-bold tracking-wider block mb-1">
              Open (Bidding Now)
            </span>
            <span className="text-2xl font-black font-mono text-emerald-600">
              {stats.activeCount} Active
            </span>
          </div>
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700">
            <Flame className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 shadow-sm hover:shadow-md transition flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 uppercase font-mono font-bold tracking-wider block mb-1">
              Upcoming Scheduled
            </span>
            <span className="text-2xl font-black font-mono text-cyan-700">
              {stats.upcomingCount} Issues
            </span>
          </div>
          <div className="p-3 bg-cyan-50 border border-cyan-200 rounded-xl text-cyan-700">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 shadow-sm hover:shadow-md transition flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 uppercase font-mono font-bold tracking-wider block mb-1">
              Avg Expected Gain
            </span>
            <span className="text-2xl font-black font-mono text-purple-700">
              +{stats.avgGmpGain}%
            </span>
          </div>
          <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-purple-700">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 shadow-sm hover:shadow-md transition flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 uppercase font-mono font-bold tracking-wider block mb-1">
              Highest GMP In Calendar
            </span>
            <span className="text-2xl font-black font-mono text-orange-600">
              +{stats.maxGmpGain}%
            </span>
          </div>
          <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl text-orange-600">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Interactive Controls & View Switcher Bar */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Main Category Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-mono">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
                selectedCategory === 'ALL'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200 font-extrabold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-emerald-600" />
              <span>All IPOs</span>
              <span className="px-1.5 py-0.2 rounded-full bg-slate-200 text-[10px] text-slate-700">
                {ipos.length}
              </span>
            </button>

            <button
              onClick={() => setSelectedCategory('MAINBOARD')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
                selectedCategory === 'MAINBOARD'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200 font-extrabold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building className="w-3.5 h-3.5 text-cyan-600" />
              <span>Mainboard</span>
              <span className="px-1.5 py-0.2 rounded-full bg-cyan-100 text-[10px] text-cyan-800">
                {ipos.filter((i) => i.category === 'MAINBOARD').length}
              </span>
            </button>

            <button
              onClick={() => setSelectedCategory('SME')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
                selectedCategory === 'SME'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200 font-extrabold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 text-orange-600" />
              <span>SME</span>
              <span className="px-1.5 py-0.2 rounded-full bg-orange-100 text-[10px] text-orange-800">
                {ipos.filter((i) => i.category === 'SME').length}
              </span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search company name, symbol, dates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
            />
          </div>

          {/* View Mode Toggle: Gantt Calendar (Centerpiece) vs Table vs Grid */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-mono font-bold">
              <button
                onClick={() => setViewMode('gantt')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition cursor-pointer ${
                  viewMode === 'gantt'
                    ? 'bg-white text-emerald-800 shadow-sm border border-slate-200'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Gantt Calendar View"
              >
                <CalendarIcon className="w-3.5 h-3.5 text-emerald-600" />
                <span>Calendar Gantt</span>
              </button>

              <button
                onClick={() => setViewMode('table')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-cyan-800 shadow-sm border border-slate-200'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Table View"
              >
                <ListFilter className="w-3.5 h-3.5 text-cyan-600" />
                <span>Table</span>
              </button>

              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-orange-800 shadow-sm border border-slate-200'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Cards View"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-orange-600" />
                <span>Cards</span>
              </button>
            </div>

            <button
              onClick={() => fetchIpoData(true)}
              className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 transition cursor-pointer shadow-xs"
              title="Force Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
            </button>
          </div>
        </div>

        {/* Status Pill Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono scrollbar-none border-t border-slate-100 pt-3">
          <span className="text-slate-400 text-[11px] uppercase font-bold mr-1">Status:</span>
          {[
            { id: 'ACTIVE_UPCOMING', label: '🔥 Open & Upcoming (Focus)' },
            { id: 'ONGOING', label: '🟢 Open for Bidding' },
            { id: 'UPCOMING', label: '🔵 Upcoming Scheduled' },
            { id: 'ALL', label: 'All (Incl. Closed/Listed)' },
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => setSelectedStatus(st.id as any)}
              className={`px-3 py-1 rounded-full border transition cursor-pointer font-bold ${
                selectedStatus === st.id
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main View Render: Centerpiece Calendar Gantt vs Table vs Grid */}
      {loading ? (
        <div className="p-16 text-center bg-white border border-slate-200 rounded-3xl shadow-sm">
          <RefreshCw className="w-10 h-10 text-emerald-600 animate-spin mx-auto mb-3" />
          <p className="text-sm font-mono font-bold text-slate-700">Loading live IPO dates & calendar gantt...</p>
        </div>
      ) : filteredIpos.length === 0 ? (
        <div className="p-16 text-center bg-white border border-slate-200 rounded-3xl shadow-sm">
          <p className="text-base font-bold text-slate-800">No IPOs matched your search/filter criteria.</p>
          <p className="text-xs text-slate-500 mt-1 font-mono">Try selecting 'All' in status or clearing the search box.</p>
        </div>
      ) : viewMode === 'gantt' ? (
        /* The Centerpiece Calendar Gantt View */
        <IPOCalendarGantt
          ipos={filteredIpos}
          onSelectIpo={(ipo) => setSelectedDetailIpo(ipo)}
          onCalculateOdds={(ipo) => {
            setCalculatorIpoId(ipo.id);
            document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      ) : viewMode === 'table' ? (
        /* Data Dense Table View */
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono text-slate-600 uppercase tracking-wider">
                  <th className="py-4 px-4 font-bold">Company & Category</th>
                  <th className="py-4 px-4 font-bold">Bidding Window (Open → Close)</th>
                  <th className="py-4 px-4 font-bold">Price Band & Lot</th>
                  <th className="py-4 px-4 font-bold">Live Flame GMP</th>
                  <th className="py-4 px-4 font-bold">Status</th>
                  <th className="py-4 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-mono">
                {filteredIpos.map((ipo) => (
                  <tr key={ipo.id} className="hover:bg-slate-50/80 transition group">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-800">
                          {ipo.symbol.slice(0, 3)}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 group-hover:text-cyan-700 transition text-sm block">
                            {ipo.name}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                            {ipo.category}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900">
                        {ipo.dates.openDate} → {ipo.dates.closeDate}
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {ipo.status === 'ONGOING' ? '🟢 Closes soon' : '🔵 Scheduled'}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900">
                        ₹{ipo.priceBand.min} – ₹{ipo.priceBand.max}
                      </div>
                      <span className="text-[10px] text-slate-500 block">
                        Lot: {ipo.lotSize} shares
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <FlameBadge
                        fireRating={ipo.gmp.fireRating}
                        gmpValue={ipo.gmp.value}
                        gmpPercentage={ipo.gmp.percentage}
                        size="sm"
                      />
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-full border uppercase tracking-wider ${
                          ipo.status === 'ONGOING'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 animate-pulse'
                            : ipo.status === 'UPCOMING'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {ipo.status}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedDetailIpo(ipo)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition text-[11px] font-bold cursor-pointer border border-slate-200"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => {
                            setCalculatorIpoId(ipo.id);
                            document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition text-[11px] font-bold cursor-pointer"
                        >
                          Odds
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid Card View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIpos.map((ipo) => (
            <IPOCard
              key={ipo.id}
              ipo={ipo}
              onSelect={(selected) => setSelectedDetailIpo(selected)}
              onCalculateOdds={(selected) => {
                setCalculatorIpoId(selected.id);
                document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          ))}
        </div>
      )}

      {/* SEBI Multi-PAN Allotment Calculator Section */}
      <section id="calculator" className="pt-4">
        <AllotmentCalculator
          initialIpoId={calculatorIpoId || ipos[0]?.id}
          availableIpos={ipos}
        />
      </section>

      {/* Comprehensive IPODetailModal */}
      <IPODetailModal
        ipo={selectedDetailIpo}
        onClose={() => setSelectedDetailIpo(null)}
      />
    </div>
  );
}
