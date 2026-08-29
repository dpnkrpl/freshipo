'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { IPO, CacheApiResponse, DataSource } from '@/types/ipo';
import { IPOCalendarGantt } from '@/components/timeline/IPOCalendarGantt';
import { IPOCard } from '@/components/ipo/IPOCard';
import { IPODetailModal } from '@/components/ipo/IPODetailModal';
import { FlameBadge } from '@/components/gmp/FlameBadge';
import { UpcomingIPOsTable } from '@/components/ipo/UpcomingIPOsTable';
import { ZerodhaUpcomingIPO, ZerodhaUpcomingIPOResponse } from '@/types/zerodha-ipo';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar as CalendarIcon,
  Flame,
  LayoutGrid,
  ListFilter,
  RefreshCw,
  AlertTriangle,
  BarChart3,
  Building,
  Briefcase,
  Layers,
  ArrowRight,
  TrendingUp,
  Filter,
} from 'lucide-react';

export default function Dashboard() {
  const [ipos, setIpos] = useState<IPO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isLiveSync, setIsLiveSync] = useState<boolean>(true);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
  const [dataSource, setDataSource] = useState<DataSource>('investorgain');
  const [upcomingIpos, setUpcomingIpos] = useState<ZerodhaUpcomingIPO[]>([]);
  const [upcomingLoading, setUpcomingLoading] = useState(true);
  const [upcomingError, setUpcomingError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'MAINBOARD' | 'SME'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'ACTIVE_UPCOMING' | 'ONGOING' | 'UPCOMING' | 'CLOSED' | 'LISTED'>('ACTIVE_UPCOMING');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'gantt' | 'table' | 'grid'>('gantt');

  const [selectedDetailIpo, setSelectedDetailIpo] = useState<IPO | null>(null);

  // Fetch IPO Data from API route handler (live crawled source of truth)
  const fetchIpoData = async (forceSync = false, src: DataSource = dataSource) => {
    setLoading(true);
    try {
      const url = `/api/ipo?source=${src}&forceSync=${forceSync}`;
      const res = await fetch(url);
      const json: CacheApiResponse = await res.json();

      if (json.success && json.data) {
        setIpos(json.data);
        setIsLiveSync(json.isLiveSync);
        setSyncNotice(json.notice || null);
        if (json.lastSyncedAt) {
          setLastSyncedAt(json.lastSyncedAt);
        }
      }
    } catch {
      // Keep existing state or fallback gracefully
    } finally {
      setLoading(false);
    }
  };

  const handleSourceChange = (newSource: DataSource) => {
    setDataSource(newSource);
    fetchIpoData(false, newSource);
  };

  const fetchUpcomingIpos = async () => {
    setUpcomingLoading(true);
    setUpcomingError(null);
    try {
      const res = await fetch('/api/upcoming-ipos');
      const json: ZerodhaUpcomingIPOResponse = await res.json();
      if (!json.success) throw new Error(json.error || 'Unable to load upcoming IPOs');
      setUpcomingIpos(json.data);
    } catch (error) {
      setUpcomingError(error instanceof Error ? error.message : 'Unable to load upcoming IPOs');
    } finally {
      setUpcomingLoading(false);
    }
  };

  useEffect(() => {
    fetchIpoData();
    fetchUpcomingIpos();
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

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Banner with Calendar Highlights */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-5 sm:p-8 text-white shadow-md relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6">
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

        <div className="flex w-full sm:w-auto flex-wrap items-center gap-2 sm:gap-3 z-10 shrink-0">
          <Link
            href="/gmp"
            className="inline-flex flex-1 sm:flex-none justify-center items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xs hover:brightness-110 transition shadow-md cursor-pointer"
          >
            <Flame className="w-4 h-4 text-white" />
            <span>Live GMP</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            href="/analytics"
            className="inline-flex flex-1 sm:flex-none justify-center items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition border border-white/20 cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 text-purple-300" />
            <span>Market Stats</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Live Market Notice Banner (if fallback active) */}
      {!isLiveSync && syncNotice && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-900 shadow-sm">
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

      {/* Interactive Controls & View Switcher Bar */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Left: Main Category Tabs */}
          <div className="flex max-w-full overflow-x-auto items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-mono">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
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
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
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
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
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

          {/* Right Group: Status Filter Dropdown + View Switcher + Refresh Button */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {/* Status Dropdown Menu in same horizontal space */}
            <div className="flex min-w-0 flex-1 sm:flex-none items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-mono">
              <span className="text-[10px] uppercase font-bold text-slate-500 pl-2 flex items-center gap-1">
                <Filter className="w-3 h-3 text-cyan-600" />
                Status:
              </span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as any)}
                className="min-w-0 flex-1 sm:flex-none bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-2xs"
              >
                <option value="ACTIVE_UPCOMING">🔥 Open & Upcoming (Focus)</option>
                <option value="ONGOING">🟢 Open for Bidding</option>
                <option value="UPCOMING">🔵 Upcoming Scheduled</option>
                <option value="ALL">All (Incl. Closed/Listed)</option>
              </select>
            </div>

            {/* View Mode Toggle: Gantt Calendar (Centerpiece) vs Table vs Grid */}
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
                  <span className="hidden sm:inline">Calendar Gantt</span>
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
                  <span className="hidden sm:inline">Table</span>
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
                  <span className="hidden sm:inline">Cards</span>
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
            window.location.href = `/probability?ipo=${ipo.id}`;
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
                      <button
                        onClick={() => setSelectedDetailIpo(ipo)}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition text-[11px] font-bold cursor-pointer border border-slate-200"
                      >
                        Details
                      </button>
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
            />
          ))}
        </div>
      )}

      <UpcomingIPOsTable
        ipos={upcomingIpos}
        loading={upcomingLoading}
        error={upcomingError}
        onRefresh={fetchUpcomingIpos}
      />

      {/* Comprehensive IPODetailModal */}
      <IPODetailModal
        ipo={selectedDetailIpo}
        onClose={() => setSelectedDetailIpo(null)}
      />
    </div>
  );
}

