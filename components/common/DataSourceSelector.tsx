'use client';

import React, { useEffect, useState } from 'react';
import { DataSource } from '@/types/ipo';
import { Database, Check, Sparkles } from 'lucide-react';

interface DataSourceSelectorProps {
  value?: DataSource;
  onChange?: (newSource: DataSource) => void;
  className?: string;
  compact?: boolean;
}

export function DataSourceSelector({
  value,
  onChange,
  className = '',
  compact = false,
}: DataSourceSelectorProps) {
  const [selectedSource, setSelectedSource] = useState<DataSource>('investorgain');

  // Enforce InvestorGain source exclusively
  useEffect(() => {
    setSelectedSource('investorgain');
    localStorage.setItem('freshipo_data_source', 'investorgain');
    onChange?.('investorgain');
  }, [value]);

  const handleSelect = (src: DataSource) => {
    setSelectedSource('investorgain');
    localStorage.setItem('freshipo_data_source', 'investorgain');
    onChange?.('investorgain');
  };

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl border border-slate-200/80 text-xs font-mono ${className}`}>
        <span className="text-[10px] uppercase font-bold text-slate-500 px-2 flex items-center gap-1">
          <Database className="w-3 h-3 text-cyan-600" />
          Source:
        </span>
        <button
          onClick={() => handleSelect('investorgain')}
          className="px-2.5 py-1 rounded-lg font-bold transition cursor-pointer flex items-center gap-1 bg-white text-cyan-700 shadow-xs border border-slate-200 font-extrabold"
        >
          <span>InvestorGain</span>
          <Check className="w-3 h-3 text-cyan-600" />
        </button>

        {/* IPOWatch option commented out & disabled as per user instruction */}
        {/*
        <button
          onClick={() => handleSelect('ipowatch')}
          className="px-2.5 py-1 rounded-lg font-bold text-slate-400 opacity-50 cursor-not-allowed flex items-center gap-1"
          disabled
        >
          <span>IPOWatch (Disabled)</span>
        </button>
        */}
      </div>
    );
  }

  return (
    <div className={`bg-white border border-slate-200/90 rounded-2xl p-3 shadow-xs space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono font-bold text-slate-700 flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 text-cyan-600" />
          Live Market Data Source
        </span>
        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
          Exclusive: InvestorGain.com
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 text-xs font-mono">
        <button
          onClick={() => handleSelect('investorgain')}
          className="p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between bg-cyan-50/70 border-cyan-500 ring-2 ring-cyan-200 text-cyan-950 font-bold"
        >
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900 flex items-center gap-1">
              InvestorGain.com
              <Sparkles className="w-3 h-3 text-amber-500 fill-amber-400" />
            </span>
            <span className="text-[10px] text-slate-500 font-medium">
              Live GMP & Subscription Data Ingestion Pipeline
            </span>
          </div>
          <span className="w-4 h-4 rounded-full bg-cyan-600 text-white flex items-center justify-center text-[10px]">
            ✓
          </span>
        </button>
      </div>
    </div>
  );
}

