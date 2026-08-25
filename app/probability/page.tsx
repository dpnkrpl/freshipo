'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { IPO, CacheApiResponse } from '@/types/ipo';
import { HISTORICAL_IPOS } from '@/lib/constants/mock-ipos';
import { AllotmentCalculator } from '@/components/calculator/AllotmentCalculator';
import {
  TrendingUp,
  Award,
  Users,
  ShieldCheck,
  Percent,
  RefreshCw,
  HelpCircle,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import Link from 'next/link';

function ProbabilityContent() {
  const searchParams = useSearchParams();
  const requestedIpoId = searchParams.get('ipo') || undefined;

  const [ipos, setIpos] = useState<IPO[]>(HISTORICAL_IPOS);
  const [loading, setLoading] = useState<boolean>(true);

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

  return (
    <div className="space-y-8 animate-fade-in">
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
