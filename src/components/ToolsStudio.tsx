import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Calculator,
  Hammer,
  Landmark,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { CurrencyCode, MarlaStandard } from '../types';
import { convertAreaValue, formatCurrency } from '../utils/format';

interface ToolsStudioProps {
  currency: CurrencyCode;
}

type ToolTab = 'converter' | 'mortgage' | 'construction';

const UNIT_META: { key: 'marla' | 'kanal' | 'sqft' | 'sqyd' | 'sqm' | 'acre'; label: string }[] = [
  { key: 'marla', label: 'Marla' },
  { key: 'kanal', label: 'Kanal' },
  { key: 'sqft', label: 'Square Feet' },
  { key: 'sqyd', label: 'Sq. Yards (Gazz)' },
  { key: 'sqm', label: 'Square Meters' },
  { key: 'acre', label: 'Acre' },
];

export function ToolsStudio({ currency }: ToolsStudioProps) {
  const [tab, setTab] = useState<ToolTab>('mortgage');

  // Area converter state
  const [areaValue, setAreaValue] = useState<number>(10);
  const [fromUnit, setFromUnit] = useState<'marla' | 'kanal' | 'sqft' | 'sqyd' | 'sqm' | 'acre'>('marla');
  const [marlaStd, setMarlaStd] = useState<MarlaStandard>('225');

  // Mortgage / Islamic financing state
  const [homePriceCr, setHomePriceCr] = useState<number>(4.5); // in Crore
  const [downPct, setDownPct] = useState<number>(25);
  const [tenureYears, setTenureYears] = useState<number>(15);
  const [ratePct, setRatePct] = useState<number>(14.5);
  const [financeMode, setFinanceMode] = useState<'islamic' | 'conventional'>('islamic');

  // Construction cost state
  const [plotMarla, setPlotMarla] = useState<number>(10);
  const [buildCity, setBuildCity] = useState<'Lahore' | 'Islamabad' | 'Karachi'>('Lahore');
  const [finishQuality, setFinishQuality] = useState<'grey' | 'standard' | 'luxury'>('standard');
  const [floors, setFloors] = useState<number>(2);

  const converted = useMemo(
    () => convertAreaValue(Number.isFinite(areaValue) ? areaValue : 0, fromUnit, marlaStd),
    [areaValue, fromUnit, marlaStd]
  );

  const mortgage = useMemo(() => {
    const totalPkr = homePriceCr * 1e7;
    const downPkr = totalPkr * (downPct / 100);
    const principal = totalPkr - downPkr;
    const effectiveRate = financeMode === 'islamic' ? Math.max(ratePct - 0.75, 4) : ratePct;
    const monthlyRate = effectiveRate / 100 / 12;
    const n = tenureYears * 12;
    const monthlyPayment =
      monthlyRate > 0
        ? (principal * (monthlyRate * Math.pow(1 + monthlyRate, n))) /
          (Math.pow(1 + monthlyRate, n) - 1)
        : principal / n;
    const totalPayable = monthlyPayment * n;
    const totalProfit = totalPayable - principal;
    return {
      totalPkr,
      downPkr,
      principal,
      monthlyPayment,
      totalProfit,
      totalPayable,
      effectiveRate,
      chart: [
        { name: 'Down Payment', value: Math.round(downPkr), color: '#b88a44' },
        { name: 'Financed Principal', value: Math.round(principal), color: '#0f1f1a' },
        {
          name: financeMode === 'islamic' ? 'Est. Rental / Profit' : 'Total Markup',
          value: Math.round(totalProfit),
          color: '#c8643c',
        },
      ],
    };
  }, [homePriceCr, downPct, tenureYears, ratePct, financeMode]);

  const construction = useMemo(() => {
    const marlaSqFt = buildCity === 'Islamabad' ? 272.25 : 225;
    const coverageRatio = 0.72; // realistic covered area footprint per floor
    const coveredSqFt = Math.round(plotMarla * marlaSqFt * coverageRatio * floors);
    const baseRate =
      finishQuality === 'grey' ? 3250 : finishQuality === 'standard' ? 5850 : 8600;
    const cityMult = buildCity === 'Islamabad' ? 1.07 : buildCity === 'Karachi' ? 1.04 : 1.0;
    const ratePerSqFt = Math.round(baseRate * cityMult);
    const totalCost = coveredSqFt * ratePerSqFt;
    const greyShare = Math.round(totalCost * 0.56);
    const finishingShare = totalCost - greyShare;
    return {
      coveredSqFt,
      ratePerSqFt,
      totalCost,
      greyShare,
      finishingShare,
      timelineMonths: floors === 1 ? '8–10 mo' : floors === 2 ? '12–15 mo' : '18–22 mo',
    };
  }, [plotMarla, buildCity, finishQuality, floors]);

  return (
    <section id="toolkit" className="border-y border-[var(--border-hairline)] bg-[var(--bg-subtle)]/55 py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Heading + Tab Switcher */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-warm)]">
              Integrated Planning Studio
            </p>
            <h2 className="mt-1 font-editorial text-[36px] leading-tight text-[var(--text-primary)] sm:text-[42px]">
              Financial & measurement precision
            </h2>
            <p className="mt-1.5 max-w-xl text-[14px] text-[var(--text-secondary)]">
              Every calculator Zameen scatters across separate pages — rebuilt into one calm, instant studio tailored to Pakistani land standards.
            </p>
          </div>

          <div className="inline-flex w-fit flex-wrap gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
            {[
              { id: 'mortgage', label: 'Home Financing', icon: Landmark },
              { id: 'converter', label: 'Area Converter', icon: ArrowLeftRight },
              { id: 'construction', label: 'Build Cost', icon: Hammer },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as ToolTab)}
                  className={`relative flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-[12px] font-bold transition-colors ${
                    active
                      ? 'text-[#f7f6f2] dark:text-[#0b1210]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="toolkit-tab-bg"
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#0f1f1a] dark:bg-[#d8a962]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace Card */}
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="mt-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-8"
        >
          {tab === 'mortgage' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Inputs */}
              <div className="space-y-5 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-lg bg-[var(--bg-subtle)] p-1">
                    {(['islamic', 'conventional'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setFinanceMode(m)}
                        className={`cursor-pointer rounded-md px-3.5 py-1.5 text-[12px] font-semibold capitalize transition-colors ${
                          financeMode === m
                            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {m === 'islamic' ? 'Diminishing Musharakah (Islamic)' : 'Conventional Mortgage'}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#1f6d52]">
                    Est. {mortgage.effectiveRate.toFixed(2)}% p.a.
                  </span>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-[13px] font-semibold">
                    <span>Property Price</span>
                    <span className="font-mono text-[var(--accent-warm)] tabular-nums">
                      {formatCurrency(homePriceCr * 1e7, currency)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={25}
                    step={0.5}
                    value={homePriceCr}
                    onChange={(e) => setHomePriceCr(Number(e.target.value))}
                    className="bunyaad-slider"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <div className="mb-2 flex justify-between text-[13px] font-semibold">
                      <span>Down Payment</span>
                      <span className="font-mono tabular-nums">{downPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={65}
                      step={5}
                      value={downPct}
                      onChange={(e) => setDownPct(Number(e.target.value))}
                      className="bunyaad-slider"
                    />
                  </div>
                  <div>
                    <div className="mb-2 flex justify-between text-[13px] font-semibold">
                      <span>Tenure</span>
                      <span className="font-mono tabular-nums">{tenureYears} Years</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={25}
                      step={1}
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="bunyaad-slider"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-[13px] font-semibold">
                    <span>Reference Rate (KIBOR + Spread)</span>
                    <span className="font-mono tabular-nums">{ratePct.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={24}
                    step={0.5}
                    value={ratePct}
                    onChange={(e) => setRatePct(Number(e.target.value))}
                    className="bunyaad-slider"
                  />
                </div>
              </div>

              {/* Result + Chart */}
              <div className="flex flex-col justify-between rounded-2xl bg-[var(--bg-subtle)] p-6 lg:col-span-5">
                <div className="text-center">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    Estimated Monthly Installment
                  </p>
                  <p className="mt-1 font-editorial text-[42px] leading-none text-[var(--text-primary)] tabular-nums">
                    {formatCurrency(mortgage.monthlyPayment, currency)}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                    Down payment upfront: {formatCurrency(mortgage.downPkr, currency)}
                  </p>
                </div>

                <div className="mx-auto my-3 h-40 w-full max-w-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={mortgage.chart}
                        dataKey="value"
                        innerRadius={46}
                        outerRadius={68}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {mortgage.chart.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: unknown) => formatCurrency(Number(val), currency)}
                        contentStyle={{ borderRadius: 8, fontSize: 12 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-1.5 border-t border-[var(--border-hairline)] pt-3 text-[12px]">
                  {mortgage.chart.map((c) => (
                    <div key={c.name} className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                        {c.name}
                      </span>
                      <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                        {formatCurrency(c.value, currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'converter' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      Enter Measurement
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={areaValue}
                      onChange={(e) => setAreaValue(Number(e.target.value))}
                      className="h-12 w-40 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 font-mono text-[18px] font-bold outline-none focus:border-[var(--accent-brass)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      Source Unit
                    </label>
                    <select
                      value={fromUnit}
                      onChange={(e) => setFromUnit(e.target.value as typeof fromUnit)}
                      className="h-12 cursor-pointer rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 text-[13px] font-semibold outline-none focus:border-[var(--accent-brass)]"
                    >
                      {UNIT_META.map((u) => (
                        <option key={u.key} value={u.key}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Crucial Pakistan Standard Toggle */}
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
                  <button
                    type="button"
                    onClick={() => setMarlaStd('225')}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors ${
                      marlaStd === '225'
                        ? 'bg-[#0f1f1a] text-white dark:bg-[#d8a962] dark:text-[#0b1210]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    225 Sq.Ft (Lahore / DHA)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMarlaStd('272.25')}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors ${
                      marlaStd === '272.25'
                        ? 'bg-[#0f1f1a] text-white dark:bg-[#d8a962] dark:text-[#0b1210]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    272.25 Sq.Ft (Standard / ISB)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
                {UNIT_META.map((u) => {
                  const val = converted[u.key];
                  const active = fromUnit === u.key;
                  return (
                    <button
                      key={u.key}
                      type="button"
                      onClick={() => {
                        setFromUnit(u.key);
                        setAreaValue(Number(val.toFixed(2)));
                      }}
                      className={`cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? 'border-[var(--accent-warm)] bg-[var(--accent-warm)]/8'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)]/60 hover:border-[var(--accent-brass)]'
                      }`}
                    >
                      <p className="text-[11px] font-semibold text-[var(--text-muted)]">{u.label}</p>
                      <p className="mt-1.5 font-mono text-[20px] font-bold text-[var(--text-primary)] tabular-nums">
                        {val < 1 ? val.toFixed(3) : val >= 1000 ? Math.round(val).toLocaleString() : val.toFixed(2)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'construction' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[var(--text-primary)]">
                      City Material Index
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['Lahore', 'Islamabad', 'Karachi'] as const).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setBuildCity(c)}
                          className={`cursor-pointer rounded-lg py-2 text-[12px] font-semibold transition-colors ${
                            buildCity === c
                              ? 'bg-[#0f1f1a] text-white dark:bg-[#d8a962] dark:text-[#0b1210]'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[var(--text-primary)]">
                      Storeys / Levels
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[1, 2, 3].map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setFloors(f)}
                          className={`cursor-pointer rounded-lg py-2 text-[12px] font-semibold transition-colors ${
                            floors === f
                              ? 'bg-[#0f1f1a] text-white dark:bg-[#d8a962] dark:text-[#0b1210]'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {f === 1 ? 'Single' : f === 2 ? 'Double' : 'Triple'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-[13px] font-semibold">
                    <span>Plot Size</span>
                    <span className="font-mono text-[var(--accent-warm)] tabular-nums">
                      {plotMarla} Marla ({plotMarla >= 20 ? `${(plotMarla / 20).toFixed(1)} Kanal` : 'Residential'})
                    </span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={40}
                    step={1}
                    value={plotMarla}
                    onChange={(e) => setPlotMarla(Number(e.target.value))}
                    className="bunyaad-slider"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[12px] font-semibold text-[var(--text-primary)]">
                    Specification Tier
                  </label>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {[
                      { id: 'grey', title: 'Grey Structure', sub: 'Brick, steel, MEP core' },
                      { id: 'standard', title: 'A-Grade Turnkey', sub: 'Porcelain, ash wood, LED' },
                      { id: 'luxury', title: 'Architectural A+', sub: 'Travertine, solar, KNX' },
                    ].map((tier) => (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setFinishQuality(tier.id as typeof finishQuality)}
                        className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                          finishQuality === tier.id
                            ? 'border-[var(--accent-warm)] bg-[var(--accent-warm)]/8'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-brass)]'
                        }`}
                      >
                        <p className="text-[13px] font-bold text-[var(--text-primary)]">{tier.title}</p>
                        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{tier.sub}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-[#0f1f1a] p-6 text-[#f7f6f2] lg:col-span-5">
                <div>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#d8a962]">
                    <Calculator className="h-3.5 w-3.5" />
                    Turnkey Estimate ({buildCity})
                  </div>
                  <p className="mt-2 font-editorial text-[44px] leading-none tabular-nums">
                    {formatCurrency(construction.totalCost, currency)}
                  </p>
                  <p className="mt-2 text-[12px] text-[#aeb9b4]">
                    {construction.coveredSqFt.toLocaleString()} sq.ft covered area @ PKR {construction.ratePerSqFt.toLocaleString()}/sq.ft
                  </p>
                </div>

                <div className="mt-6 space-y-3 border-t border-white/12 pt-4 text-[12px]">
                  <div className="flex justify-between">
                    <span className="text-[#b8c4be]">Grey Structure Allocation (56%)</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatCurrency(construction.greyShare, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#b8c4be]">Finishing & Fixtures (44%)</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatCurrency(construction.finishingShare, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#b8c4be]">Typical Completion Window</span>
                    <span className="font-mono font-semibold text-[#d8a962]">
                      {construction.timelineMonths}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
