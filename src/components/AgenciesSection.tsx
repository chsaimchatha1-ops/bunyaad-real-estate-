import { Award, Clock, ShieldCheck } from 'lucide-react';
import type { Agency, CityName } from '../types';

interface AgenciesSectionProps {
  agencies: Agency[];
  onSelectCity: (city: CityName) => void;
}

export function AgenciesSection({ agencies, onSelectCity }: AgenciesSectionProps) {
  return (
    <section id="agencies" className="mx-auto max-w-7xl px-5 pb-16 pt-4 lg:px-8 lg:pb-20">
      <div className="border-b border-[var(--border-hairline)] pb-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-warm)]">
          Accountability Ledger
        </p>
        <h2 className="mt-1 font-editorial text-[36px] leading-tight text-[var(--text-primary)] sm:text-[42px]">
          Verified partner brokerages
        </h2>
        <p className="mt-1.5 max-w-2xl text-[14px] text-[var(--text-secondary)]">
          Unlike pay-to-win Titanium badges, Bunyaad ranks brokerages purely by Trust Score, response speed, and zero ghost-listing audits.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {agencies.map((agency) => (
          <div
            key={agency.id}
            className="flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-all hover:border-[var(--accent-brass)] hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div
                style={{ backgroundColor: agency.accent }}
                className="flex h-12 w-12 items-center justify-center rounded-xl text-[16px] font-extrabold text-white"
              >
                {agency.initials}
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1f6d52]/10 px-2.5 py-1 font-mono text-[10px] font-bold text-[#185c45] dark:text-[#6fd4ae]">
                <ShieldCheck className="h-3 w-3" />
                {agency.trustScore}
              </span>
            </div>

            <h3 className="mt-4 text-[16px] font-bold text-[var(--text-primary)]">{agency.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
              <Award className="h-3.5 w-3.5 text-[var(--accent-brass)]" />
              {agency.tier} · {agency.city}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {agency.specialties.map((s) => (
                <span
                  key={s}
                  className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="mt-auto grid grid-cols-2 gap-2 border-t border-[var(--border-hairline)] pt-4 mt-5 text-[11px]">
              <div>
                <span className="flex items-center gap-1 text-[var(--text-muted)]">
                  <Clock className="h-3 w-3" /> Response
                </span>
                <span className="mt-0.5 block font-mono font-bold text-[var(--text-primary)]">
                  {agency.responseTime}
                </span>
              </div>
              <div>
                <span className="block text-[var(--text-muted)]">Fake Reports</span>
                <span className="mt-0.5 block font-mono font-bold text-[#1f6d52]">
                  {agency.fakeReportsCount} / yr
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectCity(agency.city)}
              className="mt-4 w-full cursor-pointer rounded-lg border border-[var(--border-hairline)] py-2 text-[12px] font-semibold text-[var(--text-primary)] transition-colors hover:bg-[#0f1f1a] hover:text-white dark:hover:bg-[#d8a962] dark:hover:text-[#0b1210]"
            >
              Browse {agency.city} Listings
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
