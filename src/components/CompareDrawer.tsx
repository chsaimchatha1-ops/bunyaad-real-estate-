import { AnimatePresence, motion } from 'framer-motion';
import { Scale, ShieldCheck, X } from 'lucide-react';
import type { AreaUnit, CurrencyCode, Property } from '../types';
import { formatArea, formatCurrency, formatPricePerMarla } from '../utils/format';

interface CompareDrawerProps {
  items: Property[];
  openModal: boolean;
  currency: CurrencyCode;
  areaUnit: AreaUnit;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function CompareDrawer({
  items,
  openModal,
  currency,
  areaUnit,
  onOpenModal,
  onCloseModal,
  onRemove,
  onClear,
}: CompareDrawerProps) {
  if (items.length === 0) return null;

  return (
    <>
      {/* Floating Bottom Tray */}
      <AnimatePresence>
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          className="fixed bottom-4 left-1/2 z-40 flex w-[92%] max-w-2xl -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#0f1f1a]/96 px-4 py-3 text-[#f7f6f2] shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <Scale className="h-4 w-4 shrink-0 text-[#d8a962]" />
            <div className="flex items-center gap-2 overflow-x-auto">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-2 py-1 text-[11px]"
                >
                  <img src={item.images[0]} alt="" className="h-5 w-5 rounded object-cover" />
                  <span className="max-w-[90px] truncate">{item.sector}</span>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="cursor-pointer opacity-70 hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClear}
              className="cursor-pointer text-[11px] font-medium text-[#aeb9b4] hover:text-white"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={onOpenModal}
              className="cursor-pointer rounded-lg bg-[#d8a962] px-3.5 py-1.5 text-[12px] font-bold text-[#0b1210] transition-transform hover:bg-[#e5ba78] active:scale-95"
            >
              Compare ({items.length})
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Matrix Modal */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={onCloseModal}
            className="absolute inset-0 bg-[#07100d]/72 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="relative z-10 max-h-[88vh] w-full max-w-4xl overflow-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-warm)]">
                  Side-by-Side Matrix
                </p>
                <h2 className="font-editorial text-[28px] leading-none text-[var(--text-primary)]">
                  Evidence comparison
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-hairline)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)]">
                    <th className="w-36 pb-4 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                      Metric
                    </th>
                    {items.map((item) => (
                      <th key={item.id} className="px-3 pb-4">
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="mb-2 h-24 w-full rounded-xl object-cover"
                        />
                        <p className="line-clamp-1 font-bold text-[var(--text-primary)]">{item.sector}</p>
                        <p className="text-[11px] font-medium text-[var(--text-muted)]">{item.city}</p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  <tr>
                    <td className="py-3 font-semibold text-[var(--text-muted)]">Asking Price</td>
                    {items.map((p) => (
                      <td key={p.id} className="px-3 py-3 font-extrabold text-[var(--text-primary)] tabular-nums">
                        {formatCurrency(p.pricePkr, currency)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-[var(--text-muted)]">Rate / Marla</td>
                    {items.map((p) => (
                      <td key={p.id} className="px-3 py-3 font-mono text-[12px] tabular-nums">
                        {formatPricePerMarla(p.pricePkr, p.areaSqFt, currency, p.city === 'Islamabad' ? '272.25' : '225')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-[var(--text-muted)]">Trust Score</td>
                    {items.map((p) => (
                      <td key={p.id} className="px-3 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#1f6d52]/12 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#185c45] dark:text-[#6fd4ae]">
                          <ShieldCheck className="h-3.5 w-3.5" /> {p.trustScore}/100
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-[var(--text-muted)]">Fair Value</td>
                    {items.map((p) => (
                      <td key={p.id} className="px-3 py-3 font-semibold">
                        {p.fairValue} ({p.marketDeltaPct > 0 ? '+' : ''}
                        {p.marketDeltaPct}%)
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-[var(--text-muted)]">Area</td>
                    {items.map((p) => (
                      <td key={p.id} className="px-3 py-3 tabular-nums">
                        {formatArea(p.areaSqFt, areaUnit, p.city === 'Islamabad' ? '272.25' : '225')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-[var(--text-muted)]">Beds / Baths</td>
                    {items.map((p) => (
                      <td key={p.id} className="px-3 py-3 tabular-nums">
                        {p.beds ? `${p.beds} Beds · ${p.baths} Baths` : 'Non-residential'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-semibold text-[var(--text-muted)]">Merged Desks</td>
                    {items.map((p) => (
                      <td key={p.id} className="px-3 py-3 font-mono text-[12px]">
                        {p.groupedAgentsCount} verified
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
