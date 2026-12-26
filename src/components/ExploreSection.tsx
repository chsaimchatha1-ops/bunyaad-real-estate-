import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Map as MapIcon,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { useState } from 'react';
import type {
  AreaUnit,
  CityName,
  CurrencyCode,
  Property,
  PropertyCategory,
  PurposeType,
} from '../types';
import { formatCurrency } from '../utils/format';
import { PropertyCard } from './PropertyCard';

interface ExploreSectionProps {
  properties: Property[];
  totalCount: number;
  currency: CurrencyCode;
  areaUnit: AreaUnit;
  purpose: PurposeType;
  setPurpose: (p: PurposeType) => void;
  city: CityName;
  setCity: (c: CityName) => void;
  category: PropertyCategory | 'All';
  setCategory: (c: PropertyCategory | 'All') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  minTrust: number;
  setMinTrust: (n: number) => void;
  belowMarketOnly: boolean;
  setBelowMarketOnly: (b: boolean) => void;
  sortBy: 'recommended' | 'price_asc' | 'price_desc' | 'trust';
  setSortBy: (s: 'recommended' | 'price_asc' | 'price_desc' | 'trust') => void;
  savedIds: string[];
  compareIds: string[];
  reportedIds: string[];
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onReport: (id: string) => void;
  onSelectProperty: (p: Property) => void;
  onResetFilters: () => void;
}

const CITY_LABELS: { name: Exclude<CityName, 'All Cities'>; x: number; y: number }[] = [
  { name: 'Islamabad', x: 48, y: 20 },
  { name: 'Rawalpindi', x: 54, y: 31 },
  { name: 'Lahore', x: 64, y: 40 },
  { name: 'Faisalabad', x: 52, y: 47 },
  { name: 'Multan', x: 45, y: 60 },
  { name: 'Karachi', x: 26, y: 82 },
];

