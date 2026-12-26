import { Check, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { CityName } from '../types';
import type { SiteConfig } from '../utils/siteConfig';

interface FooterProps {
  siteConfig: SiteConfig;
  onSelectCity: (city: CityName) => void;
  onOpenPlotFinder: () => void;
}

export function Footer({
  siteConfig,
  onSelectCity,
  onOpenPlotFinder,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className="border-t border-white/10 bg-[#091310] text-[#f7f6f2]">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#d8a962] text-[#091310]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                  <path d="M4 20V8l8-4 8 4v12" />
                  <path d="M9 20v-7h6v7" />
                </svg>
              </div>
              <span className="font-editorial text-[26px]">{siteConfig.brandName}</span>
            </div>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-[#9eb0a8]">
              {siteConfig.footerDescription}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-[#cfd9d4]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#52c997]" />
              {siteConfig.footerBadge}
            </div>
            <p className="mt-3 font-mono text-[11px] text-[#9eb0a8]">
              {siteConfig.contactPhone} · {siteConfig.contactEmail}
            </p>
          </div>

          {/* Cities */}
          <div className="md:col-span-2">
            <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d8a962]">
              Major Markets
            </h4>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[#b4c2bc]">
              {(['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Multan', 'Faisalabad'] as const).map(
                (city) => (
                  <li key={city}>
                    <button
                      type="button"
                      onClick={() => onSelectCity(city)}
                      className="cursor-pointer transition-colors hover:text-white"
                    >
                      {city}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Platform */}
          <div className="md:col-span-2">
            <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d8a962]">
              Intelligence
            </h4>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[#b4c2bc]">
              <li><a href="#explore" className="hover:text-white">Verified Exchange</a></li>
              <li><a href="#projects" className="hover:text-white">Escrow Developments</a></li>
              <li>
                <button type="button" onClick={onOpenPlotFinder} className="cursor-pointer hover:text-white">
                  Plot Explorer
                </button>
              </li>
              <li><a href="#toolkit" className="hover:text-white">Financing Studio</a></li>
              <li><a href="#market" className="hover:text-white">Market Pulse Index</a></li>
            </ul>
          </div>

          {/* Digest */}
          <div className="md:col-span-4">
            <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d8a962]">
              Quarterly Index Dispatch
            </h4>
            <p className="mt-3 text-[13px] text-[#9eb0a8]">
              Receive block-level price movements and under-valued drops across Lahore, Islamabad, and Karachi.
            </p>
            {subscribed ? (
              <p className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#52c997]">
                <Check className="h-4 w-4" /> Subscribed to the Bunyaad Dispatch
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (email.trim()) setSubscribed(true);
                }}
                className="mt-4 flex gap-2"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="h-10 flex-1 rounded-lg border border-white/15 bg-white/6 px-3 text-[13px] text-white placeholder:text-[#7c8e87] outline-none focus:border-[#d8a962]"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg bg-[#d8a962] px-4 text-[12px] font-bold text-[#091310] hover:bg-[#e5bc7a]"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-[#83968e] sm:flex-row">
          <span>© 2026 {siteConfig.brandName} — Independent Property Intelligence</span>
          <span>All listings & valuations audited by {siteConfig.brandName} Desk</span>
        </div>
      </div>
    </footer>
  );
}
