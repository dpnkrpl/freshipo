'use client';

import React, { useState, useMemo } from 'react';
import { IPO } from '@/types/ipo';
import { FlameBadge } from '@/components/gmp/FlameBadge';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Sparkles,
  ExternalLink,
  Flame,
  Info,
  Clock,
  ArrowRight,
  Building,
  Briefcase,
} from 'lucide-react';

interface IPOCalendarGanttProps {
  ipos: IPO[];
  onSelectIpo: (ipo: IPO) => void;
  onCalculateOdds: (ipo: IPO) => void;
}

export const IPOCalendarGantt: React.FC<IPOCalendarGanttProps> = ({
  ipos,
  onSelectIpo,
  onCalculateOdds,
}) => {
  const [hoveredIpoId, setHoveredIpoId] = useState<string | null>(null);

  // Compute the calendar timeline bounds (minDate and maxDate) across all IPOs
  const { calendarDays, minTimestamp, maxTimestamp, totalDays, todayDateStr } = useMemo(() => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const todayTs = new Date(`${todayStr}T00:00:00Z`).getTime();

    let earliest = todayTs - 7 * 86400000; // 7 days prior
    let latest = todayTs + 14 * 86400000; // 14 days ahead

    ipos.forEach((ipo) => {
      if (ipo.dates.openDate) {
        const openTs = new Date(`${ipo.dates.openDate}T00:00:00Z`).getTime();
        if (!isNaN(openTs) && openTs < earliest) earliest = openTs;
      }
      if (ipo.dates.closeDate) {
        const closeTs = new Date(`${ipo.dates.closeDate}T00:00:00Z`).getTime();
        if (!isNaN(closeTs) && closeTs > latest) latest = closeTs;
      }
    });

    // Normalize to midnight UTC and add padding
    const startDate = new Date(earliest);
    startDate.setUTCDate(startDate.getUTCDate() - 1);
    startDate.setUTCHours(0, 0, 0, 0);

    const endDate = new Date(latest);
    endDate.setUTCDate(endDate.getUTCDate() + 2);
    endDate.setUTCHours(0, 0, 0, 0);

    const days: {
      dateStr: string;
      dayNumber: number;
      monthName: string;
      dayName: string;
      isToday: boolean;
      isWeekend: boolean;
      timestamp: number;
    }[] = [];

    const cur = new Date(startDate);
    while (cur <= endDate) {
      const dateStr = cur.toISOString().split('T')[0];
      const dayNumber = cur.getUTCDate();
      const monthName = cur.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
      const dayName = cur.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
      const dayOfWeek = cur.getUTCDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const isToday = dateStr === todayStr;

      days.push({
        dateStr,
        dayNumber,
        monthName,
        dayName,
        isToday,
        isWeekend,
        timestamp: cur.getTime(),
      });

      cur.setUTCDate(cur.getUTCDate() + 1);
    }

    const minTs = days[0]?.timestamp || startDate.getTime();
    const maxTs = days[days.length - 1]?.timestamp || endDate.getTime();

    return {
      calendarDays: days,
      minTimestamp: minTs,
      maxTimestamp: maxTs,
      totalDays: days.length,
      todayDateStr: todayStr,
    };
  }, [ipos]);

  // Helper to calculate left % and width % for an IPO bar
  const getGanttPosition = (openDateStr: string, closeDateStr: string) => {
    const openTs = new Date(`${openDateStr}T00:00:00Z`).getTime();
    const closeTs = new Date(`${closeDateStr}T00:00:00Z`).getTime();

    if (isNaN(openTs) || isNaN(closeTs) || totalDays === 0) {
      return { leftPercent: 0, widthPercent: 10 };
    }

    const dayMs = 86400000;
    const startIndex = calendarDays.findIndex((d) => d.dateStr === openDateStr);
    const endIndex = calendarDays.findIndex((d) => d.dateStr === closeDateStr);

    let left = 0;
    let width = 0;

    if (startIndex !== -1 && endIndex !== -1) {
      left = (startIndex / totalDays) * 100;
      width = ((endIndex - startIndex + 1) / totalDays) * 100;
    } else {
      const clampedStart = Math.max(minTimestamp, openTs);
      const clampedEnd = Math.min(maxTimestamp, closeTs);
      left = ((clampedStart - minTimestamp) / (maxTimestamp - minTimestamp + dayMs)) * 100;
      width = Math.max(
        (1 / totalDays) * 100,
        ((clampedEnd - clampedStart + dayMs) / (maxTimestamp - minTimestamp + dayMs)) * 100
      );
    }

    return {
      leftPercent: Math.max(0, Math.min(95, left)),
      widthPercent: Math.max(3.5, Math.min(100 - left, width)),
    };
  };

  const getStatusInfo = (status: IPO['status'], openDate: string, closeDate: string) => {
    // Current IST time (UTC+5:30)
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const istDate = new Date(utc + 5.5 * 3600000);
    const istDateStr = `${istDate.getFullYear()}-${String(istDate.getMonth() + 1).padStart(2, '0')}-${String(istDate.getDate()).padStart(2, '0')}`;
    const isPast5pmIST = istDate.getHours() >= 17;

    // Check if bidding ended today after 5:00 PM IST or past close date
    const isClosingToday = closeDate === istDateStr;
    const isClosedDueTo5pm = isClosingToday && isPast5pmIST;
    const isPastClose = closeDate && closeDate < istDateStr;

    if (isClosedDueTo5pm || isPastClose || status === 'CLOSED') {
      return {
        label: isClosedDueTo5pm ? 'CLOSED (5 PM IST)' : 'CLOSED',
        bgGradient: 'bg-gradient-to-r from-slate-400 to-slate-500',
        borderColor: 'border-slate-300',
        textColor: 'text-white',
        pulse: false,
        closedReason: isClosedDueTo5pm ? 'Bidding closed at 5:00 PM IST today' : 'Bidding closed',
      };
    }

    if (status === 'ONGOING' || (openDate && closeDate && istDateStr >= openDate && istDateStr <= closeDate)) {
      return {
        label: 'OPEN FOR BIDDING',
        bgGradient: 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500',
        borderColor: 'border-emerald-300',
        textColor: 'text-white',
        pulse: true,
        closedReason: null,
      };
    }

    if (status === 'UPCOMING' || (openDate && istDateStr < openDate)) {
      return {
        label: 'UPCOMING ISSUE',
        bgGradient: 'bg-gradient-to-r from-cyan-600 to-blue-600',
        borderColor: 'border-cyan-300',
        textColor: 'text-white',
        pulse: false,
        closedReason: null,
      };
    }

    return {
      label: 'LISTED',
      bgGradient: 'bg-gradient-to-r from-slate-400 to-slate-500',
      borderColor: 'border-slate-300',
      textColor: 'text-white',
      pulse: false,
      closedReason: 'Listed on exchange',
    };
  };


  const formatDateLabel = (dStr: string) => {
    try {
      const d = new Date(`${dStr}T00:00:00Z`);
      return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    } catch {
      return dStr;
    }
  };

  return (
    <div className="w-full bg-white border border-slate-200/90 rounded-3xl shadow-sm overflow-hidden flex flex-col">
      {/* Calendar Top Legend Bar */}
      <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 shadow-xs">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              IPO Bidding Calendar (Open to Close Dates)
              {/* <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Gantt Timeline
              </span> */}
            </h3>
            {/* <p className="text-xs text-slate-500 font-medium">
              At a glance live schedule of bidding window duration for all Indian Mainboard & SME IPOs
            </p> */}
          </div>
        </div>

        {/* Legend Pills */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Open (Bidding Now)</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-50 border border-cyan-200 text-cyan-800 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span>
            <span>Upcoming (Scheduled)</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span>Closed</span>
          </div>
        </div>
      </div>

      {/* Gantt Interactive Board */}
      <div className="overflow-x-auto">
        <div className="min-w-[1000px] flex flex-col">
          {/* Header Row: Days of the timeline */}
          <div className="flex border-b border-slate-200 bg-slate-100/80 sticky top-0 z-20 font-mono text-xs">
            {/* Left Frozen Label Header */}
            <div className="w-72 shrink-0 p-3 font-bold text-slate-700 border-r border-slate-200 flex items-center justify-between">
              <span>IPO Issue & Category</span>
              <span className="text-[10px] text-slate-400 font-normal">Price / GMP</span>
            </div>

            {/* Date Columns Header */}
            <div className="flex-1 flex relative">
              {calendarDays.map((day, idx) => (
                <div
                  key={day.dateStr}
                  className={`flex-1 py-2 text-center border-r border-slate-200/60 flex flex-col items-center justify-center min-w-[36px] ${day.isToday
                    ? 'bg-emerald-50/90 text-emerald-900 font-bold'
                    : day.isWeekend
                      ? 'bg-slate-200/40 text-slate-400'
                      : 'text-slate-600'
                    }`}
                >
                  <span className="text-[9px] uppercase tracking-wider font-semibold opacity-75">
                    {day.dayName}
                  </span>
                  <span className={`text-xs font-bold ${day.isToday ? 'text-emerald-700 scale-110' : ''}`}>
                    {day.dayNumber}
                  </span>
                  <span className="text-[8px] text-slate-400 uppercase">
                    {day.monthName}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* IPO Rows */}
          <div className="divide-y divide-slate-100 relative">
            {ipos.map((ipo) => {
              const { leftPercent, widthPercent } = getGanttPosition(
                ipo.dates.openDate,
                ipo.dates.closeDate
              );
              const statusStyle = getStatusInfo(ipo.status, ipo.dates.openDate, ipo.dates.closeDate);
              const isHovered = hoveredIpoId === ipo.id;

              return (
                <div
                  key={ipo.id}
                  onMouseEnter={() => setHoveredIpoId(ipo.id)}
                  onMouseLeave={() => setHoveredIpoId(null)}
                  className={`flex items-center transition-colors group ${isHovered ? 'bg-slate-50' : 'hover:bg-slate-50/60'
                    }`}
                >
                  {/* Left Column: IPO Summary */}
                  <div className="w-72 shrink-0 p-3 border-r border-slate-200 flex flex-col justify-center gap-1 font-mono text-xs">
                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        onClick={() => onSelectIpo(ipo)}
                        className="font-bold text-slate-900 hover:text-cyan-700 transition line-clamp-1 text-left cursor-pointer"
                        title={ipo.name}
                      >
                        {ipo.name}
                      </button>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.2 rounded shrink-0 border ${ipo.category === 'MAINBOARD'
                          ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                          : 'bg-orange-50 text-orange-800 border-orange-200'
                          }`}
                      >
                        {ipo.category}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-600 font-semibold">
                        ₹{ipo.priceBand.max}
                      </span>
                      <FlameBadge
                        fireRating={ipo.gmp.fireRating}
                        gmpValue={ipo.gmp.value}
                        gmpPercentage={ipo.gmp.percentage}
                        size="sm"
                      />
                    </div>
                  </div>

                  {/* Right Column: Interactive Gantt Track */}
                  <div className="flex-1 relative h-16 flex items-center px-1">
                    {/* Background Day Vertical Grid Lines */}
                    <div className="absolute inset-0 flex pointer-events-none">
                      {calendarDays.map((day) => (
                        <div
                          key={day.dateStr}
                          className={`flex-1 border-r border-slate-100 ${day.isToday
                            ? 'bg-emerald-50/30'
                            : day.isWeekend
                              ? 'bg-slate-100/30'
                              : ''
                            }`}
                        />
                      ))}
                    </div>

                    {/* Today Vertical Line Indicator */}
                    {calendarDays.some((d) => d.isToday) && (
                      <div
                        style={{
                          left: `${(calendarDays.findIndex((d) => d.isToday) / totalDays) * 100 +
                            (0.5 / totalDays) * 100
                            }%`,
                        }}
                        className="absolute top-0 bottom-0 w-[2px] bg-emerald-500 z-10 pointer-events-none flex flex-col items-center"
                      >
                        <span className="text-[8px] font-mono font-black text-emerald-800 bg-emerald-100 px-1 rounded-b shadow-xs -mt-0.5">
                          TODAY
                        </span>
                      </div>
                    )}

                    {/* Horizontal Gantt Bidding Bar */}
                    <div
                      style={{
                        left: `${leftPercent}%`,
                        width: `${widthPercent}%`,
                      }}
                      onClick={() => onSelectIpo(ipo)}
                      className={`relative z-10 h-10 rounded-xl px-3 flex items-center justify-between text-xs font-mono font-bold shadow-md cursor-pointer transition-all duration-200 transform hover:scale-y-105 hover:z-30 ${statusStyle.bgGradient} ${statusStyle.textColor} border ${statusStyle.borderColor}`}
                    >
                      <div className="flex items-center gap-1.5 overflow-hidden">
                        {statusStyle.pulse && (
                          <span className="w-2 h-2 rounded-full bg-white animate-ping shrink-0" />
                        )}
                        {/* <span className="truncate">{ipo.symbol}</span> */}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] font-semibold shrink-0 ml-1">
                        <span className="hidden sm:inline opacity-95">
                          {formatDateLabel(ipo.dates.openDate)} → {formatDateLabel(ipo.dates.closeDate)}
                        </span>
                        {/* <span className="bg-black/25 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold">
                          +{ipo.gmp.percentage.toFixed(0)}%
                        </span> */}
                      </div>

                      {/* Tooltip on Hover */}
                      {isHovered && (
                        <div className="absolute -top-24 left-1/2 -translate-x-1/2 bg-slate-900 text-white rounded-2xl p-3 shadow-2xl z-50 whitespace-nowrap text-left border border-slate-700 pointer-events-auto">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-sm text-cyan-300">{ipo.name}</span>
                            {/* <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                              {ipo.category}
                            </span> */}
                          </div>
                          <div className="text-[11px] text-slate-300 space-y-0.5 font-mono">
                            <p>
                              💰 <strong>Price Band:</strong> ₹{ipo.priceBand.min} - ₹{ipo.priceBand.max} | <strong>Lot:</strong> {ipo.lotSize}
                            </p>
                            {statusStyle.closedReason && (
                              <p className="text-amber-400 font-bold">
                                ⏰ {statusStyle.closedReason}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Calendar Bottom Summary Bar */}
      <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-600 gap-2">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-600 shrink-0" />
          <span>Click any timeline bar to inspect comprehensive issue details & SEBI Allotment simulator.</span>
        </div>
        <div className="text-slate-500 font-medium">
          Showing <strong>{ipos.length}</strong> issues across timeline window
        </div>
      </div>
    </div>
  );
};
