import { motion } from 'framer-motion';
import {
  Bath,
  BedDouble,
  Bookmark,
  Check,
  Flag,
  Layers,
  MapPin,
  Maximize2,
  Scale,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { AreaUnit, CurrencyCode, Property } from '../types';
import { formatArea, formatCurrency, formatPricePerMarla } from '../utils/format';

interface PropertyCardProps {
  property: Property;
  currency: CurrencyCode;
  areaUnit: AreaUnit;
  isSaved: boolean;
  isCompared: boolean;
  isReported: boolean;
  isHighlighted?: boolean;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onReport: (id: string) => void;
  onSelect: (property: Property) => void;
  onHover?: (id: string | null) => void;
}

export function PropertyCard({
  property,
  currency,
  areaUnit,
  isSaved,
  isCompared,
  isReported,
  isHighlighted,
  onToggleSave,
  onToggleCompare,
  onReport,
  onSelect,
  onHover,
}: PropertyCardProps) {
  const isBelow = property.fairValue === 'Below Market';
  const isAbove = property.fairValue === 'Above Market';
  const marlaStd = property.city === 'Islamabad' ? '272.25' : '225';

  // Mini inline sparkline SVG path
  const vals = property.priceHistory.map((p) => p.pricePerMarla);
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = Math.max(maxV - minV, 1);
  const points = vals
    .map((v, i) => {
      const x = (i / (vals.length - 1)) * 56;
      const y = 18 - ((v - minV) / span) * 14;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 28 }}
      onMouseEnter={() => onHover?.(property.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-[var(--bg-surface)] transition-all duration-200 ${
        isHighlighted
          ? 'border-[var(--accent-warm)] ring-2 ring-[var(--accent-warm)]/25 shadow-lg'
          : 'border-[var(--border-hairline)] hover:border-[var(--accent-brass)]/70 hover:shadow-[0_14px_34px_rgba(15,31,26,0.08)]'
      }`}
    >
      {/* Image Frame */}
      <div
        onClick={() => onSelect(property)}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[var(--bg-subtle)]"
      >
        <img
          src={property.images[0]}
          alt={property.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#091310]/65 via-transparent to-[#091310]/20" />

        {/* Top Left: Trust Score */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-[#091310]/82 px-2.5 py-1 text-[11px] font-semibold text-[#f7f6f2] backdrop-blur-md">
          <ShieldCheck className="h-3.5 w-3.5 text-[#52c997]" />
          <span className="font-mono tabular-nums">Trust {property.trustScore}</span>
        </div>

        {/* Top Right: Save & Compare */}
        <div
          className="absolute right-3 top-3 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onToggleCompare(property.id)}
            title={isCompared ? 'Remove from comparison' : 'Compare property'}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full backdrop-blur-md transition-transform active:scale-90 ${
              isCompared
                ? 'bg-[#d8a962] text-[#091310]'
                : 'bg-[#091310]/70 text-white hover:bg-[#091310]'
            }`}
          >
            {isCompared ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : <Scale className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onToggleSave(property.id)}
            title={isSaved ? 'Remove from Vault' : 'Save to Vault'}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full backdrop-blur-md transition-transform active:scale-90 ${
              isSaved
                ? 'bg-[#c8643c] text-white'
                : 'bg-[#091310]/70 text-white hover:bg-[#091310]'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom Overlay: Grouped Anti-Spam Badge + Category */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-white/92 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[#0f1f1a] backdrop-blur-sm">
            {property.category} · {property.possession}
          </span>
          {property.groupedAgentsCount > 1 && (
            <span
              className="inline-flex items-center gap-1 rounded-md bg-[#091310]/80 px-2 py-0.5 text-[10px] font-medium text-[#e8d5b2] backdrop-blur-sm"
              title="Duplicate broker ads merged into one clean card"
            >
              <Layers className="h-3 w-3" />
              {property.groupedAgentsCount} desks merged
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        {/* Price + Fair Value Tag */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[20px] font-extrabold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
              {formatCurrency(property.pricePkr, currency)}
              {property.purpose === 'rent' && (
                <span className="ml-1 text-[12px] font-medium text-[var(--text-muted)]">/mo</span>
              )}
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
              {formatPricePerMarla(property.pricePkr, property.areaSqFt, currency, marlaStd)}
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
              isBelow
                ? 'bg-[#1f6d52]/12 text-[#185c45] dark:bg-[#39a07b]/18 dark:text-[#6fd4ae]'
                : isAbove
                  ? 'bg-[#c8643c]/12 text-[#b04d26] dark:bg-[#e07b52]/18 dark:text-[#f29e79]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            {isBelow ? (
              <TrendingDown className="h-3 w-3" />
            ) : isAbove ? (
              <TrendingUp className="h-3 w-3" />
            ) : null}
            {property.fairValue}
          </span>
        </div>

        {/* Title & Location */}
        <button
          type="button"
          onClick={() => onSelect(property)}
          className="mt-2.5 cursor-pointer text-left text-[15px] font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-warm)] line-clamp-1"
        >
          {property.title}
        </button>

        <div className="mt-1 flex items-center gap-1 text-[12px] text-[var(--text-muted)]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent-brass)]" />
          <span className="truncate">
            {property.sector}, {property.city}
          </span>
        </div>

        {/* Specs Row */}
        <div className="mt-3.5 flex items-center gap-4 border-t border-[var(--border-hairline)] pt-3 text-[12px] font-medium text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Maximize2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            {formatArea(property.areaSqFt, areaUnit, marlaStd)}
          </span>
          {property.beds ? (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <BedDouble className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              {property.beds}
            </span>
          ) : null}
          {property.baths ? (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Bath className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              {property.baths}
            </span>
          ) : null}

          {/* Micro Trend Sparkline */}
          <div className="ml-auto flex items-center gap-1.5" title="12-month block trend">
            <svg width="56" height="20" className="overflow-visible">
              <polyline
                fill="none"
                stroke={isBelow ? '#1f6d52' : '#b88a44'}
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
            </svg>
          </div>
        </div>

        {/* Bottom Utility Row */}
        <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
          <span>Audited {property.audit.lastAudited}</span>
          <button
            type="button"
            onClick={() => onReport(property.id)}
            disabled={isReported}
            className={`inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 transition-colors ${
              isReported
                ? 'cursor-default text-[#c8643c] font-semibold'
                : 'hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
            }`}
            title="Report unavailable or inaccurate listing"
          >
            <Flag className="h-3 w-3" />
            {isReported ? 'Flagged for Audit' : 'Report'}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
