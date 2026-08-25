'use client';

import React, { useState } from 'react';
import { RefreshCw, Clock, Zap, CheckCircle2, Info } from 'lucide-react';

interface OnDemandRefreshBannerProps {
  onRefresh: () => Promise<void> | void;
  loading?: boolean;
  lastSyncedAt?: string;
  className?: string;
}

export function OnDemandRefreshBanner({
  onRefresh,
  loading = false,
  lastSyncedAt,
  className = '',
}: OnDemandRefreshBannerProps) {
  const [justRefreshed, setJustRefreshed] = useState(false);

  const handleRefreshClick = async () => {
    if (loading) return;
    try {
      await onRefresh();
      setJustRefreshed(true);
      setTimeout(() => setJustRefreshed(false), 3000);
    } catch {
      // error handled upstream
    }
  };

  const formatSyncTime = (isoString?: string) => {
    if (!isoString) return 'Just now';
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
    } catch {
      return 'Just now';
    }
  };

  return (
    <div
      className={`bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-5 sm:p-6 text-white shadow-md border border-indigo-900/50 relative overflow-hidden ${className}`}
    >
      {/* Background glow highlights */}
      <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute left-1/4 -top-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
        {/* Left Message & Notice */}
        <div className="space-y-1.5 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 text-[11px] font-mono font-bold uppercase tracking-wider">
              <Zap className="w-3 h-3 text-cyan-400" />
              On-Demand Live Sync
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-[11px] font-mono font-bold">
              <Info className="w-3 h-3 text-amber-400" />
              Vercel Free Tier: 1x Daily Auto-Cron Limit
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
            Need real-time GMP rates or fresh IPO subscription numbers right now?
          </h3>

          <p className="text-xs text-slate-300 max-w-2xl font-medium leading-relaxed">
            Automated background cron runs once per day at 06:00 UTC due to Vercel Free limits. Click the <strong className="text-cyan-300 font-bold">Refresh On-Demand Data</strong> button anytime to trigger instant live scraping!
          </p>
        </div>

        {/* Right Controls & Timestamp */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          {/* Timestamp badge */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-3.5 py-2 text-xs font-mono flex items-center gap-2.5 text-slate-200">
            <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-bold">Last Synced</span>
              <span className="font-bold text-white text-xs">{formatSyncTime(lastSyncedAt)}</span>
            </div>
          </div>

          {/* Refresh Action Button */}
          <button
            onClick={handleRefreshClick}
            disabled={loading}
            className={`inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl font-mono font-extrabold text-xs transition transform duration-200 cursor-pointer shadow-lg active:scale-95 ${
              justRefreshed
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-emerald-900/30'
                : 'bg-gradient-to-r from-cyan-500 via-emerald-500 to-teal-500 text-slate-950 hover:brightness-110 shadow-cyan-900/40'
            } disabled:opacity-70`}
          >
            {justRefreshed ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-slate-950" />
                <span>Rates Updated Live!</span>
              </>
            ) : (
              <>
                <RefreshCw className={`w-4 h-4 text-slate-950 ${loading ? 'animate-spin' : ''}`} />
                <span>{loading ? 'Crawling Live Rates...' : 'Refresh On-Demand Data'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
