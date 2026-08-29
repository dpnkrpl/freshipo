'use client';

import { ExternalLink, RefreshCw } from 'lucide-react';
import { ZerodhaUpcomingIPO } from '@/types/zerodha-ipo';

interface UpcomingIPOsTableProps {
  ipos: ZerodhaUpcomingIPO[];
  loading: boolean;
  error?: string | null;
  onRefresh: () => void;
}

export function UpcomingIPOsTable({ ipos, loading, error, onRefresh }: UpcomingIPOsTableProps) {
  return (
    <section className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
      <div className="p-4 sm:p-6 flex flex-wrap items-start justify-between gap-3 sm:gap-4 border-b border-slate-100">
        <div>
          {/* <p className="text-[11px] uppercase tracking-[0.18em] font-bold text-cyan-700">Zerodha market data</p> */}
          <h2 className="mt-1 text-xl font-black text-slate-900">Future IPOs</h2>
          {/* <p className="mt-1 text-xs text-slate-500">Live schedule, listing date, price range, and company logos.</p> */}
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-60 text-xs font-bold text-slate-700 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm font-medium text-slate-500">Loading upcoming IPOs…</div>
      ) : error ? (
        <div className="py-10 px-6 text-center text-sm text-slate-500">Upcoming IPO data is temporarily unavailable.</div>
      ) : (
        <>
          <div className="sm:hidden divide-y divide-slate-100">
          {ipos.map((ipo) => (
            <article key={ipo.id} className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center text-xs font-black text-slate-600">
                  {ipo.logoUrl ? (
                    <img src={ipo.logoUrl} alt={`${ipo.name} logo`} className="w-full h-full object-contain p-1" loading="lazy" />
                  ) : ipo.symbol.slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm text-slate-900 truncate">{ipo.name}</p>
                  <div className="mt-1 flex items-center gap-2 text-[10px] font-mono">
                    <span className="font-bold text-cyan-700">{ipo.symbol}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">{ipo.category}</span>
                  </div>
                </div>
                <a href={ipo.detailsUrl} target="_blank" rel="noreferrer" aria-label={`View ${ipo.name} on Zerodha`} className="shrink-0 p-2 rounded-lg text-cyan-700 bg-cyan-50 border border-cyan-100">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 text-[10px] font-mono">
                <div><p className="text-slate-400">IPO date</p><p className="mt-1 font-bold text-slate-700 leading-tight">{ipo.ipoDate}</p></div>
                <div><p className="text-slate-400">Listing</p><p className="mt-1 font-bold text-slate-700 leading-tight">{ipo.listingDate}</p></div>
                <div className="text-right"><p className="text-slate-400">Price</p><p className="mt-1 font-bold text-slate-900 leading-tight">{ipo.priceRange}</p></div>
              </div>
            </article>
          ))}
          </div>
          <div className="hidden sm:block overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500 font-mono">
              <tr>
                <th className="px-5 py-3 font-bold">Company</th>
                <th className="px-5 py-3 font-bold">IPO date</th>
                <th className="px-5 py-3 font-bold">Listing date</th>
                <th className="px-5 py-3 font-bold text-right">Price range</th>
                <th className="px-5 py-3 font-bold text-right">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {ipos.map((ipo) => (
                <tr key={ipo.id} className="hover:bg-slate-50/70 transition">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 shrink-0 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center text-xs font-black text-slate-600">
                        {ipo.logoUrl ? (
                          <img src={ipo.logoUrl} alt={`${ipo.name} logo`} className="w-full h-full object-contain p-1" loading="lazy" />
                        ) : (
                          ipo.symbol.slice(0, 2)
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{ipo.name}</p>
                        <div className="mt-0.5 flex items-center gap-2 text-[10px] font-mono">
                          <span className="font-bold text-cyan-700">{ipo.symbol}</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">{ipo.category}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-slate-700">{ipo.ipoDate}</td>
                  <td className="px-5 py-4 text-xs font-medium text-slate-700">{ipo.listingDate}</td>
                  <td className="px-5 py-4 text-right text-xs font-bold text-slate-900">{ipo.priceRange}</td>
                  <td className="px-5 py-4 text-right">
                    <a href={ipo.detailsUrl} target="_blank" rel="noreferrer" aria-label={`View ${ipo.name} on Zerodha`} className="inline-flex items-center gap-1 text-xs font-bold text-cyan-700 hover:text-cyan-900">
                      Details <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          {ipos.length === 0 && <div className="py-10 text-center text-sm text-slate-500">No upcoming IPOs are currently listed.</div>}
        </>
      )}
    </section>
  );
}
