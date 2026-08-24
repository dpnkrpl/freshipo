import React from 'react';
import { SubscriptionBreakdown } from '@/types/ipo';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { TrendingUp, Users, ShieldAlert, PieChart } from 'lucide-react';

interface SubscriptionChartProps {
  subscription: SubscriptionBreakdown;
  compact?: boolean;
}

export const SubscriptionChart: React.FC<SubscriptionChartProps> = ({
  subscription,
  compact = false,
}) => {
  const chartData = [
    { category: 'QIB (Inst.)', times: subscription.qib, color: '#0284c7' },
    { category: 'sNII (<10L)', times: subscription.nii.snii, color: '#7c3aed' },
    { category: 'bNII (>10L)', times: subscription.nii.bnii, color: '#9333ea' },
    { category: 'Retail (RII)', times: subscription.retail, color: '#059669' },
    ...(subscription.employee
      ? [{ category: 'Employee', times: subscription.employee, color: '#d97706' }]
      : []),
    { category: 'Total', times: subscription.total, color: '#db2777' },
  ];

  if (compact) {
    return (
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-500">Total Bids:</span>
          <span className="text-pink-700 font-bold text-sm">
            {subscription.total.toFixed(2)}x
          </span>
        </div>

        {/* Category Stack Progress Bar */}
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-[11px] text-slate-600 font-medium">
            <span>QIB: <strong className="text-cyan-700 font-bold">{subscription.qib.toFixed(1)}x</strong></span>
            <span>NII: <strong className="text-purple-700 font-bold">{subscription.nii.total.toFixed(1)}x</strong></span>
            <span>Retail: <strong className="text-emerald-700 font-bold">{subscription.retail.toFixed(1)}x</strong></span>
          </div>

          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex border border-slate-200">
            <div
              style={{ width: `${Math.min(100, (subscription.qib / (subscription.total || 1)) * 100)}%` }}
              className="bg-cyan-600 h-full"
              title={`QIB: ${subscription.qib}x`}
            />
            <div
              style={{ width: `${Math.min(100, (subscription.nii.total / (subscription.total || 1)) * 100)}%` }}
              className="bg-purple-600 h-full"
              title={`NII: ${subscription.nii.total}x`}
            />
            <div
              style={{ width: `${Math.min(100, (subscription.retail / (subscription.total || 1)) * 100)}%` }}
              className="bg-emerald-600 h-full"
              title={`Retail: ${subscription.retail}x`}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <PieChart className="w-4 h-4 text-emerald-600" />
          <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono">
            Category Subscription Analytics
          </h4>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 bg-pink-50 border border-pink-200 rounded-full">
          <TrendingUp className="w-3.5 h-3.5 text-pink-700" />
          <span className="text-xs font-mono font-bold text-pink-800">
            Overall: {subscription.total.toFixed(2)}x
          </span>
        </div>
      </div>

      {/* Progress Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 font-mono">
        <div className="bg-white border border-cyan-200 rounded-xl p-3 shadow-xs">
          <span className="text-[10px] text-cyan-800 uppercase font-bold tracking-wider block mb-1">
            QIB (Institutional)
          </span>
          <span className="text-xl font-bold text-cyan-700">
            {subscription.qib.toFixed(2)}x
          </span>
        </div>

        <div className="bg-white border border-purple-200 rounded-xl p-3 shadow-xs">
          <span className="text-[10px] text-purple-800 uppercase font-bold tracking-wider block mb-1">
            NII (HNI Total)
          </span>
          <span className="text-xl font-bold text-purple-700">
            {subscription.nii.total.toFixed(2)}x
          </span>
          <div className="text-[10px] text-slate-500 mt-1 flex justify-between font-semibold">
            <span>sNII: {subscription.nii.snii}x</span>
            <span>bNII: {subscription.nii.bnii}x</span>
          </div>
        </div>

        <div className="bg-white border border-emerald-200 rounded-xl p-3 shadow-xs">
          <span className="text-[10px] text-emerald-800 uppercase font-bold tracking-wider block mb-1">
            Retail (RII)
          </span>
          <span className="text-xl font-bold text-emerald-700">
            {subscription.retail.toFixed(2)}x
          </span>
        </div>

        <div className="bg-white border border-pink-200 rounded-xl p-3 shadow-xs">
          <span className="text-[10px] text-pink-800 uppercase font-bold tracking-wider block mb-1">
            Total Multiple
          </span>
          <span className="text-xl font-bold text-pink-700">
            {subscription.total.toFixed(2)}x
          </span>
        </div>
      </div>

      {/* Recharts Bar Visualization */}
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="category" stroke="#64748b" fontSize={11} tickLine={false} />
            <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-white border border-slate-200 p-2.5 rounded-xl shadow-lg text-xs font-mono">
                      <p className="font-bold text-slate-900">{data.category}</p>
                      <p className="text-emerald-700 font-bold mt-1">Subscription: {data.times}x</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="times" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-200 pt-2.5 font-medium">
        <div className="flex items-center gap-1">
          <Users className="w-3.5 h-3.5 text-slate-400" />
          <span>Category Quotas: QIB 50% | NII 15% | Retail 35%</span>
        </div>
        <div className="flex items-center gap-1">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
          <span>SEBI Lottery applies to oversold retail</span>
        </div>
      </div>
    </div>
  );
};
