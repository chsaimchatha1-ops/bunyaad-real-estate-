import { AnimatePresence, motion } from 'framer-motion';
import {
  Bath,
  BedDouble,
  Bookmark,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Maximize2,
  MessageSquareLock,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Agency, AreaUnit, CurrencyCode, InquiryItem, Property } from '../types';
import { formatArea, formatCurrency, formatPricePerMarla } from '../utils/format';

interface PropertyDetailModalProps {
  property: Property | null;
  agencies: Agency[];
  currency: CurrencyCode;
  areaUnit: AreaUnit;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onSendInquiry: (item: Omit<InquiryItem, 'id' | 'createdAt' | 'status'>) => void;
}

export function PropertyDetailModal({
  property,
  agencies,
  currency,
  areaUnit,
  isSaved,
  onClose,
  onToggleSave,
  onSendInquiry,
}: PropertyDetailModalProps) {
  const [activeImg, setActiveImg] = useState(0);
  const [inquiryType, setInquiryType] = useState<'Masked Message' | 'Site Tour'>('Masked Message');
  const [message, setMessage] = useState('Hi, please share the NDC status and flexible viewing timings for this property.');
  const [tourDate, setTourDate] = useState('2026-12-29');
  const [submitted, setSubmitted] = useState(false);

  if (!property) return null;

  const agency = agencies.find((a) => a.id === property.primaryAgencyId) ?? agencies[0] ?? {
    id: 'default',
    name: 'Partner Desk',
    tier: 'Certified Desk',
    city: property.city,
    trustScore: 95,
    responseTime: '15 min',
    activeListings: 1,
    fakeReportsCount: 0,
    specialties: [],
    initials: 'PD',
    accent: '#1f6d52',
    yearsActive: 5,
  };
  const marlaStd = property.city === 'Islamabad' ? '272.25' : '225';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSendInquiry({
      propertyId: property.id,
      propertyTitle: property.title,
      agencyName: agency.name,
      type: inquiryType,
      message,
      tourDate: inquiryType === 'Site Tour' ? tourDate : undefined,
      numberMasked: true,
    });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#07100d]/72 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          className="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] shadow-2xl"
        >
          {/* Sticky Top Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-3.5">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1f6d52]/12 px-2.5 py-1 font-mono text-[11px] font-bold text-[#185c45] dark:text-[#6fd4ae]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Trust {property.trustScore}/100
              </span>
              <span className="truncate text-[13px] font-semibold text-[var(--text-secondary)]">
                {property.sector}, {property.city}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onToggleSave(property.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                  isSaved
                    ? 'border-[#c8643c] bg-[#c8643c] text-white'
                    : 'border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent-brass)]'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                aria-label="Close detail view"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="overflow-y-auto p-5 sm:p-7">
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
              {/* Left Column: Media + Intelligence */}
              <div className="space-y-6 lg:col-span-7">
                {/* Gallery */}
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[var(--bg-subtle)]">
                    <img
                      src={property.images[activeImg] ?? property.images[0]}
                      alt={property.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-3 left-3 rounded-md bg-[#091310]/80 px-2.5 py-1 font-mono text-[10px] text-[#f7f6f2] backdrop-blur-sm">
                      {activeImg + 1} / {property.images.length} · Timestamped Audit Photo
                    </span>
                  </div>
                  {property.images.length > 1 && (
                    <div className="mt-2.5 flex gap-2.5">
                      {property.images.map((img, i) => (
                        <button
                          key={img}
                          type="button"
                          onClick={() => setActiveImg(i)}
                          className={`h-16 w-24 cursor-pointer overflow-hidden rounded-lg border-2 transition-all ${
                            activeImg === i
                              ? 'border-[var(--accent-warm)]'
                              : 'border-transparent opacity-65 hover:opacity-100'
                          }`}
                        >
                          <img src={img} alt="" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Title & Price */}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                      {property.purpose === 'buy' ? 'For Sale' : 'For Rent'} · {property.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        property.fairValue === 'Below Market'
                          ? 'bg-[#1f6d52]/12 text-[#185c45] dark:text-[#6fd4ae]'
                          : 'bg-[#b88a44]/15 text-[#8c6426] dark:text-[#e4ba7a]'
                      }`}
                    >
                      {property.fairValue === 'Below Market' ? (
                        <TrendingDown className="h-3 w-3" />
                      ) : (
                        <TrendingUp className="h-3 w-3" />
                      )}
                      {property.fairValue} ({property.marketDeltaPct > 0 ? '+' : ''}
                      {property.marketDeltaPct}% vs. block median)
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-editorial text-[32px] leading-[1.1] text-[var(--text-primary)] sm:text-[38px]">
                    {property.title}
                  </h2>
                  <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[var(--text-muted)]">
                    <MapPin className="h-4 w-4 text-[var(--accent-warm)]" />
                    {property.address}
                  </p>

                  <div className="mt-4 flex flex-wrap items-baseline gap-3">
                    <span className="text-[28px] font-extrabold tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
                      {formatCurrency(property.pricePkr, currency)}
                      {property.purpose === 'rent' && (
                        <span className="ml-1 text-[14px] font-medium text-[var(--text-muted)]">/month</span>
                      )}
                    </span>
                    <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
                      {formatPricePerMarla(property.pricePkr, property.areaSqFt, currency, marlaStd)}
                    </span>
                  </div>
                </div>

                {/* Specs Strip */}
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:grid-cols-4">
                  <div>
                    <p className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <Maximize2 className="h-3.5 w-3.5" /> Area
                    </p>
                    <p className="mt-0.5 text-[14px] font-bold text-[var(--text-primary)] tabular-nums">
                      {formatArea(property.areaSqFt, areaUnit, marlaStd)}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <BedDouble className="h-3.5 w-3.5" /> Bedrooms
                    </p>
                    <p className="mt-0.5 text-[14px] font-bold text-[var(--text-primary)] tabular-nums">
                      {property.beds || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <Bath className="h-3.5 w-3.5" /> Baths
                    </p>
                    <p className="mt-0.5 text-[14px] font-bold text-[var(--text-primary)] tabular-nums">
                      {property.baths || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <Car className="h-3.5 w-3.5" /> Parking
                    </p>
                    <p className="mt-0.5 text-[14px] font-bold text-[var(--text-primary)] tabular-nums">
                      {property.parking ?? 0} bays
                    </p>
                  </div>
                </div>

                {/* Description & Amenities */}
                <div>
                  <h3 className="text-[14px] font-bold uppercase tracking-[0.06em] text-[var(--text-primary)]">
                    Architectural Overview
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                    {property.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {property.features.map((f) => (
                      <span
                        key={f}
                        className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-[12px] font-medium text-[var(--text-secondary)]"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Block Price Trend Chart */}
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[var(--text-primary)]">
                        {property.sector} Price History
                      </h3>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Average PKR Lakhs per Marla (last 12 months)
                      </p>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#1f6d52]">
                      Bunyaad Index
                    </span>
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={property.priceHistory}>
                        <defs>
                          <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#1f6d52" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="#1f6d52" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6c7571' }} axisLine={false} tickLine={false} />
                        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#6c7571' }} axisLine={false} tickLine={false} width={36} />
                        <Tooltip
                          contentStyle={{
                            borderRadius: 10,
                            border: '1px solid #e2ddd3',
                            fontSize: 12,
                          }}
                          formatter={(val: unknown) => [`PKR ${val} L / Marla`, 'Block Avg']}
                        />
                        <Area
                          type="monotone"
                          dataKey="pricePerMarla"
                          stroke="#1f6d52"
                          strokeWidth={2.2}
                          fillOpacity={1}
                          fill="url(#priceGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Right Column: Trust Audit + Privacy-First Inquiry */}
              <div className="space-y-5 lg:col-span-5">
                {/* Trust Audit Card */}
                <div className="rounded-2xl border border-[#1f6d52]/25 bg-[#1f6d52]/[0.05] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.06em] text-[#16533e] dark:text-[#6fd4ae]">
                      <ShieldCheck className="h-4 w-4" />
                      Bunyaad Verification Audit
                    </h3>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {property.audit.lastAudited}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {[
                      { label: 'Ownership / Allotment Deed Checked', ok: property.audit.ownershipDeed },
                      { label: 'Physical Geo-Pin Coordinates Matched', ok: property.audit.geoPinned },
                      { label: 'Timestamped On-Site Photography', ok: property.audit.photoTimestamped },
                      { label: 'Duplicate Broker Ads Consolidated', ok: property.audit.duplicateCleaned },
                    ].map((check) => (
                      <div key={check.label} className="flex items-center gap-2 text-[12px]">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            check.ok ? 'text-[#1f6d52] dark:text-[#52c997]' : 'text-[#b88a44]'
                          }`}
                        />
                        <span className={check.ok ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-muted)]'}>
                          {check.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="mt-4 rounded-xl border border-[#1f6d52]/15 bg-[var(--bg-surface)] p-3 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Auditor note: </strong>
                    {property.audit.auditorNote}
                  </p>
                </div>

                {/* Partner Agency Card */}
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                  <div className="flex items-center gap-3">
                    <div
                      style={{ backgroundColor: agency.accent }}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[14px] font-bold text-white"
                    >
                      {agency.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-bold text-[var(--text-primary)]">
                        {agency.name}
                      </p>
                      <p className="text-[11px] font-medium text-[var(--text-muted)]">
                        {agency.tier} · Trust {agency.trustScore}/100
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[var(--accent-warm)]" />
                      Replies in ~{agency.responseTime}
                    </span>
                    <span className="font-mono text-[#1f6d52] font-semibold">
                      {agency.fakeReportsCount} fake flags
                    </span>
                  </div>

                  {/* Privacy-First Inquiry Form */}
                  <div className="mt-5">
                    <div className="mb-3 flex items-center gap-1.5 rounded-lg bg-[#0f1f1a]/5 px-3 py-2 text-[11px] font-medium text-[var(--text-secondary)] dark:bg-white/5">
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#1f6d52]" />
                      Your phone number stays masked until you approve a callback. No spam cold calls.
                    </div>

                    <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-lg bg-[var(--bg-subtle)] p-1">
                      {(['Masked Message', 'Site Tour'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setInquiryType(t)}
                          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-md py-1.5 text-[12px] font-semibold transition-colors ${
                            inquiryType === t
                              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {t === 'Masked Message' ? (
                            <MessageSquareLock className="h-3.5 w-3.5" />
                          ) : (
                            <Calendar className="h-3.5 w-3.5" />
                          )}
                          {t}
                        </button>
                      ))}
                    </div>

                    {submitted ? (
                      <div className="rounded-xl border border-[#1f6d52]/30 bg-[#1f6d52]/10 p-4 text-center">
                        <CheckCircle2 className="mx-auto h-6 w-6 text-[#1f6d52]" />
                        <p className="mt-2 text-[13px] font-bold text-[var(--text-primary)]">
                          Sent Privately to {agency.name}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                          Track this conversation anytime inside your Vault.
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-3">
                        {inquiryType === 'Site Tour' && (
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-[var(--text-muted)]">
                              Preferred Visit Date
                            </label>
                            <input
                              type="date"
                              value={tourDate}
                              onChange={(e) => setTourDate(e.target.value)}
                              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[12px] font-medium outline-none focus:border-[var(--accent-brass)]"
                            />
                          </div>
                        )}
                        <textarea
                          rows={3}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-[12px] leading-relaxed outline-none focus:border-[var(--accent-brass)]"
                          required
                        />
                        <button
                          type="submit"
                          className="w-full cursor-pointer rounded-xl bg-[#0f1f1a] py-3 text-[13px] font-bold text-[#f7f6f2] transition-all hover:bg-[#1a332b] active:scale-[0.98] dark:bg-[#d8a962] dark:text-[#0b1210]"
                        >
                          {inquiryType === 'Site Tour'
                            ? 'Request Private Site Tour'
                            : 'Send Masked Inquiry'}
                        </button>
                      </form>
                    )}
                  </div>
                </div>

                {/* Nearby Landmarks */}
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                  <h4 className="text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--text-primary)]">
                    Nearby Anchors
                  </h4>
                  <div className="mt-3 space-y-2">
                    {property.nearbyAmenities.map((a) => (
                      <div key={a.label} className="flex items-center justify-between text-[12px]">
                        <span className="text-[var(--text-secondary)]">{a.label}</span>
                        <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                          {a.distance}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
