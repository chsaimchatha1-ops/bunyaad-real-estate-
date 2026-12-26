import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { CityName, PropertyCategory, PurposeType } from '../types';
import type { SiteConfig } from '../utils/siteConfig';

interface HeroSectionProps {
  siteConfig: SiteConfig;
  purpose: PurposeType;
  setPurpose: (p: PurposeType) => void;
  city: CityName;
  setCity: (c: CityName) => void;
  category: PropertyCategory | 'All';
  setCategory: (c: PropertyCategory | 'All') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onSearch: () => void;
  onOpenPlotFinder: () => void;
}

const CITIES: CityName[] = [
  'All Cities',
  'Lahore',
  'Islamabad',
  'Karachi',
  'Rawalpindi',
  'Multan',
  'Faisalabad',
];

const CATEGORIES: (PropertyCategory | 'All')[] = [
  'All',
  'House',
  'Apartment',
  'Penthouse',
  'Plot',
  'Commercial',
];

export function HeroSection({
  siteConfig,
  purpose,
  setPurpose,
  city,
  setCity,
  category,
  setCategory,
  searchQuery,
  setSearchQuery,
  onSearch,
  onOpenPlotFinder,
}: HeroSectionProps) {
  return (
    <section id="top" className="relative overflow-hidden bg-[#0c1814] text-[#f7f6f2]">
      {/* Full-bleed Architectural Background */}
      <div className="absolute inset-0">
        <img
          src={siteConfig.heroImage}
          alt="Contemporary architectural villa at dusk"
          className="h-full w-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#091310]/80 via-[#0c1814]/55 to-[#0c1814]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#091310]/85 via-transparent to-[#091310]/40" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-16 sm:pt-20 lg:px-8 lg:pb-22 lg:pt-24">
        {/* Eyebrow Trust Pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d8a962]/35 bg-[#0f1f1a]/75 px-3.5 py-1.5 backdrop-blur-md"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[#d8a962]" />
          <span className="font-mono text-[11px] font-medium tracking-[0.06em] text-[#e8d5b2]">
            {siteConfig.heroEyebrow}
          </span>
        </motion.div>

        {/* Editorial Headline */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26, delay: 0.05 }}
          className="max-w-3xl"
        >
          <h1 className="font-editorial text-[44px] leading-[1.03] tracking-[-0.02em] text-[#f7f6f2] sm:text-[62px] lg:text-[74px]">
            {siteConfig.heroHeadlinePrefix}{' '}
            <em className="text-[#e0ba78]">{siteConfig.heroHeadlineAccent}</em>
            {siteConfig.heroHeadlineSuffix}
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#cfd7d3] sm:text-[17px]">
            {siteConfig.heroSubtitle}
          </p>
        </motion.div>

        {/* Search Command Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 240, damping: 26, delay: 0.12 }}
          className="mt-10 rounded-2xl border border-white/15 bg-[#f7f6f2]/96 p-3 text-[#0f1f1a] shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl dark:bg-[#121c19]/95 dark:text-[#f2f1ec]"
        >
          {/* Mode Tabs */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="inline-flex rounded-lg bg-[#e9e5dc] p-1 dark:bg-[#1c2a25]">
              {(['buy', 'rent'] as PurposeType[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPurpose(tab)}
                  className={`relative cursor-pointer rounded-md px-5 py-1.5 text-[12px] font-bold uppercase tracking-[0.06em] transition-colors ${
                    purpose === tab
                      ? 'text-[#f7f6f2] dark:text-[#0b1210]'
                      : 'text-[#4c5652] hover:text-[#0f1f1a] dark:text-[#98a6a0]'
                  }`}
                >
                  {purpose === tab && (
                    <motion.span
                      layoutId="hero-purpose-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-[#0f1f1a] dark:bg-[#d8a962]"
                    />
                  )}
                  <span className="relative z-10">{tab === 'buy' ? 'Buy Property' : 'Rent Property'}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenPlotFinder}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d6d0c4] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0f1f1a] transition-colors hover:border-[#b88a44] dark:border-[#2a3c35] dark:bg-[#192622] dark:text-[#e7e5de]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#c8643c]" />
              Interactive Plot Explorer
            </button>
          </div>

          {/* Filter Row */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearch();
            }}
            className="grid grid-cols-1 gap-2.5 md:grid-cols-12"
          >
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6c7571]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search DHA Phase 6, F-7, Clifton, Gulberg..."
                className="h-12 w-full rounded-xl border border-[#e0dbd0] bg-white pl-10 pr-4 text-[13px] font-medium text-[#0f1f1a] outline-none transition-colors placeholder:text-[#868e8a] focus:border-[#b88a44] dark:border-[#293c35] dark:bg-[#0d1512] dark:text-[#f2f1ec]"
              />
            </div>

            <div className="relative md:col-span-3">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c8643c]" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value as CityName)}
                className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-[#e0dbd0] bg-white pl-10 pr-4 text-[13px] font-semibold text-[#0f1f1a] outline-none transition-colors focus:border-[#b88a44] dark:border-[#293c35] dark:bg-[#0d1512] dark:text-[#f2f1ec]"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative md:col-span-2">
              <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6c7571]" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PropertyCategory | 'All')}
                className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-[#e0dbd0] bg-white pl-10 pr-3 text-[13px] font-semibold text-[#0f1f1a] outline-none transition-colors focus:border-[#b88a44] dark:border-[#293c35] dark:bg-[#0d1512] dark:text-[#f2f1ec]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Types' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#c8643c] text-[13px] font-bold text-white transition-all hover:bg-[#b25430] active:scale-[0.98]"
              >
                Explore
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Quick Jump Chips */}
          <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6c7571]">
              Trending:
            </span>
            {['DHA Phase 6', 'Sector F-7', 'Clifton', 'Gulberg III', 'Bahria Town'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setSearchQuery(chip);
                  onSearch();
                }}
                className="cursor-pointer rounded-full border border-[#ded8cc] bg-white px-2.5 py-1 text-[11px] font-medium text-[#3c4541] transition-colors hover:border-[#0f1f1a] hover:text-[#0f1f1a] dark:border-[#2a3c35] dark:bg-[#192622] dark:text-[#c4ccc8] dark:hover:border-[#d8a962]"
              >
                {chip}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Clean Architectural KPI Strip */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/12 pt-7 sm:grid-cols-4">
          {siteConfig.stats.map((stat) => (
            <div key={stat.label}>
              <div className="font-editorial text-[28px] leading-none text-[#f7f6f2] sm:text-[34px] tabular-nums">
                {stat.value}
              </div>
              <div className="mt-1.5 text-[12px] text-[#aeb9b4]">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
