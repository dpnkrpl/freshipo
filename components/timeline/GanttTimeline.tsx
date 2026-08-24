import React from 'react';
import { DateTimeline, TimelinePhase } from '@/types/ipo';
import { CheckCircle2, Clock, Calendar, ArrowRight } from 'lucide-react';

interface GanttTimelineProps {
  dates: DateTimeline;
  compact?: boolean;
}

export const GanttTimeline: React.FC<GanttTimelineProps> = ({ dates, compact = false }) => {
  const nowTime = new Date().getTime();

  const parseDate = (dStr?: string) => {
    if (!dStr) return null;
    const timestamp = new Date(dStr).getTime();
    return isNaN(timestamp) ? null : timestamp;
  };

  const phasesRaw = [
    { id: 'anchor', label: 'Anchor Bid', dateStr: dates.anchorDate },
    { id: 'open', label: 'Issue Open', dateStr: dates.openDate },
    { id: 'close', label: 'Issue Close', dateStr: dates.closeDate },
    { id: 'allotment', label: 'Allotment', dateStr: dates.allotmentDate },
    { id: 'refund', label: 'Refunds', dateStr: dates.refundDate },
    { id: 'demat', label: 'Demat Credit', dateStr: dates.dematDate },
    { id: 'listing', label: 'Listing Day', dateStr: dates.listingDate },
  ];

  // Determine completion and active status for each phase
  let activePhaseFound = false;
  const phases: TimelinePhase[] = phasesRaw.map((p, index) => {
    const time = parseDate(p.dateStr);
    const isCompleted = time ? nowTime >= time + 86400000 : false;
    let isActive = false;

    if (!isCompleted && !activePhaseFound && time) {
      if (nowTime >= time && nowTime <= time + 86400000) {
        isActive = true;
        activePhaseFound = true;
      } else if (index > 0 && nowTime < time) {
        isActive = true;
        activePhaseFound = true;
      }
    }

    return {
      id: p.id as TimelinePhase['id'],
      label: p.label,
      dateStr: p.dateStr || 'TBA',
      isCompleted,
      isActive,
    };
  });

  const formatDate = (dateStr?: string) => {
    if (!dateStr || dateStr === 'TBA') return 'TBA';
    try {
      const date = new Date(dateStr);
      return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
      }).format(date);
    } catch {
      return dateStr;
    }
  };

  if (compact) {
    return (
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500 font-mono mb-1">
          <span>{formatDate(dates.openDate)} (Open)</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          <span>{formatDate(dates.closeDate)} (Close)</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-emerald-700 font-bold">{formatDate(dates.listingDate)} (List)</span>
        </div>
        <div className="grid grid-cols-7 gap-1 h-2 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
          {phases.map((phase) => (
            <div
              key={phase.id}
              title={`${phase.label}: ${formatDate(phase.dateStr)}`}
              className={`h-full rounded-sm transition-all duration-300 ${
                phase.isCompleted
                  ? 'bg-emerald-500 shadow-xs'
                  : phase.isActive
                  ? 'bg-cyan-500 animate-pulse'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-cyan-600" />
          <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">
            IPO Lifecycle Gantt Timeline
          </h4>
        </div>
        <span className="text-xs text-slate-600 font-mono bg-white px-2.5 py-1 rounded-full border border-slate-200 font-semibold shadow-xs">
          7 Phase Tracking
        </span>
      </div>

      {/* Visual Gantt Bar */}
      <div className="relative mb-6">
        <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden border border-slate-300 flex">
          {phases.map((phase) => (
            <div
              key={phase.id}
              style={{ width: `${100 / phases.length}%` }}
              className={`h-full border-r border-white last:border-0 transition-all duration-500 ${
                phase.isCompleted
                  ? 'bg-emerald-500'
                  : phase.isActive
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-500 animate-pulse'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Phase Nodes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {phases.map((phase) => (
          <div
            key={phase.id}
            className={`p-2.5 rounded-xl border transition-all duration-200 flex flex-col justify-between ${
              phase.isCompleted
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : phase.isActive
                ? 'bg-cyan-50 border-cyan-300 shadow-xs text-cyan-900'
                : 'bg-white border-slate-200 text-slate-500'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] uppercase font-mono tracking-wider font-bold opacity-90">
                {phase.label}
              </span>
              {phase.isCompleted ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : phase.isActive ? (
                <Clock className="w-3.5 h-3.5 text-cyan-600 animate-spin-slow shrink-0" />
              ) : (
                <div className="w-2 h-2 rounded-full bg-slate-300 shrink-0" />
              )}
            </div>

            <div className="text-xs font-bold font-mono">
              {formatDate(phase.dateStr)}
            </div>

            {phase.isActive && (
              <span className="mt-1.5 inline-block text-[9px] font-bold uppercase tracking-wider text-cyan-800 bg-cyan-100 px-1.5 py-0.5 rounded text-center">
                Active Phase
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
