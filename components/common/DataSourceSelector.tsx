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
  const [selectedSource, setSelectedSource] = useState<DataSource>(value || 'investorgain');

  // Sync external value prop or load from localStorage on mount
  useEffect(() => {
    if (value) {
      setSelectedSource(value);
    } else {
      const stored = localStorage.getItem('freshipo_data_source') as DataSource | null;
      if (stored && (stored === 'investorgain' || stored === 'ipowatch')) {
        setSelectedSource(stored);
        onChange?.(stored);
      } else {
        setSelectedSource('investorgain');
        localStorage.setItem('freshipo_data_source', 'investorgain');
      }
    }
  }, [value]);

  const handleSelect = (src: DataSource) => {
    setSelectedSource(src);
    localStorage.setItem('freshipo_data_source', src);
    onChange?.(src);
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
          className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer flex items-center gap-1 ${
            selectedSource === 'investorgain'
              ? 'bg-white text-cyan-700 shadow-xs border border-slate-200 font-extrabold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>InvestorGain</span>
          {selectedSource === 'investorgain' && <Check className="w-3 h-3 text-cyan-600" />}
        </button>

        <button
          onClick={() => handleSelect('ipowatch')}
          className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer flex items-center gap-1 ${
            selectedSource === 'ipowatch'
              ? 'bg-white text-orange-700 shadow-xs border border-slate-200 font-extrabold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>IPOWatch</span>
          {selectedSource === 'ipowatch' && <Check className="w-3 h-3 text-orange-600" />}
        </button>
      </div>
    );
  }

  return (
    <div className={`bg-white border border-slate-200/90 rounded-2xl p-3 shadow-xs space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono font-bold text-slate-700 flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 text-cyan-600" />
          Select Live Market Data Source
        </span>
        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
          Default: InvestorGain.com
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        <button
          onClick={() => handleSelect('investorgain')}
          className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
            selectedSource === 'investorgain'
              ? 'bg-cyan-50/70 border-cyan-500 ring-2 ring-cyan-200 text-cyan-950 font-bold'
              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-extrabold text-slate-900 flex items-center gap-1">
              InvestorGain.com
              <Sparkles className="w-3 h-3 text-amber-500 fill-amber-400" />
            </span>
            {selectedSource === 'investorgain' && (
              <span className="w-4 h-4 rounded-full bg-cyan-600 text-white flex items-center justify-center text-[10px]">
                ✓
              </span>
            )}
          </div>
          <span className="text-[10px] text-slate-500 font-medium">
            Primary Live GMP Report #331 crawler
          </span>
        </button>

        <button
          onClick={() => handleSelect('ipowatch')}
          className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
            selectedSource === 'ipowatch'
              ? 'bg-orange-50/70 border-orange-500 ring-2 ring-orange-200 text-orange-950 font-bold'
              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-extrabold text-slate-900">IPOWatch.in</span>
            {selectedSource === 'ipowatch' && (
              <span className="w-4 h-4 rounded-full bg-orange-600 text-white flex items-center justify-center text-[10px]">
                ✓
              </span>
            )}
          </div>
          <span className="text-[10px] text-slate-500 font-medium">
            Alternative Live Market Rate tables
          </span>
        </button>
      </div>
    </div>
  );
}
