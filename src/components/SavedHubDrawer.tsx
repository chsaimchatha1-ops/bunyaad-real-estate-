import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Flag,
  Lock,
  MessageSquareLock,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { CurrencyCode, InquiryItem, Property } from '../types';
import { formatCurrency } from '../utils/format';

interface SavedHubDrawerProps {
  open: boolean;
  currency: CurrencyCode;
  savedProperties: Property[];
  inquiries: InquiryItem[];
  reportedProperties: Property[];
  onClose: () => void;
  onSelectProperty: (p: Property) => void;
  onRemoveSaved: (id: string) => void;
  onArchiveInquiry: (id: string) => void;
}

export function SavedHubDrawer({
  open,
  currency,
  savedProperties,
  inquiries,
  reportedProperties,
  onClose,
  onSelectProperty,
  onRemoveSaved,
  onArchiveInquiry,
}: SavedHubDrawerProps) {
  const [tab, setTab] = useState<'saved' | 'inquiries' | 'reports'>('saved');

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#07100d]/60 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-canvas)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-4">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-warm)]">
                  Buyer Control Center
                </p>
                <h2 className="font-editorial text-[26px] leading-none text-[var(--text-primary)]">
                  Your Vault
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-hairline)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1.5">
              {[
                { id: 'saved', label: `Saved (${savedProperties.length})`, icon: Bookmark },
                { id: 'inquiries', label: `Chats (${inquiries.length})`, icon: MessageSquareLock },
                { id: 'reports', label: `Flags (${reportedProperties.length})`, icon: Flag },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`cursor-pointer rounded-lg py-2 text-[11px] font-bold transition-colors ${
                    tab === item.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {tab === 'saved' &&
                (savedProperties.length === 0 ? (
                  <p className="py-16 text-center text-[13px] text-[var(--text-muted)]">
                    Bookmark any audited property to track price shifts here.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {savedProperties.map((p) => (
                      <div
                        key={p.id}
                        className="flex gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5"
                      >
                        <img
                          src={p.images[0]}
                          alt={p.title}
                          onClick={() => {
                            onClose();
                            onSelectProperty(p);
                          }}
                          className="h-20 w-24 shrink-0 cursor-pointer rounded-lg object-cover"
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectProperty(p);
                            }}
                            className="cursor-pointer truncate text-left text-[13px] font-bold text-[var(--text-primary)] hover:text-[var(--accent-warm)]"
                          >
                            {p.title}
                          </button>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {p.sector}, {p.city}
                          </p>
                          <div className="mt-auto flex items-center justify-between pt-1">
                            <span className="font-mono text-[12px] font-bold text-[var(--text-primary)] tabular-nums">
                              {formatCurrency(p.pricePkr, currency)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveSaved(p.id)}
                              className="cursor-pointer text-[var(--text-muted)] hover:text-[#c8643c]"
                              title="Remove bookmark"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}

              {tab === 'inquiries' &&
                (inquiries.length === 0 ? (
                  <p className="py-16 text-center text-[13px] text-[var(--text-muted)]">
                    No masked inquiries yet. Your phone number stays hidden until you choose to reveal it.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#1f6d52]/12 px-2 py-0.5 text-[10px] font-bold text-[#185c45] dark:text-[#6fd4ae]">
                            <Lock className="h-2.5 w-2.5" /> Masked · {inq.type}
                          </span>
                          <span className="font-mono text-[10px] text-[var(--text-muted)]">
                            {inq.createdAt}
                          </span>
                        </div>
                        <p className="mt-2 text-[13px] font-bold text-[var(--text-primary)]">
                          {inq.propertyTitle}
                        </p>
                        <p className="text-[11px] font-medium text-[var(--accent-warm)]">
                          To: {inq.agencyName}
                        </p>
                        <p className="mt-2 rounded-lg bg-[var(--bg-subtle)] p-2.5 text-[12px] text-[var(--text-secondary)]">
                          “{inq.message}”
                        </p>
                        <div className="mt-3 flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[var(--text-muted)]">
                            {inq.tourDate ? `Tour: ${inq.tourDate}` : 'Status: Active'}
                          </span>
                          <button
                            type="button"
                            onClick={() => onArchiveInquiry(inq.id)}
                            className="cursor-pointer font-semibold text-[#c8643c] hover:underline"
                          >
                            End & Block Calls
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}

              {tab === 'reports' &&
                (reportedProperties.length === 0 ? (
                  <p className="py-16 text-center text-[13px] text-[var(--text-muted)]">
                    Help keep Bunyaad spotless by flagging unavailable or mispriced listings.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reportedProperties.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-[#c8643c]/30 bg-[#c8643c]/5 p-3.5"
                      >
                        <p className="text-[13px] font-bold text-[var(--text-primary)]">{p.title}</p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {p.sector}, {p.city} · Queued for 24-hour audit verification
                        </p>
                      </div>
                    ))}
                  </div>
                ))}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
