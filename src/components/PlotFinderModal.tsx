import { AnimatePresence, motion } from 'framer-motion';
import { Compass, MapPin, Search, ShieldCheck, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { generatePlotGrid, PLOT_SOCIETIES } from '../data/mockData';
import type { CurrencyCode, PlotItem } from '../types';
import { formatCurrency } from '../utils/format';

interface PlotFinderModalProps {
  open: boolean;
  currency: CurrencyCode;
  onClose: () => void;
  onReservePlot: (plot: PlotItem) => void;
}

export function PlotFinderModal({
  open,
  currency,
  onClose,
  onReservePlot,
}: PlotFinderModalProps) {
  const [society, setSociety] = useState(PLOT_SOCIETIES[0]);
  const [statusFilter, setStatusFilter] = useState<'All' | PlotItem['status']>('All');
  const [facingFilter, setFacingFilter] = useState<'All' | PlotItem['facing']>('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<PlotItem | null>(null);

  const plots = useMemo(() => generatePlotGrid(society), [society]);
  const filteredPlots = useMemo(
    () =>
      plots.filter((p) => {
        if (statusFilter !== 'All' && p.status !== statusFilter) return false;
        if (facingFilter !== 'All' && p.facing !== facingFilter) return false;
        if (query && !p.plotNumber.includes(query.trim())) return false;
        return true;
      }),
    [plots, statusFilter, facingFilter, query]
  );

  if (!open) return null;

  const activePlot = selected && plots.find((p) => p.id === selected.id) ? selected : plots.find((p) => p.status === 'Available') ?? plots[0];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#07100d]/74 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          className="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-warm)]">
                GIS Parcel Explorer
              </p>
              <h2 className="font-editorial text-[26px] leading-none text-[var(--text-primary)]">
                Interactive Plot Finder
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 px-5 py-3">
            <select
              value={society}
              onChange={(e) => {
                setSociety(e.target.value);
                setSelected(null);
              }}
              className="h-9 cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[12px] font-semibold outline-none"
            >
              {PLOT_SOCIETIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Plot #"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-9 w-28 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-8 pr-2 font-mono text-[12px] outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="h-9 cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-semibold outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Reserved">Reserved</option>
              <option value="Sold">Sold</option>
            </select>

            <select
              value={facingFilter}
              onChange={(e) => setFacingFilter(e.target.value as typeof facingFilter)}
              className="h-9 cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-semibold outline-none"
            >
              <option value="All">All Facings</option>
              <option value="Main Boulevard">Main Boulevard</option>
              <option value="Corner">Corner</option>
              <option value="Park Facing">Park Facing</option>
              <option value="Standard">Standard</option>
            </select>
          </div>

          {/* Body */}
          <div className="grid grid-cols-1 gap-6 overflow-y-auto p-5 lg:grid-cols-12">
            {/* Blueprint Plot Grid */}
            <div className="lg:col-span-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[var(--text-secondary)]">
                <span className="flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-[var(--accent-warm)]" />
                  120-ft Main Boulevard (Top Edge) · Green Park Belt (Row 3)
                </span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#1f6d52]" /> Available
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#b88a44]" /> Reserved
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#9ea6a2]" /> Sold
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-[#233830] bg-[#0e1d18] p-4">
                <div className="mb-2 rounded-md border border-dashed border-[#d8a962]/40 py-1 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-[#d8a962]">
                  120 ft Main Boulevard
                </div>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {filteredPlots.map((plot) => {
                    const isActive = activePlot?.id === plot.id;
                    const colorClass =
                      plot.status === 'Available'
                        ? 'bg-[#1f6d52]/85 hover:bg-[#2a8b6a] text-white border-[#52c997]/40'
                        : plot.status === 'Reserved'
                          ? 'bg-[#b88a44]/85 hover:bg-[#cfa055] text-[#091310] border-[#f0ce8c]/40'
                          : 'bg-[#2a3833] text-[#7a8b84] border-white/5';

                    return (
                      <button
                        key={plot.id}
                        type="button"
                        onClick={() => setSelected(plot)}
                        className={`flex h-16 cursor-pointer flex-col items-center justify-center rounded-lg border text-center transition-all ${colorClass} ${
                          isActive ? 'ring-2 ring-white scale-105 z-10' : ''
                        }`}
                      >
                        <span className="font-mono text-[11px] font-bold">#{plot.plotNumber}</span>
                        <span className="text-[9px] opacity-85">{plot.marla}M</span>
                        {plot.facing === 'Corner' && (
                          <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wider">C</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {filteredPlots.length === 0 && (
                  <p className="py-10 text-center text-[13px] text-[#9eb0a9]">
                    No parcels match the active filter combination.
                  </p>
                )}
              </div>
            </div>

            {/* Selected Plot Dossier */}
            <div className="lg:col-span-4">
              {activePlot && (
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      {activePlot.block}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        activePlot.status === 'Available'
                          ? 'bg-[#1f6d52]/12 text-[#185c45] dark:text-[#6fd4ae]'
                          : activePlot.status === 'Reserved'
                            ? 'bg-[#b88a44]/15 text-[#8d6423] dark:text-[#e6c48a]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {activePlot.status}
                    </span>
                  </div>

                  <h3 className="mt-2 font-editorial text-[34px] leading-none text-[var(--text-primary)]">
                    Plot #{activePlot.plotNumber}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-[12px] text-[var(--text-muted)]">
                    <MapPin className="h-3.5 w-3.5 text-[var(--accent-warm)]" />
                    {activePlot.society}
                  </p>

                  <div className="mt-5 rounded-xl bg-[var(--bg-subtle)] p-4">
                    <span className="block font-mono text-[10px] uppercase text-[var(--text-muted)]">
                      Verified Market Valuation
                    </span>
                    <span className="mt-0.5 block text-[24px] font-extrabold text-[var(--text-primary)] tabular-nums">
                      {formatCurrency(activePlot.pricePkr, currency)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-[var(--border-hairline)] pt-4 text-[12px]">
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Dimensions / Area</span>
                      <span className="font-mono font-semibold text-[var(--text-primary)]">
                        {activePlot.marla === 20 ? '50 × 90 ft (1 Kanal)' : '35 × 65 ft (10 Marla)'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Category / Facing</span>
                      <span className="font-semibold text-[var(--text-primary)]">{activePlot.facing}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Audit Status</span>
                      <span className="flex items-center gap-1 font-semibold text-[#1f6d52]">
                        <ShieldCheck className="h-3.5 w-3.5" /> Registry Matched
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={activePlot.status === 'Sold'}
                    onClick={() => onReservePlot(activePlot)}
                    className={`mt-5 w-full rounded-xl py-2.5 text-[12px] font-bold transition-colors ${
                      activePlot.status === 'Sold'
                        ? 'cursor-not-allowed bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                        : 'cursor-pointer bg-[#0f1f1a] text-white hover:bg-[#1a332b] dark:bg-[#d8a962] dark:text-[#0b1210]'
                    }`}
                  >
                    {activePlot.status === 'Sold'
                      ? 'Already Transacted'
                      : `Request Plot #${activePlot.plotNumber} Dossier`}
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
