'use client';

import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';

export const FloatingDisclaimer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className="fixed bottom-5 right-5 z-50 font-sans"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      {/* Floating Notice Popover */}
      {isOpen && (
        <div className="absolute bottom-14 right-0 w-80 sm:w-96 bg-slate-900/95 text-white backdrop-blur-xl border border-amber-500/40 rounded-2xl p-4.5 shadow-2xl animate-fade-in text-xs space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wide">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Compliance & Risk Notice</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
              }}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
              title="Close Notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-slate-300 text-[11px] leading-relaxed space-y-1.5 font-medium">
            <p>
              <strong className="text-white font-bold">1. Not SEBI Registered:</strong> We are <span className="text-amber-300 font-bold">NOT</span> a SEBI-registered investment advisor, research analyst, or financial authority.
            </p>
            <p>
              <strong className="text-white font-bold">2. No Investment Advice:</strong> We do <span className="text-amber-300 font-bold">NOT</span> recommend, suggest, or endorse buying or selling any IPOs, equities, or financial instruments.
            </p>
            <p>
              <strong className="text-white font-bold">3. Aggregator & Probabilistic Data Only:</strong> FreshIPO is purely a data aggregator providing market data, unofficial grey market rates (GMP), and mathematical allotment probability simulations for educational and analytical purposes only.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
              Informational Only
            </span>
            <span>Invest at your own risk</span>
          </div>
        </div>
      )}

      {/* Floating Exclamation Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center justify-center w-11 h-11 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-lg hover:shadow-amber-500/25 transition-all transform hover:scale-105 cursor-pointer border-2 border-white/80 ring-4 ring-amber-500/20"
        title="Important SEBI Compliance & Risk Disclaimer"
        aria-label="Important Compliance & Risk Disclaimer"
      >
        <span className="text-lg font-black font-mono">!</span>

        {/* Pulse ring for visibility */}
        <span className="absolute -inset-0.5 rounded-full bg-amber-400 animate-ping opacity-25 pointer-events-none group-hover:opacity-0" />
      </button>
    </div>
  );
};