export function ExploreSection({
  properties,
  totalCount,
  currency,
  areaUnit,
  purpose,
  setPurpose,
  city,
  setCity,
  category,
  setCategory,
  searchQuery,
  setSearchQuery,
  minTrust,
  setMinTrust,
  belowMarketOnly,
  setBelowMarketOnly,
  sortBy,
  setSortBy,
  savedIds,
  compareIds,
  reportedIds,
  onToggleSave,
  onToggleCompare,
  onReport,
  onSelectProperty,
  onResetFilters,
}: ExploreSectionProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <section id="explore" className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-warm)]">
            De-duplicated Exchange
          </p>
          <h2 className="mt-1 font-editorial text-[36px] leading-tight text-[var(--text-primary)] sm:text-[42px]">
            Curated listings across Pakistan
          </h2>
          <p className="mt-1.5 text-[14px] text-[var(--text-secondary)]">
            Showing <strong className="font-semibold text-[var(--text-primary)] tabular-nums">{properties.length}</strong> of {totalCount} master listings — identical agency posts are merged automatically.
          </p>
        </div>

        {/* View Mode + Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAdvanced((s) => !s)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-[12px] font-semibold transition-colors ${
              showAdvanced || minTrust > 85 || belowMarketOnly
                ? 'border-[var(--accent-warm)] bg-[var(--accent-warm)]/10 text-[var(--accent-warm)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-brass)]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Trust Filters
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="h-9 cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[12px] font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--accent-brass)]"
          >
            <option value="recommended">Sort: Highest Signal</option>
            <option value="trust">Sort: Trust Score</option>
            <option value="price_asc">Sort: Price Low → High</option>
            <option value="price_desc">Sort: Price High → Low</option>
          </select>

          <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                viewMode === 'map'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Split Map
            </button>
          </div>
        </div>
      </div>

      {/* Category & Purpose Quick Filter Strip */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['buy', 'rent'] as PurposeType[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPurpose(p)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-bold capitalize transition-colors ${
                purpose === p
                  ? 'bg-[#0f1f1a] text-[#f7f6f2] dark:bg-[#d8a962] dark:text-[#0b1210]'
                  : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {p === 'buy' ? 'For Sale' : 'For Rent'}
            </button>
          ))}
          <span className="mx-1 h-4 w-px bg-[var(--border-hairline)]" />
          {(['All', 'House', 'Apartment', 'Penthouse', 'Plot', 'Commercial'] as (PropertyCategory | 'All')[]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  category === cat
                    ? 'bg-[var(--accent-warm)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat === 'All' ? 'All Categories' : cat}
              </button>
            )
          )}
        </div>

        {(city !== 'All Cities' || category !== 'All' || searchQuery || minTrust > 85 || belowMarketOnly) && (
          <div className="flex items-center gap-2">
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--border-hairline)]"
              >
                “{searchQuery}” ×
              </button>
            )}
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex cursor-pointer items-center gap-1 text-[12px] font-semibold text-[var(--accent-warm)] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Advanced Trust Filter Bar */}
      {showAdvanced && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 grid grid-cols-1 gap-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 md:grid-cols-3"
        >
          <div>
            <div className="mb-2 flex items-center justify-between text-[12px] font-semibold">
              <span className="flex items-center gap-1.5 text-[var(--text-primary)]">
                <ShieldCheck className="h-4 w-4 text-[#1f6d52]" />
                Minimum Trust Score
              </span>
              <span className="font-mono text-[var(--accent-warm)] tabular-nums">{minTrust}/100</span>
            </div>
            <input
              type="range"
              min={80}
              max={98}
              value={minTrust}
              onChange={(e) => setMinTrust(Number(e.target.value))}
              className="bunyaad-slider"
            />
          </div>

          <div>
            <label className="mb-2 block text-[12px] font-semibold text-[var(--text-primary)]">
              Target City
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value as CityName)}
              className="h-9 w-full cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[12px] font-semibold outline-none"
            >
              {(['All Cities', 'Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Multan', 'Faisalabad'] as CityName[]).map(
                (c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[var(--bg-subtle)] px-4 py-3">
            <div>
              <p className="text-[12px] font-bold text-[var(--text-primary)]">Below Market Only</p>
              <p className="text-[11px] text-[var(--text-muted)]">Priced under block median</p>
            </div>
            <button
              type="button"
              onClick={() => setBelowMarketOnly(!belowMarketOnly)}
              className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors ${
                belowMarketOnly ? 'bg-[#1f6d52]' : 'bg-[#c5bfb2] dark:bg-[#2b3c35]'
              }`}
              aria-label="Toggle below market filter"
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  belowMarketOnly ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </motion.div>
      )}

      {/* Content Area */}
      {properties.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-16 text-center">
          <p className="font-editorial text-[28px] text-[var(--text-primary)]">No matching audited listings</p>
          <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
            Try relaxing your Trust Score slider or switching between Buy and Rent.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 cursor-pointer rounded-lg bg-[#0f1f1a] px-5 py-2.5 text-[13px] font-semibold text-white dark:bg-[#d8a962] dark:text-[#0b1210]"
          >
            Show All Listings
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              currency={currency}
              areaUnit={areaUnit}
              isSaved={savedIds.includes(property.id)}
              isCompared={compareIds.includes(property.id)}
              isReported={reportedIds.includes(property.id)}
              isHighlighted={hoveredId === property.id}
              onToggleSave={onToggleSave}
              onToggleCompare={onToggleCompare}
              onReport={onReport}
              onSelect={onSelectProperty}
              onHover={setHoveredId}
            />
          ))}
        </div>
      ) : (
        /* Split Map + Feed View */
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Pakistan Geo-Canvas */}
          <div className="relative h-[520px] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#10211c] lg:sticky lg:top-22 lg:col-span-6 lg:h-[640px]">
            {/* Topographic architectural grid */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(216,169,98,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(216,169,98,0.22) 1px, transparent 1px)',
                backgroundSize: '42px 42px',
              }}
            />

            {/* Stylized Pakistan silhouette SVG */}
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
              <defs>
                <radialGradient id="mapGlow" cx="50%" cy="48%" r="45%">
                  <stop offset="0%" stopColor="#265445" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#0f1f1a" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="50" cy="48" r="46" fill="url(#mapGlow)" />
              <path
                d="M42,10 L58,12 L68,24 L62,33 L72,42 L62,56 L48,68 L39,79 L31,88 L19,86 L12,73 L18,59 L14,47 L28,37 L35,23 Z"
                fill="#173028"
                stroke="#d8a962"
                strokeOpacity="0.45"
                strokeWidth="0.6"
              />
              {/* Indus corridor hint line */}
              <path
                d="M49,21 Q51,38 45,59 T27,82"
                fill="none"
                stroke="#52c997"
                strokeOpacity="0.28"
                strokeDasharray="1.5 1.5"
                strokeWidth="0.5"
              />
            </svg>

            {/* City Anchor Labels */}
            {CITY_LABELS.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setCity(city === c.name ? 'All Cities' : c.name)}
                style={{ left: `${c.x}%`, top: `${c.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#9eb2a9]/80 transition-colors hover:text-[#e0ba78]"
              >
                {c.name}
              </button>
            ))}

            {/* Property Price Pins */}
            {properties.map((p) => {
              const active = hoveredId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(p.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelectProperty(p)}
                  style={{ left: `${p.coordinates.x}%`, top: `${p.coordinates.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-full cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold shadow-lg transition-all duration-200 ${
                    active
                      ? 'z-30 scale-115 border-white bg-[#c8643c] text-white'
                      : 'z-10 border-[#d8a962]/60 bg-[#091310]/90 text-[#f7f6f2] hover:z-20 hover:bg-[#d8a962] hover:text-[#091310]'
                  }`}
                >
                  {formatCurrency(p.pricePkr, currency)}
                </button>
              );
            })}

            {/* Map Header Overlay */}
            <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
              <div className="rounded-lg border border-white/15 bg-[#091310]/80 px-3 py-1.5 backdrop-blur-md">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#d8a962]">
                  Live Geo-Intelligence
                </p>
                <p className="text-[12px] font-semibold text-[#f7f6f2]">
                  {city === 'All Cities' ? 'All Pakistan Corridors' : `${city} Focus`}
                </p>
              </div>
              <span className="rounded-lg border border-white/10 bg-[#091310]/70 px-2.5 py-1 font-mono text-[10px] text-[#b4c2bc]">
                Click any pin to inspect
              </span>
            </div>
          </div>

          {/* Synchronized Scrollable Feed */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                currency={currency}
                areaUnit={areaUnit}
                isSaved={savedIds.includes(property.id)}
                isCompared={compareIds.includes(property.id)}
                isReported={reportedIds.includes(property.id)}
                isHighlighted={hoveredId === property.id}
                onToggleSave={onToggleSave}
                onToggleCompare={onToggleCompare}
                onReport={onReport}
                onSelect={onSelectProperty}
                onHover={setHoveredId}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
