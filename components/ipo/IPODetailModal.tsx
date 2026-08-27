'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { IPO } from '@/types/ipo';
import { FlameBadge } from '@/components/gmp/FlameBadge';
import { GanttTimeline } from '@/components/timeline/GanttTimeline';
import { SubscriptionChart } from '@/components/charts/SubscriptionChart';
import { AllotmentCalculator } from '@/components/calculator/AllotmentCalculator';
import {
  X,
  Building2,
  FileText,
  TrendingUp,
  ExternalLink,
  ShieldCheck,
  BarChart2,
  Calculator,
} from 'lucide-react';

interface IPODetailModalProps {
  ipo: IPO | null;
  onClose: () => void;
}

export const IPODetailModal: React.FC<IPODetailModalProps> = ({ ipo, onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'financials' | 'subscription' | 'calculator'>('overview');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setActiveTab('overview');
  }, [ipo?.id]);

  useEffect(() => {
    if (!ipo) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [ipo, onClose]);

  if (!ipo || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <button
        type="button"
        aria-label="Close IPO details"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Modal Top Header */}
        <div className="p-5 md:p-6 bg-slate-50 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-800 font-mono text-base shadow-xs">
              {ipo.symbol.slice(0, 3)}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                  {ipo.category}
                </span>
                <span className="text-[10px] font-mono text-slate-500 font-medium">
                  Sector: {ipo.sector}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900">{ipo.name}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <FlameBadge
              fireRating={ipo.gmp.fireRating}
              gmpValue={ipo.gmp.value}
              gmpPercentage={ipo.gmp.percentage}
              size="md"
            />
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-600 hover:text-slate-900 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-white px-6 gap-2 text-xs font-mono">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-3 border-b-2 font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'overview'
                ? 'border-cyan-600 text-cyan-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Overview & Timeline
          </button>

          <button
            onClick={() => setActiveTab('financials')}
            className={`py-3 px-3 border-b-2 font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'financials'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            Financials & Objects
          </button>

          <button
            onClick={() => setActiveTab('subscription')}
            className={`py-3 px-3 border-b-2 font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'subscription'
                ? 'border-purple-600 text-purple-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Subscription Bids
          </button>

          <button
            onClick={() => setActiveTab('calculator')}
            className={`py-3 px-3 border-b-2 font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'calculator'
                ? 'border-pink-600 text-pink-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Allotment Simulator
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-white">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Key Issue Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                  <span className="text-slate-500 block text-[10px] mb-1 font-semibold">Price Band</span>
                  <span className="text-slate-900 font-bold text-sm">
                    ₹{ipo.priceBand.min} – ₹{ipo.priceBand.max}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                  <span className="text-slate-500 block text-[10px] mb-1 font-semibold">Lot Size</span>
                  <span className="text-slate-900 font-bold text-sm">
                    {ipo.lotSize} Shares
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    ₹{(ipo.lotSize * ipo.priceBand.max).toLocaleString('en-IN')} / lot
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                  <span className="text-slate-500 block text-[10px] mb-1 font-semibold">Issue Size</span>
                  <span className="text-cyan-700 font-bold text-sm">
                    ₹{ipo.issueSizeInCrores} Cr
                  </span>
                  {ipo.freshIssueCrores !== undefined && (
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      Fresh: ₹{ipo.freshIssueCrores} Cr | OFS: ₹{ipo.offerForSaleCrores} Cr
                    </span>
                  )}
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                  <span className="text-slate-500 block text-[10px] mb-1 font-semibold">Estimated Listing</span>
                  <span className="text-emerald-700 font-bold text-sm">
                    ₹{ipo.gmp.estimatedListingPrice} (+{ipo.gmp.percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>

              {/* Gantt Lifecycle Component */}
              <GanttTimeline dates={ipo.dates} />

              {/* Lead Managers & Registrar */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                  <span className="text-slate-500 uppercase font-mono font-bold block mb-2 text-[10px]">
                    Lead Managers (BRLMs)
                  </span>
                  <ul className="space-y-1.5 font-mono text-slate-700">
                    {ipo.leadManagers.map((lm, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                        <span>{lm}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <span className="text-slate-500 uppercase font-mono font-bold block mb-2 text-[10px]">
                      Registrar to the Issue
                    </span>
                    <span className="font-mono text-slate-900 text-sm font-bold block">
                      {ipo.registrar.name}
                    </span>
                  </div>
                  <a
                    href={ipo.registrar.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-700 hover:text-emerald-800 transition"
                  >
                    <span>Check Allotment Status on Registrar Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'financials' && (
            <div className="space-y-6">
              {/* Financial Metrics Summary */}
              {ipo.financials ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                    <span className="text-slate-500 block text-[10px]">Revenue</span>
                    <span className="text-slate-900 font-bold text-base">
                      ₹{ipo.financials.revenueCrores.toLocaleString('en-IN')} Cr
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                    <span className="text-slate-500 block text-[10px]">PAT (Net Profit)</span>
                    <span className={`font-bold text-base ${ipo.financials.patCrores >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                      ₹{ipo.financials.patCrores.toLocaleString('en-IN')} Cr
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                    <span className="text-slate-500 block text-[10px]">EPS (Earnings Per Share)</span>
                    <span className="text-cyan-700 font-bold text-base">
                      ₹{ipo.financials.eps}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                    <span className="text-slate-500 block text-[10px]">Return on Net Worth</span>
                    <span className="text-purple-700 font-bold text-base">
                      {ipo.financials.ronwPercent}%
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 font-mono">Detailed financial statement pending filing.</p>
              )}

              {/* Objects of the Issue */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  Objects of the Issue (DRHP / RHP)
                </h4>
                <ul className="space-y-2 text-xs text-slate-700 font-mono">
                  {ipo.objectsOfIssue.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'subscription' && (
            <SubscriptionChart subscription={ipo.subscription} />
          )}

          {activeTab === 'calculator' && (
            <AllotmentCalculator initialIpoId={ipo.id} />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
