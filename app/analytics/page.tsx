'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { IPO, CacheApiResponse, DataSource } from '@/types/ipo';
import { FlameBadge } from '@/components/gmp/FlameBadge';
import { OnDemandRefreshBanner } from '@/components/gmp/OnDemandRefreshBanner';
import { DataSourceSelector } from '@/components/common/DataSourceSelector';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
  Legend,
} from 'recharts';
import Link from 'next/link';
import {
  BarChart3,
  TrendingUp,
  Building,
  Flame,
  Sparkles,
  ArrowRight,
  RefreshCw,
  SlidersHorizontal,
  Layers,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Info,
} from 'lucide-react';

type ActiveStatType = 'issue_size' | 'gmp' | 'subscription';

export default function AnalyticsPage() {
  const [ipos, setIpos] = useState<IPO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
  const [dataSource, setDataSource] = useState<DataSource>('investorgain');
  const [activeStat, setActiveStat] = useState<ActiveStatType>('issue_size');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'MAINBOARD' | 'SME'>('ALL');
  const [scopeFilter, setScopeFilter] = useState<'OPEN_UPCOMING' | 'ALL'>('OPEN_UPCOMING');
  const [sortBy, setSortBy] = useState<'value_desc' | 'date_asc'>('value_desc');

  const fetchIpoData = async (forceSync = false, src: DataSource = dataSource) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/ipo?source=${src}${forceSync ? '&forceSync=true' : ''}`);
      const json: CacheApiResponse = await res.json();
      if (json.success && json.data) {
        setIpos(json.data);
        if (json.lastSyncedAt) {
          setLastSyncedAt(json.lastSyncedAt);
        }
      }
    } catch {
      // Handle error gracefully
    } finally {
      setLoading(false);
    }
  };

  const handleSourceChange = (newSource: DataSource) => {
    setDataSource(newSource);
    fetchIpoData(false, newSource);
  };

  useEffect(() => {
    fetchIpoData();
  }, []);

  // Filter pool for open & upcoming IPOs
  const targetIpos = useMemo(() => {
    let list = [...ipos];

    // Scope filter (Default: Open & Upcoming)
    if (scopeFilter === 'OPEN_UPCOMING') {
      list = list.filter((i) => i.status === 'ONGOING' || i.status === 'UPCOMING');
    }

    // Category filter
    if (categoryFilter !== 'ALL') {
      list = list.filter((i) => i.category === categoryFilter);
    }

    // Sorting
    return list.sort((a, b) => {
      if (sortBy === 'value_desc') {
        if (activeStat === 'issue_size') return b.issueSizeInCrores - a.issueSizeInCrores;
        if (activeStat === 'gmp') return b.gmp.percentage - a.gmp.percentage;
        if (activeStat === 'subscription') return b.subscription.retail - a.subscription.retail;
      }
      return new Date(a.dates.openDate).getTime() - new Date(b.dates.openDate).getTime();
    });
  }, [ipos, scopeFilter, categoryFilter, sortBy, activeStat]);

  // Overall KPI statistics
  const stats = useMemo(() => {
    const openUpcoming = ipos.filter((i) => i.status === 'ONGOING' || i.status === 'UPCOMING');
    const targetPool = scopeFilter === 'OPEN_UPCOMING' ? openUpcoming : ipos;

    let totalIssueSize = 0;
    let mainboardIssueSize = 0;
    let smeIssueSize = 0;

    let maxGmpVal = 0;
    let maxGmpName = '';
    let maxGmpRupees = 0;
    let totalGmpGainSum = 0;
    let positiveGmpCount = 0;

    let maxRetailSubVal = 0;
    let maxRetailName = '';
    let totalRetailSubSum = 0;
    let totalOverallSubSum = 0;

    for (const item of targetPool) {
      const size = item.issueSizeInCrores || 0;
      totalIssueSize += size;
      if (item.category === 'MAINBOARD') mainboardIssueSize += size;
      else smeIssueSize += size;

      totalGmpGainSum += item.gmp.percentage;
      if (item.gmp.percentage > 0) positiveGmpCount++;
      if (item.gmp.percentage > maxGmpVal) {
        maxGmpVal = item.gmp.percentage;
        maxGmpName = item.name;
        maxGmpRupees = item.gmp.value;
      }

      const retSub = item.subscription.retail || 0;
      const totSub = item.subscription.total || 0;
      totalRetailSubSum += retSub;
      totalOverallSubSum += totSub;

      if (retSub > maxRetailSubVal) {
        maxRetailSubVal = retSub;
        maxRetailName = item.name;
      }
    }

    const count = targetPool.length || 1;
    const avgIssueSize = Math.round(totalIssueSize / count);
    const avgGmpGain = (totalGmpGainSum / count).toFixed(1);
    const positiveGmpPercent = Math.round((positiveGmpCount / count) * 100);
    const avgRetailSub = (totalRetailSubSum / count).toFixed(1);
    const avgTotalSub = (totalOverallSubSum / count).toFixed(1);

    return {
      totalCount: targetPool.length,
      openCount: ipos.filter((i) => i.status === 'ONGOING').length,
      upcomingCount: ipos.filter((i) => i.status === 'UPCOMING').length,
      totalIssueSize,
      mainboardIssueSize,
      smeIssueSize,
      avgIssueSize,
      maxGmpGain: maxGmpVal > 0 ? maxGmpVal.toFixed(0) : '0',
      maxGmpName,
      maxGmpValue: maxGmpRupees,
      avgGmpGain,
      positiveGmpPercent,
      maxRetailSub: maxRetailSubVal > 0 ? maxRetailSubVal.toFixed(1) : '0.0',
      maxRetailName,
      avgRetailSub,
      avgTotalSub,
    };
  }, [ipos, scopeFilter]);

  // Chart data formatted for Recharts
  const chartData = useMemo(() => {
    return targetIpos.map((ipo) => ({
      name: ipo.name.length > 18 ? `${ipo.name.slice(0, 16)}...` : ipo.name,
      fullName: ipo.name,
      symbol: ipo.symbol,
      category: ipo.category,
      status: ipo.status,
      openDate: ipo.dates.openDate,
      closeDate: ipo.dates.closeDate,
      issueSize: ipo.issueSizeInCrores,
      gmpPercentage: ipo.gmp.percentage,
      gmpValue: ipo.gmp.value,
      estimatedListingPrice: ipo.gmp.estimatedListingPrice,
      retailSub: ipo.subscription.retail,
      totalSub: ipo.subscription.total,
      qibSub: ipo.subscription.qib,
      color:
        ipo.category === 'MAINBOARD'
          ? activeStat === 'issue_size'
            ? '#0284c7'
            : activeStat === 'gmp'
            ? '#10b981'
            : '#7c3aed'
          : activeStat === 'issue_size'
          ? '#f97316'
          : activeStat === 'gmp'
          ? '#f59e0b'
          : '#ec4899',
    }));
  }, [targetIpos, activeStat]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold font-mono tracking-wide border border-white/20">
            <BarChart3 className="w-3.5 h-3.5 text-purple-400" />
            <span>PRIMARY MARKET METRICS & COMPARATIVE ANALYSIS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            IPO Market Analytics & Bar Visualizations
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl font-medium">
            Click any statistic card below to expand a full comparative bar chart across all open and upcoming IPO offerings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 z-10 shrink-0">
          <DataSourceSelector
            value={dataSource}
            onChange={handleSourceChange}
            compact
          />
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition border border-white/20 cursor-pointer"
          >
            <span>Open Gantt Calendar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* On-Demand Data Refresh Banner (Urges user to fetch live rates due to 1x daily cron limit) */}
      <OnDemandRefreshBanner
        onRefresh={() => fetchIpoData(true)}
        loading={loading}
        lastSyncedAt={lastSyncedAt}
      />

      {/* 3 Interactive KPI Cards (Click to Expand Bar Chart) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* 1. IPO Issue Size Card */}
        <button
          onClick={() => setActiveStat('issue_size')}
          className={`text-left rounded-3xl p-5 transition-all cursor-pointer flex flex-col justify-between border-2 ${
            activeStat === 'issue_size'
              ? 'bg-cyan-50/60 border-cyan-500 shadow-md ring-4 ring-cyan-100'
              : 'bg-white border-slate-200/90 hover:border-cyan-300 shadow-sm hover:shadow'
          }`}
        >
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <span className="text-[11px] text-cyan-800 uppercase font-mono font-bold tracking-wider flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-cyan-600" />
                Total Issue Size (₹ Cr)
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                  activeStat === 'issue_size'
                    ? 'bg-cyan-600 text-white border-cyan-600'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {activeStat === 'issue_size' ? 'Chart Active' : 'Click to View'}
              </span>
            </div>
            <div className="text-3xl font-black font-mono text-slate-900">
              ₹{stats.totalIssueSize.toLocaleString('en-IN')} <span className="text-sm font-semibold text-slate-500">Cr</span>
            </div>
          </div>

          <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-3 space-y-1 font-mono text-xs mt-3 w-full">
            <div className="flex items-center justify-between text-slate-600">
              <span>Mainboard Total:</span>
              <strong className="text-cyan-700">₹{stats.mainboardIssueSize.toLocaleString('en-IN')} Cr</strong>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>SME Platform Total:</span>
              <strong className="text-orange-700">₹{stats.smeIssueSize.toLocaleString('en-IN')} Cr</strong>
            </div>
            <div className="flex items-center justify-between text-slate-500 pt-1 border-t border-slate-100 text-[11px]">
              <span>Avg Size / Offering:</span>
              <span>₹{stats.avgIssueSize} Cr</span>
            </div>
          </div>
        </button>

        {/* 2. Grey Market Premium (GMP) Card */}
        <button
          onClick={() => setActiveStat('gmp')}
          className={`text-left rounded-3xl p-5 transition-all cursor-pointer flex flex-col justify-between border-2 ${
            activeStat === 'gmp'
              ? 'bg-orange-50/60 border-orange-500 shadow-md ring-4 ring-orange-100'
              : 'bg-white border-slate-200/90 hover:border-orange-300 shadow-sm hover:shadow'
          }`}
        >
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <span className="text-[11px] text-orange-800 uppercase font-mono font-bold tracking-wider flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-orange-600" />
                Live GMP & Expected Gain (%)
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                  activeStat === 'gmp'
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {activeStat === 'gmp' ? 'Chart Active' : 'Click to View'}
              </span>
            </div>
            <div className="text-3xl font-black font-mono text-emerald-600">
              +{stats.avgGmpGain}% <span className="text-sm font-semibold text-slate-500">Avg Return</span>
            </div>
          </div>

          <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-3 space-y-1 font-mono text-xs mt-3 w-full">
            <div className="flex items-center justify-between text-slate-600">
              <span>Top GMP Gainer:</span>
              <strong className="text-orange-600 truncate max-w-[140px]" title={stats.maxGmpName}>
                +{stats.maxGmpGain}% ({stats.maxGmpName.split(' ')[0]})
              </strong>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Bullish Sentiment:</span>
              <strong className="text-emerald-700">{stats.positiveGmpPercent}% positive GMP</strong>
            </div>
            <div className="flex items-center justify-between text-slate-500 pt-1 border-t border-slate-100 text-[11px]">
              <span>Active Pipeline:</span>
              <span><strong>{stats.openCount}</strong> Open | <strong>{stats.upcomingCount}</strong> Upcoming</span>
            </div>
          </div>
        </button>

        {/* 3. Retail Subscription Multiples Card */}
        <button
          onClick={() => setActiveStat('subscription')}
          className={`text-left rounded-3xl p-5 transition-all cursor-pointer flex flex-col justify-between border-2 ${
            activeStat === 'subscription'
              ? 'bg-purple-50/60 border-purple-500 shadow-md ring-4 ring-purple-100'
              : 'bg-white border-slate-200/90 hover:border-purple-300 shadow-sm hover:shadow'
          }`}
        >
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <span className="text-[11px] text-purple-800 uppercase font-mono font-bold tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-purple-600" />
                Retail (RII) Subscription (x)
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                  activeStat === 'subscription'
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {activeStat === 'subscription' ? 'Chart Active' : 'Click to View'}
              </span>
            </div>
            <div className="text-3xl font-black font-mono text-purple-700">
              {stats.maxRetailSub}x <span className="text-sm font-semibold text-slate-500">Peak Bids</span>
            </div>
          </div>

          <div className="bg-white/90 border border-slate-200/80 rounded-2xl p-3 space-y-1 font-mono text-xs mt-3 w-full">
            <div className="flex items-center justify-between text-slate-600">
              <span>Highest Retail Demand:</span>
              <strong className="text-purple-700 truncate max-w-[140px]" title={stats.maxRetailName}>
                {stats.maxRetailName.split(' ')[0]} ({stats.maxRetailSub}x)
              </strong>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Avg Retail Demand:</span>
              <strong className="text-slate-900">{stats.avgRetailSub}x subscription</strong>
            </div>
            <div className="flex items-center justify-between text-slate-500 pt-1 border-t border-slate-100 text-[11px]">
              <span>Overall Book Demand:</span>
              <span>Avg <strong>{stats.avgTotalSub}x</strong> total bids</span>
            </div>
          </div>
        </button>
      </div>

      {/* Expanded Interactive Bar Chart Section */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        {/* Chart Header & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-900 text-white">
                {activeStat === 'issue_size'
                  ? 'Issue Size Comparison (₹ Cr)'
                  : activeStat === 'gmp'
                  ? 'Grey Market Premium & Listing Pop (%)'
                  : 'Retail (RII) Subscription Multiples (x)'}
              </span>
              <span className="text-xs font-mono text-slate-500">
                ({targetIpos.length} IPOs displayed)
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              {activeStat === 'issue_size' && 'Comparative Issue Size for Open & Upcoming IPO Offerings'}
              {activeStat === 'gmp' && 'Expected Listing Gain (%) and Grey Market Premium Rates'}
              {activeStat === 'subscription' && 'Retail Bidding Multiples and Quota Oversubscription Rates'}
            </h3>
          </div>

          {/* Chart Controls Bar */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            {/* Scope Toggle: Open & Upcoming vs All */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                onClick={() => setScopeFilter('OPEN_UPCOMING')}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  scopeFilter === 'OPEN_UPCOMING'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Open & Upcoming
              </button>
              <button
                onClick={() => setScopeFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  scopeFilter === 'ALL'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Issues
              </button>
            </div>

            {/* Category Toggle: All / Mainboard / SME */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
              {(['ALL', 'MAINBOARD', 'SME'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sort Toggle */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                onClick={() => setSortBy('value_desc')}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  sortBy === 'value_desc'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Highest First
              </button>
              <button
                onClick={() => setSortBy('date_asc')}
                className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  sortBy === 'date_asc'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                By Date
              </button>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-cyan-600"></span>
            <span className="text-slate-700 font-bold">Mainboard IPOs</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-orange-500"></span>
            <span className="text-slate-700 font-bold">SME IPOs</span>
          </div>
        </div>

        {/* Responsive Recharts Bar Chart */}
        {loading ? (
          <div className="p-16 text-center">
            <RefreshCw className="w-8 h-8 text-cyan-600 animate-spin mx-auto mb-2" />
            <p className="text-xs font-mono text-slate-600">Loading chart analytics...</p>
          </div>
        ) : chartData.length === 0 ? (
          <div className="p-16 text-center bg-slate-50 rounded-2xl border border-slate-200">
            <p className="text-sm font-mono font-bold text-slate-700">No IPO offerings match the selected filters.</p>
          </div>
        ) : (
          <div className="h-96 w-full font-mono text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 20, left: 10, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  angle={-35}
                  textAnchor="end"
                  interval={0}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  height={70}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#475569' }}
                  tickFormatter={(val) =>
                    activeStat === 'issue_size'
                      ? `₹${val}Cr`
                      : activeStat === 'gmp'
                      ? `${val}%`
                      : `${val}x`
                  }
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl text-xs font-mono space-y-1 border border-slate-700">
                          <p className="font-bold text-cyan-300 text-sm">{d.fullName}</p>
                          <p className="text-[11px] text-slate-300">
                            Category: <span className="font-bold text-white">{d.category}</span> | Status: <span className="font-bold text-emerald-400">{d.status}</span>
                          </p>
                          <p className="text-[11px] text-slate-300">
                            Bidding: {d.openDate} → {d.closeDate}
                          </p>
                          <div className="border-t border-slate-700 pt-1 mt-1 space-y-0.5">
                            {activeStat === 'issue_size' && (
                              <p className="text-cyan-400 font-bold text-sm">
                                Issue Size: ₹{d.issueSize} Cr
                              </p>
                            )}
                            {activeStat === 'gmp' && (
                              <>
                                <p className="text-emerald-400 font-bold text-sm">
                                  Expected Pop: +{d.gmpPercentage}% (+₹{d.gmpValue})
                                </p>
                                <p className="text-[11px] text-slate-400">
                                  Est. Listing Price: ₹{d.estimatedListingPrice}
                                </p>
                              </>
                            )}
                            {activeStat === 'subscription' && (
                              <>
                                <p className="text-purple-400 font-bold text-sm">
                                  Retail Bids: {d.retailSub}x
                                </p>
                                <p className="text-[11px] text-slate-400">
                                  Total Book: {d.totalSub}x | QIB: {d.qibSub}x
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey={
                    activeStat === 'issue_size'
                      ? 'issueSize'
                      : activeStat === 'gmp'
                      ? 'gmpPercentage'
                      : 'retailSub'
                  }
                  radius={[6, 6, 0, 0]}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Insight Footer Box */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-start gap-3 text-xs font-mono text-slate-600">
          <Info className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-800 block mb-0.5">Market Analytics Summary</strong>
            {activeStat === 'issue_size' && (
              <p>
                Showing comparative issue size across open and upcoming IPO offerings. Mainboard offerings account for <strong>₹{stats.mainboardIssueSize.toLocaleString('en-IN')} Cr</strong> of total primary capital formation.
              </p>
            )}
            {activeStat === 'gmp' && (
              <p>
                Listing gains reflect current grey market demand. <strong>{stats.positiveGmpPercent}%</strong> of active and upcoming offerings are trading above their upper price band.
              </p>
            )}
            {activeStat === 'subscription' && (
              <p>
                Retail subscription multiples show public interest. Peak retail demand stands at <strong>{stats.maxRetailSub}x</strong> led by {stats.maxRetailName}.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
