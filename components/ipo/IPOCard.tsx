import React from 'react';
import { IPO } from '@/types/ipo';
import { FlameBadge } from '@/components/gmp/FlameBadge';
import { GanttTimeline } from '@/components/timeline/GanttTimeline';
import { TrendingUp, ExternalLink } from 'lucide-react';

interface IPOCardProps {
  ipo: IPO;
  onSelect: (ipo: IPO) => void;
  onCalculateOdds?: (ipo: IPO) => void;
}

export const IPOCard: React.FC<IPOCardProps> = ({ ipo, onSelect, onCalculateOdds }) => {
  const getStatusBadge = () => {
    switch (ipo.status) {
      case 'ONGOING':
        return 'bg-emerald-50 text-emerald-700 border-emerald-300 animate-pulse';
      case 'UPCOMING':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'CLOSED':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'LISTED':
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="group relative bg-white hover:border-cyan-400 border border-slate-200/90 rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between shadow-sm hover:shadow-md">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center font-bold text-slate-800 font-mono text-sm group-hover:border-cyan-500 transition">
              {ipo.symbol.slice(0, 3)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                  {ipo.category}
                </span>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getStatusBadge()}`}>
                  {ipo.status}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-cyan-700 transition line-clamp-1 mt-1">
                {ipo.name}
              </h3>
            </div>
          </div>
        </div>

        {/* Live Flame GMP Badge */}
        <div className="my-3">
          <FlameBadge
            fireRating={ipo.gmp.fireRating}
            gmpValue={ipo.gmp.value}
            gmpPercentage={ipo.gmp.percentage}
            size="md"
          />
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 my-4 text-xs font-mono">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
            <span className="text-[10px] text-slate-500 block mb-0.5">Price Band</span>
            <span className="text-slate-900 font-bold">
              ₹{ipo.priceBand.min} – ₹{ipo.priceBand.max}
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
            <span className="text-[10px] text-slate-500 block mb-0.5">Lot Size</span>
            <span className="text-slate-900 font-bold">
              {ipo.lotSize} Shares (₹{(ipo.lotSize * ipo.priceBand.max).toLocaleString('en-IN')})
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
            <span className="text-[10px] text-slate-500 block mb-0.5">Issue Size</span>
            <span className="text-cyan-700 font-bold">
              ₹{ipo.issueSizeInCrores} Cr
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
            <span className="text-[10px] text-slate-500 block mb-0.5">Total Subscription</span>
            <span className="text-emerald-700 font-bold">
              {ipo.subscription.total.toFixed(2)}x
            </span>
          </div>
        </div>

        {/* Compact Gantt Timeline */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <GanttTimeline dates={ipo.dates} compact />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          onClick={() => onSelect(ipo)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition border border-slate-200 cursor-pointer"
        >
          <span>View Details</span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
        </button>

        {onCalculateOdds && (
          <button
            onClick={() => onCalculateOdds(ipo)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition cursor-pointer"
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>Calc Odds</span>
          </button>
        )}
      </div>
    </div>
  );
};
