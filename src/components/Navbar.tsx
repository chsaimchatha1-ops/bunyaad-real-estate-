import { motion } from 'framer-motion';
import {
  Bookmark,
  Globe,
  Moon,
  Sun,
} from 'lucide-react';
import { useState } from 'react';
import type { AreaUnit, CurrencyCode } from '../types';
import type { SiteConfig } from '../utils/siteConfig';

interface NavbarProps {
  siteConfig: SiteConfig;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  areaUnit: AreaUnit;
  setAreaUnit: (u: AreaUnit) => void;
  darkMode: boolean;
  setDarkMode: (d: boolean) => void;
  savedCount: number;
  inquiriesCount: number;
  onOpenSaved: () => void;
  onOpenPlotFinder: () => void;
}

const CURRENCIES: CurrencyCode[] = ['PKR', 'USD', 'GBP', 'AED'];
const UNITS: { id: AreaUnit; label: string }[] = [
  { id: 'marla', label: 'Marla' },
  { id: 'kanal', label: 'Kanal' },
  { id: 'sqft', label: 'Sq.Ft' },
  { id: 'sqyd', label: 'Sq.Yd' },
];

export function Navbar({
  siteConfig,
  currency,
  setCurrency,
  areaUnit,
  setAreaUnit,
  darkMode,
  setDarkMode,
  savedCount,
  inquiriesCount,
  onOpenSaved,
  onOpenPlotFinder,
}: NavbarProps) {
  const [showPrefs, setShowPrefs] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/88 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 lg:px-8">
        {/* Brand Wordmark */}
        <a href="#top" className="group flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f1f1a] text-[#f7f6f2] dark:bg-[#d8a962] dark:text-[#0b1210] transition-transform duration-200 group-hover:scale-105">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
              <path d="M4 20V8l8-4 8 4v12" />
              <path d="M9 20v-7h6v7" />
              <path d="M4 12h16" strokeOpacity="0.45" />
            </svg>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-editorial text-[23px] tracking-[-0.01em] text-[var(--text-primary)]">
              {siteConfig.brandName}
            </span>
            <span className="font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
              {siteConfig.brandTagline}
            </span>
          </div>
        </a>

        {/* Primary Navigation */}
        <nav className="hidden items-center gap-7 lg:flex">
          <a href="#explore" className="text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
            Discover
          </a>
          <a href="#projects" className="text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
            Developments
          </a>
          <button
            type="button"
            onClick={onOpenPlotFinder}
            className="cursor-pointer text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            Plot Explorer
          </button>
          <a href="#toolkit" className="text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
            Calculators
          </a>
          <a href="#market" className="text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
            Market Pulse
          </a>
          <a href="#agencies" className="text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
            Partner Desks
          </a>
        </nav>

        {/* Client-Only Controls (Zero Admin Buttons) */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPrefs((p) => !p)}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 text-[12px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-brass)]"
              title="Currency & Area Unit Preferences"
            >
              <Globe className="h-3.5 w-3.5 text-[var(--accent-warm)]" />
              <span className="font-mono">{currency}</span>
              <span className="hidden text-[var(--text-muted)] sm:inline">·</span>
              <span className="hidden uppercase sm:inline">{areaUnit}</span>
            </button>

            {showPrefs && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute right-0 mt-2 w-60 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 shadow-xl"
              >
                <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Overseas & Display Currency
                </p>
                <div className="mb-3 grid grid-cols-4 gap-1.5">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCurrency(c)}
                      className={`cursor-pointer rounded-md py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                        currency === c
                          ? 'bg-[#0f1f1a] text-[#f7f6f2] dark:bg-[#d8a962] dark:text-[#0b1210]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Default Area Unit
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {UNITS.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setAreaUnit(u.id)}
                      className={`cursor-pointer rounded-md py-1.5 text-[11px] font-semibold transition-colors ${
                        areaUnit === u.id
                          ? 'bg-[#0f1f1a] text-[#f7f6f2] dark:bg-[#d8a962] dark:text-[#0b1210]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowPrefs(false)}
                  className="mt-3 w-full cursor-pointer rounded-md border border-[var(--border-hairline)] py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Done
                </button>
              </motion.div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-brass)] hover:text-[var(--text-primary)]"
            aria-label="Toggle color theme"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenSaved}
            className="relative flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0f1f1a] px-3.5 text-[12px] font-semibold text-[#f7f6f2] transition-transform duration-150 hover:bg-[#1a332b] active:scale-95 dark:bg-[#d8a962] dark:text-[#0b1210] dark:hover:bg-[#e4ba7a]"
            aria-label="Saved properties and inquiries"
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">My Vault</span>
            {(savedCount > 0 || inquiriesCount > 0) && (
              <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[var(--accent-warm)] px-1 font-mono text-[10px] font-bold text-white dark:bg-[#0b1210] dark:text-[#d8a962]">
                {savedCount + inquiriesCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
