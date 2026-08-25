'use client';

import React, { useState, useMemo } from 'react';
import { IPO, CalculatedProbability } from '@/types/ipo';
import { HISTORICAL_IPOS } from '@/lib/constants/mock-ipos';
import confetti from 'canvas-confetti';
import {
  Calculator,
  Percent,
  Sparkles,
  Award,
  Users,
  TrendingUp,
  HelpCircle,
} from 'lucide-react';

interface AllotmentCalculatorProps {
  initialIpoId?: string;
  availableIpos?: IPO[];
}

export const AllotmentCalculator: React.FC<AllotmentCalculatorProps> = ({
  initialIpoId,
  availableIpos = HISTORICAL_IPOS,
}) => {
  const [selectedIpoId, setSelectedIpoId] = useState<string>(
    initialIpoId || availableIpos[0]?.id || 'ather-energy-ltd'
  );

  const selectedIpo = useMemo(() => {
    return (
      availableIpos.find((item) => item.id === selectedIpoId) ||
      availableIpos[0] ||
      HISTORICAL_IPOS[0]
    );
  }, [availableIpos, selectedIpoId]);

  const [retailTimes, setRetailTimes] = useState<number>(
    selectedIpo?.subscription?.retail || 10
  );

  const [panCount, setPanCount] = useState<number>(3);

  // Sync state when selected IPO changes
  const handleSelectIpo = (id: string) => {
    setSelectedIpoId(id);
    const target = availableIpos.find((item) => item.id === id);
    if (target) {
      setRetailTimes(target.subscription.retail > 0 ? target.subscription.retail : 5);
    }
  };

  // Perform SEBI Multi-PAN Allotment Calculations
  const calculation: CalculatedProbability = useMemo(() => {
    const sub = Math.max(0.1, retailTimes);

    // SEBI Single-account probability: P1 = min(1, 1 / RetailTimes)
    const p1 = Math.min(1, 1 / sub);

    // Multi-PAN combined probability under N distinct family PANs: P(>=1) = 1 - (1 - P1)^N
    const pN = 1 - Math.pow(1 - p1, panCount);

    const singlePanPercent = Math.round(p1 * 10000) / 100;
    const combinedPercent = Math.round(pN * 10000) / 100;

    const lotSize = selectedIpo.lotSize || 1;
    const priceMax = selectedIpo.priceBand?.max || 100;
    const gmpValue = selectedIpo.gmp?.value || 0;

    const profitPerLot = lotSize * gmpValue;
    const investmentPerPan = lotSize * priceMax;
    const totalInvestment = investmentPerPan * panCount;

    // Expected Value = P(>=1) * Profit Per Lot
    const expectedProfitOneLot = Math.round(p1 * profitPerLot);
    const expectedProfitAllLots = Math.round(pN * profitPerLot);

    let lotteryTier: CalculatedProbability['lotteryTier'] = 'MODERATE';
    let strategyAdvice = '';

    if (combinedPercent >= 99.9) {
      lotteryTier = 'GUARANTEED';
      strategyAdvice = 'Almost 100% chance of receiving at least 1 lot allotment!';
    } else if (combinedPercent >= 60) {
      lotteryTier = 'HIGH_ODDS';
      strategyAdvice = 'Excellent probability! Applying with multiple family PANs significantly boosts your odds.';
    } else if (combinedPercent >= 25) {
      lotteryTier = 'MODERATE';
      strategyAdvice = 'Decent chance. Consider adding 1 or 2 more family PANs to push odds above 50%.';
    } else if (combinedPercent >= 10) {
      lotteryTier = 'LOW_ODDS';
      strategyAdvice = 'High oversubscription issue. Splitting capital into 1 lot per family PAN is the optimal strategy.';
    } else {
      lotteryTier = 'EXTREME_LOTTERY';
      strategyAdvice = 'Bumper retail demand (bumper lottery). Distribute max 1 lot across all available family PANs.';
    }

    return {
      singlePanProbability: singlePanPercent,
      combinedProbability: combinedPercent,
      retailSubscriptionTimes: sub,
      panCount,
      expectedProfitOneLot,
      expectedProfitAllLots,
      investmentAmount: totalInvestment,
      lotteryTier,
      strategyAdvice,
    };
  }, [retailTimes, panCount, selectedIpo]);

  const triggerConfetti = () => {
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#059669', '#0284c7', '#7c3aed', '#d97706'],
    });
  };

  const getTierBadge = () => {
    switch (calculation.lotteryTier) {
      case 'GUARANTEED':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'HIGH_ODDS':
        return 'bg-cyan-50 text-cyan-800 border-cyan-300';
      case 'MODERATE':
        return 'bg-purple-50 text-purple-800 border-purple-300';
      case 'LOW_ODDS':
        return 'bg-amber-50 text-amber-800 border-amber-300';
      case 'EXTREME_LOTTERY':
        return 'bg-rose-50 text-rose-800 border-rose-300';
    }
  };

  return (
    <div className="w-full bg-white border border-slate-200/90 rounded-3xl p-5 md:p-8 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-5 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  Multi-PAN Retail Allotment Calculator
                </h3>
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  SEBI Rules
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulate exact mathematical odds of receiving at least 1 retail lot using family PAN accounts
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={triggerConfetti}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:brightness-110 transition shadow-sm cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Test Lucky Draw</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls & Inputs */}
        <div className="lg:col-span-6 space-y-5">
          {/* Target IPO Select */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 font-mono">
              1. Select Target IPO
            </label>
            <select
              value={selectedIpoId}
              onChange={(e) => handleSelectIpo(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none transition cursor-pointer"
            >
              {availableIpos.map((ipo) => (
                <option key={ipo.id} value={ipo.id}>
                  {ipo.name} ({ipo.category}) — Retail: {ipo.subscription.retail}x | GMP: +₹{ipo.gmp.value}
                </option>
              ))}
            </select>
          </div>

          {/* Retail Subscription Slider */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                2. Retail Subscription (RII Multiple)
              </label>
              <div className="flex items-center gap-1 bg-white border border-slate-300 px-2.5 py-1 rounded-lg shadow-xs">
                <input
                  type="number"
                  min="0.1"
                  max="500"
                  step="0.1"
                  value={retailTimes}
                  onChange={(e) => setRetailTimes(Math.max(0.1, parseFloat(e.target.value) || 1))}
                  className="w-16 bg-transparent text-right font-mono font-bold text-sm text-emerald-700 focus:outline-none"
                />
                <span className="text-xs text-emerald-700 font-bold">x</span>
              </div>
            </div>

            <input
              type="range"
              min="0.5"
              max="150"
              step="0.5"
              value={retailTimes}
              onChange={(e) => setRetailTimes(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1 font-semibold">
              <span>0.5x (Under)</span>
              <span>25x</span>
              <span>50x</span>
              <span>100x</span>
              <span>150x+ (Heavy)</span>
            </div>
          </div>

          {/* Number of Family PANs */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Users className="w-3.5 h-3.5 text-cyan-600" />
                3. Number of Family PAN Accounts (N)
              </label>
              
              {/* Direct Numeric PAN Input with Increment / Decrement */}
              <div className="flex items-center gap-1.5 bg-white border border-slate-300 px-2 py-1 rounded-xl shadow-2xs">
                <button
                  type="button"
                  onClick={() => setPanCount(Math.max(1, panCount - 1))}
                  className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center transition cursor-pointer text-sm"
                  title="Decrease PAN"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={panCount}
                  onChange={(e) => setPanCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-12 bg-transparent text-center font-mono font-bold text-sm text-cyan-800 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setPanCount(panCount + 1)}
                  className="w-6 h-6 rounded-lg bg-cyan-100 hover:bg-cyan-200 text-cyan-800 font-bold flex items-center justify-center transition cursor-pointer text-sm"
                  title="Add PAN"
                >
                  +
                </button>
                <span className="text-xs text-slate-500 font-mono pl-1">
                  {panCount === 1 ? 'PAN' : 'PANs'}
                </span>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-6 gap-1.5 mb-3">
              {[1, 2, 3, 5, 10, 20].map((n) => (
                <button
                  key={n}
                  onClick={() => setPanCount(n)}
                  className={`py-1.5 rounded-xl text-xs font-mono font-bold border transition cursor-pointer ${
                    panCount === n
                      ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {n} {n === 1 ? 'PAN' : 'PANs'}
                </button>
              ))}
            </div>

            <input
              type="range"
              min="1"
              max="50"
              step="1"
              value={panCount}
              onChange={(e) => setPanCount(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1 font-semibold">
              <span>1 Account</span>
              <span>10 Accounts</span>
              <span>25 Accounts</span>
              <span>50+ Custom Accounts</span>
            </div>
          </div>

          {/* Investment Summary */}
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <span className="text-slate-500 block text-[10px]">1 Lot Cost ({selectedIpo.lotSize} shares):</span>
              <span className="text-slate-900 font-bold text-sm">
                ₹{(selectedIpo.lotSize * selectedIpo.priceBand.max).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <span className="text-slate-500 block text-[10px]">Total Outlay ({panCount} PANs):</span>
              <span className="text-cyan-700 font-bold text-sm">
                ₹{calculation.investmentAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Results & Visual Probability Gauge */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
          <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-6 relative overflow-hidden flex flex-col items-center text-center">
            <span
              className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider border mb-3 ${getTierBadge()}`}
            >
              {calculation.lotteryTier.replace('_', ' ')}
            </span>

            {/* Combined Probability Radial Percentage Display */}
            <div className="relative my-2 flex flex-col items-center justify-center">
              <div className="text-5xl md:text-6xl font-black font-mono tracking-tight text-emerald-600 drop-shadow-xs">
                {calculation.combinedProbability}%
              </div>
              <span className="text-xs font-bold text-slate-600 mt-1 uppercase tracking-wider font-mono">
                Combined Win Chance (At least 1 Lot)
              </span>
            </div>

            {/* Comparison Pill */}
            <div className="mt-4 w-full bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs font-mono shadow-xs">
              <div className="text-left">
                <span className="text-slate-500 text-[11px] block">Single PAN Probability:</span>
                <span className="text-slate-800 font-bold">{calculation.singlePanProbability}%</span>
              </div>

              <div className="h-7 w-[1px] bg-slate-200" />

              <div className="text-right">
                <span className="text-cyan-700 text-[11px] block font-semibold">{panCount} Family PANs Odds:</span>
                <span className="text-emerald-600 font-bold text-sm">{calculation.combinedProbability}%</span>
              </div>
            </div>

            {/* Strategy Advice */}
            <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs text-left flex items-start gap-2.5 w-full">
              <Award className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed font-medium">{calculation.strategyAdvice}</p>
            </div>
          </div>

          {/* Expected Profit Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white border border-emerald-200 rounded-xl p-3.5 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-mono font-bold mb-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Profit If Allotted (1 Lot):</span>
              </div>
              <span className="text-lg font-bold font-mono text-emerald-700">
                +₹{(selectedIpo.lotSize * selectedIpo.gmp.value).toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5 font-medium">
                ({selectedIpo.gmp.percentage.toFixed(1)}% listing gain)
              </span>
            </div>

            <div className="bg-white border border-cyan-200 rounded-xl p-3.5 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs text-cyan-700 font-mono font-bold mb-1">
                <Percent className="w-3.5 h-3.5" />
                <span>Expected Value (EV):</span>
              </div>
              <span className="text-lg font-bold font-mono text-cyan-800">
                ₹{calculation.expectedProfitAllLots.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5 font-medium">
                Weighted by lottery probability
              </span>
            </div>
          </div>

          {/* SEBI Educational Rule Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="text-amber-900 block font-bold">
                SEBI Retail Allotment Rule:
              </strong>
              <p className="text-[11px] text-amber-800 leading-relaxed font-mono">
                In oversubscribed retail issues, SEBI mandates that every successful applicant gets strictly <strong>1 lot</strong> via randomized computer lottery. Submitting multiple lots under a single PAN does <strong>NOT</strong> increase win probability. Submitting 1 lot under <strong>{panCount} distinct family PANs</strong> is the optimal strategy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
