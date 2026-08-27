'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { IPOWatchGMPItem, GMPResponseData, DataSource } from '@/types/ipo';
import { FlameBadge } from '@/components/gmp/FlameBadge';
import Link from 'next/link';
import {
  Flame,
  Search,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  Layers,
  Building,
  Briefcase,
  SlidersHorizontal,
  LayoutGrid,
  ListFilter,
  Info,
  Calendar,
  IndianRupee,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';

export default function GMPPage() {
  const [data, setData] = useState<{ mainboard: IPOWatchGMPItem[]; sme: IPOWatchGMPItem[] }>({
    mainboard: [],
    sme: [],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [isLiveSync, setIsLiveSync] = useState<boolean>(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
  const [dataSource, setDataSource] = useState<DataSource>('investorgain');

  const [activeTab, setActiveTab] = useState<'ALL' | 'MAINBOARD' | 'SME'>('MAINBOARD');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Open' | 'Upcoming' | 'Closed' | 'Listed'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'gain_desc' | 'gmp_desc' | 'status' | 'name'>('gain_desc');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const fetchGMPData = async (forceSync = false, src: DataSource = dataSource) => {
    setLoading(true);
    try {
      const url = `/api/gmp?source=${src}${forceSync ? '&forceSync=true' : ''}`;
      const res = await fetch(url);
      const json: GMPResponseData = await res.json();
      if (json.success) {
        setData({
          mainboard: json.mainboard || [],
          sme: json.sme || [],
        });
        setIsLiveSync(json.isLiveSync);
        setNotice(json.notice || null);
        setLastSyncedAt(json.lastSyncedAt);
      }
    } catch {
      // keep fallback
    } finally {
      setLoading(false);
    }
  };

  const handleSourceChange = (newSource: DataSource) => {
    setDataSource(newSource);
    fetchGMPData(false, newSource);
  };

  useEffect(() => {
    fetchGMPData();
  }, []);

  // Filtered and sorted items based on activeTab, search, status, and sort criteria
  const displayedItems = useMemo(() => {
    let items: IPOWatchGMPItem[] = [];
    if (activeTab === 'ALL') {
      items = [...data.mainboard, ...data.sme];
    } else if (activeTab === 'MAINBOARD') {
      items = [...data.mainboard];
    } else {
      items = [...data.sme];
    }

    // Status filter
    if (statusFilter !== 'all') {
      items = items.filter((i) => i.status.toLowerCase() === statusFilter.toLowerCase());
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.priceBand.toLowerCase().includes(q) ||
          i.dates.toLowerCase().includes(q)
      );
    }

    // Sorting
    return items.sort((a, b) => {
      if (sortBy === 'gain_desc') return b.gainPercentage - a.gainPercentage;
      if (sortBy === 'gmp_desc') return b.gmpValue - a.gmpValue;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });
  }, [data, activeTab, statusFilter, searchQuery, sortBy]);

  // Summary statistics computed across currently displayed tab items
  const stats = useMemo<{
    mainboardCount: number;
    smeCount: number;
    openCount: number;
    upcomingCount: number;
    topGainer: IPOWatchGMPItem | null;
    avgGain: string;
    bullishPercent: number;
  }>(() => {
    const all: IPOWatchGMPItem[] = [...data.mainboard, ...data.sme];
    const targetPool: IPOWatchGMPItem[] =
      activeTab === 'ALL' ? all : activeTab === 'MAINBOARD' ? data.mainboard : data.sme;

    const openCount = targetPool.filter((i) => i.status === 'Open').length;
    const upcomingCount = targetPool.filter((i) => i.status === 'Upcoming').length;

    let topGainer: IPOWatchGMPItem | null = null;
    let totalGain = 0;
    let positiveCount = 0;

    targetPool.forEach((item) => {
      totalGain += item.gainPercentage;
      if (item.gainPercentage > 0) positiveCount++;
      if (!topGainer || item.gainPercentage > topGainer.gainPercentage) {
        topGainer = item;
      }
    });

    const avgGain = targetPool.length > 0 ? (totalGain / targetPool.length).toFixed(1) : '0';
    const bullishPercent =
      targetPool.length > 0 ? Math.round((positiveCount / targetPool.length) * 100) : 0;

    return {
      mainboardCount: data.mainboard.length,
      smeCount: data.sme.length,
      openCount,
      upcomingCount,
      topGainer,
      avgGain,
      bullishPercent,
    };
  }, [data, activeTab]);

  const formatSyncTime = (isoString?: string) => {
    if (!isoString) return 'Just now';
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch {
      return 'Just now';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner / Heading */}
      <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-600 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute left-1/3 -top-10 w-48 h-48 bg-yellow-300/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold font-mono tracking-wide border border-white/30">
              <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
              <span>LIVE PRIMARY MARKET CRAWLER PIPELINE</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-3">
              Live IPO Grey Market Premium (GMP)
            </h1>
            <p className="text-sm sm:text-base text-orange-50 max-w-2xl font-medium">
              Real-time unofficial grey market premium rates, expected listing estimates, and flame heat ratings for all ongoing and upcoming Mainboard & SME IPOs in India.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="bg-white/15 backdrop-blur-md border border-white/30 rounded-2xl p-3.5 text-xs font-mono flex items-center gap-3">
              <div>
                <span className="text-orange-100 block text-[10px]">CRAWLER STATUS</span>
                <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  {isLiveSync ? 'Live Sync Active' : 'Cached Snapshot'}
                </span>
              </div>
              <div className="h-6 w-[1px] bg-white/30"></div>
              <div>
                <span className="text-orange-100 block text-[10px]">LAST SYNC</span>
                <span className="font-bold text-white text-xs">{formatSyncTime(lastSyncedAt)}</span>
              </div>
            </div>

            <button
              onClick={() => fetchGMPData(true)}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white text-orange-950 font-bold text-xs hover:bg-orange-50 transition shadow-md cursor-pointer disabled:opacity-75"
            >
              <RefreshCw className={`w-4 h-4 text-orange-600 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Rates</span>
            </button>
          </div>
        </div>
      </div>

      {/* Notice Banner (if fallback active) */}
      {notice && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between text-xs text-amber-900 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-xl text-amber-700">
              <AlertTriangle className="w-5 h-5 shrink-0" />
            </div>
            <div>
              <strong className="font-bold block text-sm text-amber-900">Ingestion Notice</strong>
              <p className="text-amber-800">{notice}</p>
            </div>
          </div>
          <button
            onClick={() => fetchGMPData(true)}
            className="px-3 py-1.5 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold font-mono transition"
          >
            Retry
          </button>
        </div>
      )}

      {/* Key Metric Analytics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
              Top GMP Gainer
            </span>
            <div className="p-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-600">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 line-clamp-1">
            {stats.topGainer ? stats.topGainer.name : 'N/A'}
          </div>
          <div className="flex items-center gap-1.5 mt-1 font-mono text-xs font-bold text-orange-600">
            <span>+{stats.topGainer ? stats.topGainer.gainPercentage.toFixed(1) : 0}%</span>
            <span className="text-slate-400 font-normal">
              ({stats.topGainer ? stats.topGainer.gmpRaw : '₹0'})
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
              Average Listing Gain
            </span>
            <div className="p-2 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono">
            +{stats.avgGain}%
          </div>
          <div className="text-xs text-slate-500 mt-1 font-medium">
            Across {displayedItems.length} tracked issues
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
              Currently Bidding
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-600 font-mono">
            {stats.openCount} Open IPOs
          </div>
          <div className="text-xs text-slate-500 mt-1 font-medium">
            + {stats.upcomingCount} Upcoming issues
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
              Bullish Sentiment
            </span>
            <div className="p-2 rounded-xl bg-purple-50 border border-purple-200 text-purple-700">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-purple-700 font-mono">
            {stats.bullishPercent}% Premium
          </div>
          <div className="text-xs text-slate-500 mt-1 font-medium">
            Issues trading at positive GMP
          </div>
        </div>
      </div>

      {/* Mainboard vs SME Navigation Tabs & Controls */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Segmented Category Buttons */}
          <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl border border-slate-200/80">
            <button
              onClick={() => setActiveTab('MAINBOARD')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                activeTab === 'MAINBOARD'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200 font-extrabold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building className="w-4 h-4 text-cyan-600" />
              <span>Mainboard IPOs</span>
              <span
                className={`px-2 py-0.5 text-[10px] rounded-full font-mono font-bold ${
                  activeTab === 'MAINBOARD' ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {data.mainboard.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('SME')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                activeTab === 'SME'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200 font-extrabold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase className="w-4 h-4 text-orange-600" />
              <span>SME IPOs</span>
              <span
                className={`px-2 py-0.5 text-[10px] rounded-full font-mono font-bold ${
                  activeTab === 'SME' ? 'bg-orange-100 text-orange-800' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {data.sme.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('ALL')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                activeTab === 'ALL'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200 font-extrabold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4 text-emerald-600" />
              <span>All IPOs</span>
              <span
                className={`px-2 py-0.5 text-[10px] rounded-full font-mono font-bold ${
                  activeTab === 'ALL' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {data.mainboard.length + data.sme.length}
              </span>
            </button>
          </div>

          {/* Search and Filter Row */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search IPO, price, or date..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-slate-700 font-semibold focus:outline-none cursor-pointer"
              >
                <option value="gain_desc">Highest Gain %</option>
                <option value="gmp_desc">Highest GMP ₹</option>
                <option value="name">Company Name</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Table View"
              >
                <ListFilter className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Grid Cards View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Status Pill Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono border-t border-slate-100 pt-3">
          <span className="text-slate-400 text-[11px] uppercase font-bold mr-1">Status:</span>
          {(['all', 'Open', 'Upcoming', 'Closed', 'Listed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-full border text-xs font-semibold transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {st === 'all' ? 'All Status' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content: Table or Grid */}
      {loading ? (
        <div className="p-16 text-center bg-white border border-slate-200 rounded-3xl shadow-sm">
          <RefreshCw className="w-10 h-10 text-orange-500 animate-spin mx-auto mb-3" />
          <p className="text-sm font-mono font-bold text-slate-700">Crawling live grey market premiums...</p>
          <p className="text-xs text-slate-400 mt-1">Extracting Mainboard & SME rate tables...</p>
        </div>
      ) : displayedItems.length === 0 ? (
        <div className="p-16 text-center bg-white border border-slate-200 rounded-3xl shadow-sm">
          <Info className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-base font-bold text-slate-800">No IPO GMP records matched your criteria</p>
          <p className="text-xs text-slate-500 mt-1 font-mono">Try searching with a different name or clearing filters.</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Card View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedItems.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200/90 hover:border-orange-300 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                          item.category === 'MAINBOARD'
                            ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                            : 'bg-orange-50 text-orange-800 border-orange-200'
                        }`}
                      >
                        {item.category}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                          item.status === 'Open'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse'
                            : item.status === 'Upcoming'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 line-clamp-1">{item.name}</h3>
                  </div>
                  <span className="text-xl" title={`Trend: ${item.trend}`}>
                    {item.trendEmoji}
                  </span>
                </div>

                {/* Live Flame Badge */}
                <div className="my-3">
                  <FlameBadge
                    fireRating={item.fireRating}
                    gmpValue={item.gmpValue}
                    gmpPercentage={item.gainPercentage}
                    size="md"
                  />
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 gap-2 my-4 text-xs font-mono">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                    <span className="text-[10px] text-slate-500 block mb-0.5">Price Band</span>
                    <span className="text-slate-900 font-bold">{item.priceBand}</span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                    <span className="text-[10px] text-slate-500 block mb-0.5">Est. Listing</span>
                    <span className="text-emerald-700 font-bold">
                      {item.estimatedListingPrice ? `₹${item.estimatedListingPrice}` : item.estimatedListing}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                    <span className="text-[10px] text-slate-500 block mb-0.5">Issue Dates</span>
                    <span className="text-slate-800 font-bold line-clamp-1">{item.dates}</span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                    <span className="text-[10px] text-slate-500 block mb-0.5">Issue Size</span>
                    <span className="text-slate-600 font-medium">{item.issueSize || '-'}</span>
                  </div>
                </div>
              </div>

              {/* Action button */}
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                {item.detailUrl ? (
                  <a
                    href={item.detailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition"
                  >
                    <span>View IPO Details</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                  </a>
                ) : (
                  <Link
                    href="/"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition"
                  >
                    <span>View IPO Details</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Data-Dense Table View */
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono text-slate-600 uppercase tracking-wider">
                  <th className="py-4 px-4 font-bold">IPO Name & Category</th>
                  <th className="py-4 px-4 font-bold">Live IPO GMP*</th>
                  <th className="py-4 px-4 font-bold">Trend</th>
                  <th className="py-4 px-4 font-bold">Price Band</th>
                  <th className="py-4 px-4 font-bold">Issue Size</th>
                  <th className="py-4 px-4 font-bold">Est. Listing Price</th>
                  <th className="py-4 px-4 font-bold">Issue Dates</th>
                  <th className="py-4 px-4 font-bold">Status</th>
                  <th className="py-4 px-4 font-bold">Updated</th>
                  <th className="py-4 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-mono">
                {displayedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition group">
                    {/* IPO Name & Category */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm font-mono border ${
                            item.category === 'MAINBOARD'
                              ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                              : 'bg-orange-50 border-orange-200 text-orange-800'
                          }`}
                        >
                          {item.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 text-sm block group-hover:text-orange-600 transition">
                            {item.name}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded inline-block mt-0.5 border ${
                              item.category === 'MAINBOARD'
                                ? 'bg-cyan-50 text-cyan-700 border-cyan-200'
                                : 'bg-orange-50 text-orange-700 border-orange-200'
                            }`}
                          >
                            {item.category}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Live Flame GMP */}
                    <td className="py-4 px-4">
                      <FlameBadge
                        fireRating={item.fireRating}
                        gmpValue={item.gmpValue}
                        gmpPercentage={item.gainPercentage}
                        size="sm"
                      />
                    </td>

                    {/* Trend */}
                    <td className="py-4 px-4 text-center">
                      <span className="text-base" title={`Trend: ${item.trend}`}>
                        {item.trendEmoji}
                      </span>
                    </td>

                    {/* Price Band */}
                    <td className="py-4 px-4 font-bold text-slate-900">{item.priceBand}</td>

                    {/* Issue Size */}
                    <td className="py-4 px-4 font-medium text-slate-700">{item.issueSize || '-'}</td>

                    {/* Estimated Listing */}
                    <td className="py-4 px-4">
                      <span className="font-bold text-emerald-700 text-sm">
                        {item.estimatedListingPrice ? `₹${item.estimatedListingPrice}` : item.estimatedListing}
                      </span>
                      <span className="text-[11px] text-emerald-600 font-bold block">
                        (+{item.gainPercentage.toFixed(1)}%)
                      </span>
                    </td>

                    {/* Dates */}
                    <td className="py-4 px-4 font-medium text-slate-700">{item.dates}</td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-full border uppercase tracking-wider ${
                          item.status === 'Open'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 animate-pulse'
                            : item.status === 'Upcoming'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    {/* Last Updated */}
                    <td className="py-4 px-4 text-[11px] text-slate-500">{item.lastUpdated}</td>

                    {/* Action */}
                    <td className="py-4 px-4 text-right">
                      {item.detailUrl ? (
                        <a
                          href={item.detailUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-[11px] transition shadow-xs"
                        >
                          <span>Details</span>
                          <ExternalLink className="w-3 h-3 text-slate-500" />
                        </a>
                      ) : (
                        <Link
                          href="/"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-[11px] transition shadow-xs"
                        >
                          <span>Details</span>
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Educational & Disclaimer Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
          <ShieldAlert className="w-4.5 h-4.5 text-orange-600" />
          <span>Understanding IPO Grey Market Premium (GMP)</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed font-mono">
          * Grey Market Premium (GMP) is an unofficial, unregulated sentiment metric traded among market participants prior to official exchange listing. GMP fluctuates rapidly based on overall market conditions, anchor investor interest, and QIB/retail subscription numbers. Calculations provided here are for educational and tracking purposes.
        </p>
      </div>
    </div>
  );
}
