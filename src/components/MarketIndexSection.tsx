import { ArrowUpRight, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MARKET_INDEX_SERIES } from '../data/mockData';
import type { AreaGuide, CityName } from '../types';

interface MarketIndexSectionProps {
  areaGuides: AreaGuide[];
  onSelectCity: (city: CityName) => void;
}

export function MarketIndexSection({ areaGuides, onSelectCity }: MarketIndexSectionProps) {
  return (
    <section id="market" className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-warm)]">
            Market Pulse Index
          </p>
          <h2 className="mt-1 font-editorial text-[36px] leading-tight text-[var(--text-primary)] sm:text-[42px]">
            Transparent price momentum
          </h2>
          <p className="mt-1.5 max-w-xl text-[14px] text-[var(--text-secondary)]">
            Indexed to 100 in January. Built from verified closing signals rather than speculative broker asking prices.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-[#1f6d52]/10 px-3.5 py-1.5 text-[12px] font-bold text-[#185c45] dark:text-[#6fd4ae]">
          <TrendingUp className="h-4 w-4" />
          Rawalpindi DHA Corridor leads YoY (+14.3%)
        </div>
      </div>

      {/* Multi-City Recharts Chart */}
      <div className="mt-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-7">
        <div className="h-72 w-full sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MARKET_INDEX_SERIES} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="gRwp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c8643c" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#c8643c" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gLhr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1f6d52" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#1f6d52" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,117,113,0.18)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6c7571' }} axisLine={false} tickLine={false} />
              <YAxis domain={[98, 118]} tick={{ fontSize: 11, fill: '#6c7571' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #e2ddd3',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
              <Area type="monotone" dataKey="Rawalpindi" stroke="#c8643c" strokeWidth={2.4} fill="url(#gRwp)" />
              <Area type="monotone" dataKey="Lahore" stroke="#1f6d52" strokeWidth={2.4} fill="url(#gLhr)" />
              <Area type="monotone" dataKey="Islamabad" stroke="#b88a44" strokeWidth={2.2} fillOpacity={0} />
              <Area type="monotone" dataKey="Karachi" stroke="#47667b" strokeWidth={2.2} fillOpacity={0} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Neighborhood Area Guides */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {areaGuides.map((guide) => (
          <button
            key={guide.id}
            type="button"
            onClick={() => onSelectCity(guide.city)}
            className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-left transition-all hover:border-[var(--accent-brass)] hover:shadow-md"
          >
            <div className="relative h-36 w-full overflow-hidden">
              <img
                src={guide.image}
                alt={guide.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#091310]/80 via-transparent to-transparent" />
              <span className="absolute left-3 top-3 rounded-full bg-[#091310]/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#e0ba78] backdrop-blur-sm">
                +{guide.yoyGrowthPct}% YoY
              </span>
              <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between text-white">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#cfd7d3]">
                    {guide.city}
                  </p>
                  <p className="font-editorial text-[22px] leading-none">{guide.name}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>

            <div className="flex flex-1 flex-col p-4">
              <p className="text-[12px] leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                {guide.summary}
              </p>
              <div className="mt-auto grid grid-cols-2 gap-2 border-t border-[var(--border-hairline)] pt-3 text-[11px]">
                <div>
                  <span className="block text-[var(--text-muted)]">Avg / Marla</span>
                  <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                    PKR {guide.avgPricePerMarlaLakhs}L
                  </span>
                </div>
                <div>
                  <span className="block text-[var(--text-muted)]">Livability</span>
                  <span className="font-mono font-bold text-[#1f6d52] tabular-nums">
                    {guide.livabilityScore}/100
                  </span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
