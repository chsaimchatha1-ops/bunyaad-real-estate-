import {
  Building2,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Flag,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquareLock,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type {
  Agency,
  AreaGuide,
  CityName,
  CurrencyCode,
  FairValueStatus,
  InquiryItem,
  NewProject,
  Property,
  PropertyCategory,
  PurposeType,
} from '../types';
import { formatCurrency } from '../utils/format';
import { fileToCompressedDataUrl, type SiteConfig } from '../utils/siteConfig';

type AdminTab = 'overview' | 'properties' | 'projects' | 'agencies' | 'guides' | 'inquiries' | 'settings';

interface AdminPanelProps {
  open: boolean;
  initialTab?: AdminTab;
  initialEditPropertyId?: string | null;
  currency: CurrencyCode;
  properties: Property[];
  projects: NewProject[];
  agencies: Agency[];
  areaGuides: AreaGuide[];
  inquiries: InquiryItem[];
  reportedIds: string[];
  siteConfig: SiteConfig;
  adminUsername: string;
  onClose: () => void;
  onLogout: () => void;
  onSaveProperty: (prop: Property, isNew: boolean) => void;
  onDeleteProperty: (id: string) => void;
  onSaveProject: (project: NewProject, isNew: boolean) => void;
  onDeleteProject: (id: string) => void;
  onSaveAgency: (agency: Agency, isNew: boolean) => void;
  onDeleteAgency: (id: string) => void;
  onSaveGuide: (guide: AreaGuide, isNew: boolean) => void;
  onDeleteGuide: (id: string) => void;
  onUpdateInquiryStatus: (id: string, status: InquiryItem['status']) => void;
  onDeleteInquiry: (id: string) => void;
  onClearFlag: (propertyId: string) => void;
  onSaveSiteConfig: (cfg: SiteConfig) => void;
  onChangeCredentials: (newUsername: string, newPassword: string) => Promise<void>;
  onResetDefaults: () => void;
  onImportBackup: (json: string) => boolean;
}

const CITY_OPTIONS: Exclude<CityName, 'All Cities'>[] = [
  'Lahore',
  'Islamabad',
  'Karachi',
  'Rawalpindi',
  'Multan',
  'Faisalabad',
];

const CATEGORY_OPTIONS: PropertyCategory[] = ['House', 'Apartment', 'Penthouse', 'Plot', 'Commercial'];

function createEmptyProperty(defaultAgencyId: string): Property {
  return {
    id: `prop-${Date.now()}`,
    title: '',
    purpose: 'buy',
    category: 'House',
    city: 'Lahore',
    sector: '',
    address: '',
    pricePkr: 50000000,
    areaSqFt: 2250,
    beds: 4,
    baths: 5,
    parking: 2,
    yearBuilt: 2026,
    possession: 'Ready',
    fairValue: 'Fair Price',
    marketDeltaPct: 0,
    trustScore: 95,
    groupedAgentsCount: 1,
    primaryAgencyId: defaultAgencyId,
    images: ['/images/villa-2.jpg'],
    features: ['Solar Backup', 'Modern Finish'],
    nearbyAmenities: [{ label: 'Main Boulevard', distance: '3 min drive' }],
    coordinates: { x: 60, y: 42 },
    priceHistory: [
      { month: 'Jan', pricePerMarla: 48 },
      { month: 'Mar', pricePerMarla: 50 },
      { month: 'May', pricePerMarla: 51 },
      { month: 'Jul', pricePerMarla: 52 },
      { month: 'Sep', pricePerMarla: 54 },
      { month: 'Nov', pricePerMarla: 55 },
    ],
    audit: {
      ownershipDeed: true,
      geoPinned: true,
      photoTimestamped: true,
      duplicateCleaned: true,
      lastAudited: 'Just updated',
      auditorNote: 'Verified and published by Admin Desk.',
    },
    description: '',
    viewsThisWeek: 0,
    savedCount: 0,
    isFeatured: false,
    postedAt: 'Just now',
  };
}

export function AdminPanel({
  open,
  initialTab = 'overview',
  initialEditPropertyId = null,
  currency,
  properties,
  projects,
  agencies,
  areaGuides,
  inquiries,
  reportedIds,
  siteConfig,
  adminUsername,
  onLogout,
  onSaveProperty,
  onDeleteProperty,
  onSaveProject,
  onDeleteProject,
  onSaveAgency,
  onDeleteAgency,
  onSaveGuide,
  onDeleteGuide,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  onClearFlag,
  onSaveSiteConfig,
  onChangeCredentials,
  onResetDefaults,
  onImportBackup,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>(initialEditPropertyId ? 'properties' : initialTab);
  const [searchProp, setSearchProp] = useState('');

  // Property editor state
  const [editingProp, setEditingProp] = useState<Property | null>(() => {
    if (!initialEditPropertyId) return null;
    return properties.find((p) => p.id === initialEditPropertyId) ?? null;
  });
  const [isNewProp, setIsNewProp] = useState(false);
  const [featuresDraft, setFeaturesDraft] = useState('');
  const [imagesDraft, setImagesDraft] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialEditPropertyId) {
      const target = properties.find((p) => p.id === initialEditPropertyId);
      if (target) {
        setEditingProp({ ...target });
        setFeaturesDraft(target.features.join(', '));
        setImagesDraft(target.images.join('\n'));
        setIsNewProp(false);
        setTab('properties');
        return;
      }
    }
    setEditingProp(null);
    setTab(initialTab);
  }, [open, initialEditPropertyId, initialTab]);

  // Other CMS editors
  const [editingProject, setEditingProject] = useState<NewProject | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [editingAgency, setEditingAgency] = useState<Agency | null>(null);
  const [isNewAgency, setIsNewAgency] = useState(false);
  const [agencySpecDraft, setAgencySpecDraft] = useState('');
  const [editingGuide, setEditingGuide] = useState<AreaGuide | null>(null);
  const [isNewGuide, setIsNewGuide] = useState(false);

  // Site Config draft
  const [configDraft, setConfigDraft] = useState<SiteConfig>(siteConfig);
  const [newAdminUser, setNewAdminUser] = useState(adminUsername);
  const [newAdminPass, setNewAdminPass] = useState('');
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const beginEditProperty = (prop: Property) => {
    setEditingProp({ ...prop });
    setFeaturesDraft(prop.features.join(', '));
    setImagesDraft(prop.images.join('\n'));
    setIsNewProp(false);
    setTab('properties');
  };

  const beginNewProperty = () => {
    const fresh = createEmptyProperty(agencies[0]?.id ?? 'ag-1');
    setEditingProp(fresh);
    setFeaturesDraft(fresh.features.join(', '));
    setImagesDraft(fresh.images.join('\n'));
    setIsNewProp(true);
    setTab('properties');
  };

  const submitProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProp) return;
    const cleanedImages = imagesDraft
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanedFeatures = featuresDraft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSaveProperty(
      {
        ...editingProp,
        title: editingProp.title.trim() || `${editingProp.category} in ${editingProp.sector}`,
        images: cleanedImages.length > 0 ? cleanedImages : ['/images/villa-2.jpg'],
        features: cleanedFeatures.length > 0 ? cleanedFeatures : ['Verified'],
        audit: { ...editingProp.audit, lastAudited: 'Edited by Admin' },
      },
      isNewProp
    );
    setEditingProp(null);
  };

  const handleImageFileUpload = async (
    file: File,
    onDone: (dataUrl: string) => void
  ) => {
    setUploading(true);
    try {
      const url = await fileToCompressedDataUrl(file);
      onDone(url);
    } finally {
      setUploading(false);
    }
  };

  const exportBackup = () => {
    const payload = JSON.stringify(
      { properties, projects, agencies, areaGuides, siteConfig, exportedAt: new Date().toISOString() },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${siteConfig.brandName.toLowerCase().replace(/\s+/g, '-')}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'properties', label: 'Properties', icon: Home, badge: properties.length },
    { id: 'projects', label: 'New Projects', icon: Building2, badge: projects.length },
    { id: 'agencies', label: 'Agencies', icon: Users, badge: agencies.length },
    { id: 'guides', label: 'Area Guides', icon: MapPin, badge: areaGuides.length },
    { id: 'inquiries', label: 'Inquiries & Flags', icon: MessageSquareLock, badge: inquiries.length + reportedIds.length },
    { id: 'settings', label: 'Branding & Auth', icon: Settings },
  ];

  const filteredProps = properties.filter((p) => {
    const q = searchProp.trim().toLowerCase();
    if (!q) return true;
    return `${p.title} ${p.city} ${p.sector} ${p.category}`.toLowerCase().includes(q);
  });

  // Ensure initialEditPropertyId opens cleanly on first render
  const effectiveProp =
    editingProp ?? (initialEditPropertyId && tab === 'properties' ? null : null);
  void effectiveProp;

  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--bg-canvas)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/10 bg-[#0f1f1a] px-5 py-3.5 text-[#f7f6f2]">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#d8a962] text-[#091310]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d8a962]">
              {siteConfig.brandName} · Private Admin CMS
            </p>
            <p className="text-[13px] font-semibold text-white">
              Signed in as <span className="font-mono text-[#e6c48a]">{adminUsername}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-[12px] font-semibold text-[#f7f6f2] transition-colors hover:border-[#d8a962] hover:text-[#e6c48a]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">View Client Site</span>
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#c8643c]/50 bg-[#c8643c]/15 px-3 py-1.5 text-[12px] font-semibold text-[#f7f6f2] hover:bg-[#c8643c]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Lock & Logout</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
            {/* Sidebar Navigation */}
            <aside className="flex shrink-0 gap-1 overflow-x-auto border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5 md:w-56 md:flex-col md:border-b-0 md:border-r md:p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      if (item.id === 'settings') setConfigDraft(siteConfig);
                    }}
                    className={`flex shrink-0 cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[12px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#0f1f1a] text-white dark:bg-[#d8a962] dark:text-[#0b1210]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                          active ? 'bg-white/20 text-white dark:bg-black/15 dark:text-[#0b1210]' : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </aside>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              {/* OVERVIEW */}
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-editorial text-[34px] leading-none text-[var(--text-primary)]">
                      Complete Site Control Center
                    </h2>
                    <p className="mt-1.5 text-[13px] text-[var(--text-secondary)]">
                      Har property, project, agency, area guide, headline, image, aur password yahin se edit karein. Tamam changes foran website par save aur apply hoti hain.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    {[
                      { label: 'Properties', val: properties.length, tab: 'properties' as AdminTab },
                      { label: 'Projects', val: projects.length, tab: 'projects' as AdminTab },
                      { label: 'Agencies', val: agencies.length, tab: 'agencies' as AdminTab },
                      { label: 'Area Guides', val: areaGuides.length, tab: 'guides' as AdminTab },
                      { label: 'Inquiries', val: inquiries.length, tab: 'inquiries' as AdminTab },
                      { label: 'Flags', val: reportedIds.length, tab: 'inquiries' as AdminTab },
                    ].map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => setTab(s.tab)}
                        className="cursor-pointer rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-left transition-all hover:border-[var(--accent-brass)]"
                      >
                        <p className="text-[11px] font-semibold text-[var(--text-muted)]">{s.label}</p>
                        <p className="mt-1 font-editorial text-[32px] leading-none text-[var(--text-primary)] tabular-nums">
                          {s.val}
                        </p>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                      <h3 className="text-[14px] font-bold text-[var(--text-primary)]">Quick Actions</h3>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={beginNewProperty}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#c8643c] px-4 py-2 text-[12px] font-bold text-white hover:bg-[#b25430]"
                        >
                          <Plus className="h-4 w-4" /> Add New Property
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfigDraft(siteConfig);
                            setTab('settings');
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-[12px] font-semibold hover:border-[var(--accent-brass)]"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit Website Name & Hero
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                      <h3 className="text-[14px] font-bold text-[var(--text-primary)]">Backup & Recovery</h3>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={exportBackup}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3.5 py-2 text-[12px] font-semibold hover:border-[var(--accent-brass)]"
                        >
                          <Download className="h-3.5 w-3.5" /> Export JSON
                        </button>
                        <button
                          type="button"
                          onClick={() => importInputRef.current?.click()}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3.5 py-2 text-[12px] font-semibold hover:border-[var(--accent-brass)]"
                        >
                          <Upload className="h-3.5 w-3.5" /> Import JSON
                        </button>
                        <input
                          ref={importInputRef}
                          type="file"
                          accept="application/json"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const r = new FileReader();
                            r.onload = () => {
                              const ok = onImportBackup(String(r.result));
                              setSettingsMsg(ok ? 'Backup imported successfully!' : 'Invalid backup file.');
                            };
                            r.readAsText(f);
                            e.target.value = '';
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Reset ALL listings, projects, agencies, and branding back to default demo data?')) {
                              onResetDefaults();
                            }
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#c8643c]/40 px-3.5 py-2 text-[12px] font-semibold text-[#c8643c] hover:bg-[#c8643c]/10"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PROPERTIES CMS */}
              {tab === 'properties' && (
                <div>
                  {editingProp ? (
                    <form onSubmit={submitProperty} className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                        <div>
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-warm)]">
                            {isNewProp ? 'New Property' : `Editing ID: ${editingProp.id}`}
                          </p>
                          <h2 className="font-editorial text-[30px] leading-none text-[var(--text-primary)]">
                            {isNewProp ? 'Add Property' : 'Edit Property Information'}
                          </h2>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingProp(null)}
                            className="cursor-pointer rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-[12px] font-semibold"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0f1f1a] px-5 py-2 text-[12px] font-bold text-white dark:bg-[#d8a962] dark:text-[#0b1210]"
                          >
                            <Save className="h-3.5 w-3.5" /> Save Changes
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="md:col-span-2">
                          <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Headline / Title</label>
                          <input
                            type="text"
                            required
                            value={editingProp.title}
                            onChange={(e) => setEditingProp({ ...editingProp, title: e.target.value })}
                            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[13px] font-medium outline-none focus:border-[var(--accent-brass)]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Purpose</label>
                          <select
                            value={editingProp.purpose}
                            onChange={(e) => setEditingProp({ ...editingProp, purpose: e.target.value as PurposeType })}
                            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[13px] font-semibold outline-none"
                          >
                            <option value="buy">For Sale (Buy)</option>
                            <option value="rent">For Rent</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Category</label>
                          <select
                            value={editingProp.category}
                            onChange={(e) => setEditingProp({ ...editingProp, category: e.target.value as PropertyCategory })}
                            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[13px] font-semibold outline-none"
                          >
                            {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">City</label>
                          <select
                            value={editingProp.city}
                            onChange={(e) => setEditingProp({ ...editingProp, city: e.target.value as Exclude<CityName, 'All Cities'> })}
                            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[13px] font-semibold outline-none"
                          >
                            {CITY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Sector / Society</label>
                          <input
                            type="text"
                            required
                            value={editingProp.sector}
                            onChange={(e) => setEditingProp({ ...editingProp, sector: e.target.value })}
                            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[13px] outline-none focus:border-[var(--accent-brass)]"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Full Address</label>
                          <input
                            type="text"
                            value={editingProp.address}
                            onChange={(e) => setEditingProp({ ...editingProp, address: e.target.value })}
                            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[13px] outline-none focus:border-[var(--accent-brass)]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">
                            Price in PKR (raw number, e.g. 56000000 = 5.6 Cr)
                          </label>
                          <input
                            type="number"
                            required
                            min={1000}
                            value={editingProp.pricePkr}
                            onChange={(e) => setEditingProp({ ...editingProp, pricePkr: Number(e.target.value) })}
                            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono text-[13px] font-bold outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">
                            Area in Sq. Ft (e.g. 2250 = 10 Marla Lahore, 4500 = 1 Kanal)
                          </label>
                          <input
                            type="number"
                            required
                            min={100}
                            value={editingProp.areaSqFt}
                            onChange={(e) => setEditingProp({ ...editingProp, areaSqFt: Number(e.target.value) })}
                            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono text-[13px] font-bold outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Beds</label>
                            <input
                              type="number"
                              min={0}
                              value={editingProp.beds ?? 0}
                              onChange={(e) => setEditingProp({ ...editingProp, beds: Number(e.target.value) })}
                              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono text-[13px]"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Baths</label>
                            <input
                              type="number"
                              min={0}
                              value={editingProp.baths ?? 0}
                              onChange={(e) => setEditingProp({ ...editingProp, baths: Number(e.target.value) })}
                              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono text-[13px]"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Trust Score</label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={editingProp.trustScore}
                              onChange={(e) => setEditingProp({ ...editingProp, trustScore: Math.min(100, Math.max(0, Number(e.target.value))) })}
                              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono text-[13px]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Fair Value Tag</label>
                            <select
                              value={editingProp.fairValue}
                              onChange={(e) => setEditingProp({ ...editingProp, fairValue: e.target.value as FairValueStatus })}
                              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-semibold"
                            >
                              <option value="Below Market">Below Market</option>
                              <option value="Fair Price">Fair Price</option>
                              <option value="Above Market">Above Market</option>
                            </select>
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Possession</label>
                            <select
                              value={editingProp.possession}
                              onChange={(e) => setEditingProp({ ...editingProp, possession: e.target.value as Property['possession'] })}
                              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-semibold"
                            >
                              <option value="Ready">Ready</option>
                              <option value="Under Construction">Under Construction</option>
                              <option value="Plot Possession">Plot Possession</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Assigned Agency</label>
                          <select
                            value={editingProp.primaryAgencyId}
                            onChange={(e) => setEditingProp({ ...editingProp, primaryAgencyId: e.target.value })}
                            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[13px] font-semibold"
                          >
                            {agencies.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.name} ({a.city})
                              </option>
                            ))}
                          </select>
                        </div>

                        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5">
                          <input
                            type="checkbox"
                            checked={Boolean(editingProp.isFeatured)}
                            onChange={(e) => setEditingProp({ ...editingProp, isFeatured: e.target.checked })}
                            className="h-4 w-4 accent-[#c8643c]"
                          />
                          <span className="text-[12px] font-bold text-[var(--text-primary)]">
                            Feature at top of exchange
                          </span>
                        </label>

                        <div className="md:col-span-2">
                          <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Description</label>
                          <textarea
                            rows={3}
                            value={editingProp.description}
                            onChange={(e) => setEditingProp({ ...editingProp, description: e.target.value })}
                            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-[13px] outline-none focus:border-[var(--accent-brass)]"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">
                            Features (comma separated)
                          </label>
                          <input
                            type="text"
                            value={featuresDraft}
                            onChange={(e) => setFeaturesDraft(e.target.value)}
                            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-[13px]"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <div className="mb-1 flex items-center justify-between">
                            <label className="text-[11px] font-bold text-[var(--text-muted)]">
                              Images (one URL per line, or upload from computer)
                            </label>
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[var(--accent-warm)]/12 px-2.5 py-1 text-[11px] font-bold text-[var(--accent-warm)] hover:bg-[var(--accent-warm)]/20">
                              <Upload className="h-3 w-3" />
                              {uploading ? 'Compressing…' : 'Upload Photo'}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  void handleImageFileUpload(f, (dataUrl) => {
                                    setImagesDraft((prev) => (prev.trim() ? `${dataUrl}\n${prev}` : dataUrl));
                                  });
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                          <textarea
                            rows={2}
                            value={imagesDraft}
                            onChange={(e) => setImagesDraft(e.target.value)}
                            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 font-mono text-[11px]"
                          />
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="relative w-full max-w-xs">
                          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                          <input
                            type="text"
                            value={searchProp}
                            onChange={(e) => setSearchProp(e.target.value)}
                            placeholder="Search property to edit…"
                            className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-9 pr-3 text-[12px] outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={beginNewProperty}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#c8643c] px-4 py-2.5 text-[12px] font-bold text-white hover:bg-[#b25430]"
                        >
                          <Plus className="h-4 w-4" /> Add New Property
                        </button>
                      </div>

                      <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                        <table className="w-full min-w-[660px] text-left text-[12px]">
                          <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                            <tr>
                              <th className="p-3">Property</th>
                              <th className="p-3">City / Sector</th>
                              <th className="p-3">Price</th>
                              <th className="p-3">Trust</th>
                              <th className="p-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-hairline)]">
                            {filteredProps.map((prop) => (
                              <tr key={prop.id} className="hover:bg-[var(--bg-subtle)]/40">
                                <td className="p-3">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={prop.images[0]}
                                      alt=""
                                      className="h-11 w-14 shrink-0 rounded-lg object-cover"
                                    />
                                    <div className="min-w-0">
                                      <p className="flex items-center gap-1 truncate font-bold text-[var(--text-primary)] max-w-[240px]">
                                        {prop.isFeatured && <Star className="h-3 w-3 shrink-0 fill-[#d8a962] text-[#d8a962]" />}
                                        {prop.title}
                                      </p>
                                      <p className="text-[11px] uppercase text-[var(--text-muted)]">
                                        {prop.purpose} · {prop.category}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3 text-[var(--text-secondary)]">
                                  {prop.sector}, <span className="font-semibold text-[var(--text-primary)]">{prop.city}</span>
                                </td>
                                <td className="p-3 font-mono font-bold text-[var(--text-primary)] tabular-nums">
                                  {formatCurrency(prop.pricePkr, currency)}
                                </td>
                                <td className="p-3 font-mono font-semibold text-[#1f6d52]">
                                  {prop.trustScore}
                                </td>
                                <td className="p-3">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => beginEditProperty(prop)}
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-2.5 py-1.5 text-[11px] font-bold hover:border-[#b88a44]"
                                    >
                                      <Pencil className="h-3 w-3" /> Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onSaveProperty(
                                          { ...prop, id: `prop-${Date.now()}`, title: `${prop.title} (Copy)`, postedAt: 'Just now' },
                                          true
                                        )
                                      }
                                      title="Duplicate"
                                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-hairline)] hover:border-[#b88a44]"
                                    >
                                      <Copy className="h-3 w-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (window.confirm(`Delete "${prop.title}"?`)) onDeleteProperty(prop.id);
                                      }}
                                      title="Delete"
                                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[#c8643c] hover:bg-[#c8643c]/10"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* NEW PROJECTS CMS */}
              {tab === 'projects' && (
                <div className="space-y-4">
                  {editingProject ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        onSaveProject(editingProject, isNewProject);
                        setEditingProject(null);
                      }}
                      className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-editorial text-[26px]">
                          {isNewProject ? 'Add Project' : 'Edit Project'}
                        </h3>
                        <button type="button" onClick={() => setEditingProject(null)} className="cursor-pointer text-[12px] font-semibold">
                          Cancel
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input placeholder="Project Name" required value={editingProject.name} onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px]" />
                        <input placeholder="Developer" required value={editingProject.developer} onChange={(e) => setEditingProject({ ...editingProject, developer: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px]" />
                        <select value={editingProject.city} onChange={(e) => setEditingProject({ ...editingProject, city: e.target.value as Exclude<CityName, 'All Cities'> })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px] font-semibold">
                          {CITY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <input placeholder="Location" value={editingProject.location} onChange={(e) => setEditingProject({ ...editingProject, location: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px]" />
                        <input type="number" placeholder="Starting Price PKR" value={editingProject.startingPricePkr} onChange={(e) => setEditingProject({ ...editingProject, startingPricePkr: Number(e.target.value) })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[13px]" />
                        <input type="number" placeholder="Monthly Plan PKR" value={editingProject.installmentMonthlyPkr} onChange={(e) => setEditingProject({ ...editingProject, installmentMonthlyPkr: Number(e.target.value) })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[13px]" />
                        <input placeholder="Completion (e.g. Q4 2027)" value={editingProject.completion} onChange={(e) => setEditingProject({ ...editingProject, completion: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px]" />
                        <input placeholder="Badge (e.g. NOC Verified)" value={editingProject.badge} onChange={(e) => setEditingProject({ ...editingProject, badge: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px]" />
                        <input placeholder="Image URL" value={editingProject.image} onChange={(e) => setEditingProject({ ...editingProject, image: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[11px] sm:col-span-2" />
                        <textarea rows={2} placeholder="Description" value={editingProject.description} onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-[13px] sm:col-span-2" />
                      </div>
                      <button type="submit" className="cursor-pointer rounded-lg bg-[#0f1f1a] px-5 py-2.5 text-[12px] font-bold text-white dark:bg-[#d8a962] dark:text-[#0b1210]">
                        Save Project
                      </button>
                    </form>
                  ) : (
                    <>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProject({
                              id: `prj-${Date.now()}`,
                              name: '',
                              developer: '',
                              city: 'Lahore',
                              location: '',
                              startingPricePkr: 35000000,
                              installmentMonthlyPkr: 450000,
                              completion: 'Q4 2028',
                              unitsAvailable: 12,
                              projectedYieldPct: 8.5,
                              categories: ['Apartments'],
                              image: '/images/tower-1.jpg',
                              badge: 'NOC Verified',
                              description: '',
                            });
                            setIsNewProject(true);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#c8643c] px-4 py-2 text-[12px] font-bold text-white"
                        >
                          <Plus className="h-4 w-4" /> Add New Project
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {projects.map((p) => (
                          <div key={p.id} className="flex gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
                            <img src={p.image} alt="" className="h-20 w-24 shrink-0 rounded-xl object-cover" />
                            <div className="flex min-w-0 flex-1 flex-col">
                              <p className="truncate font-bold text-[var(--text-primary)]">{p.name}</p>
                              <p className="text-[11px] text-[var(--text-muted)]">{p.city} · {p.completion}</p>
                              <div className="mt-auto flex items-center justify-between pt-2">
                                <span className="font-mono text-[12px] font-bold">{formatCurrency(p.startingPricePkr, currency)}</span>
                                <div className="flex gap-1.5">
                                  <button type="button" onClick={() => { setEditingProject({ ...p }); setIsNewProject(false); }} className="cursor-pointer rounded-md border border-[var(--border-hairline)] px-2 py-1 text-[11px] font-bold">Edit</button>
                                  <button type="button" onClick={() => onDeleteProject(p.id)} className="cursor-pointer rounded-md border border-[var(--border-hairline)] p-1 text-[#c8643c]"><Trash2 className="h-3.5 w-3.5" /></button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* AGENCIES CMS */}
              {tab === 'agencies' && (
                <div className="space-y-4">
                  {editingAgency ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        onSaveAgency(
                          { ...editingAgency, specialties: agencySpecDraft.split(',').map((s) => s.trim()).filter(Boolean) },
                          isNewAgency
                        );
                        setEditingAgency(null);
                      }}
                      className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-editorial text-[26px]">{isNewAgency ? 'Add Agency' : 'Edit Agency'}</h3>
                        <button type="button" onClick={() => setEditingAgency(null)} className="cursor-pointer text-[12px] font-semibold">Cancel</button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input placeholder="Agency Name" required value={editingAgency.name} onChange={(e) => setEditingAgency({ ...editingAgency, name: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px]" />
                        <select value={editingAgency.city} onChange={(e) => setEditingAgency({ ...editingAgency, city: e.target.value as Exclude<CityName, 'All Cities'> })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px] font-semibold">
                          {CITY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <select value={editingAgency.tier} onChange={(e) => setEditingAgency({ ...editingAgency, tier: e.target.value as Agency['tier'] })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px] font-semibold">
                          <option value="Founding Partner">Founding Partner</option>
                          <option value="Verified Premier">Verified Premier</option>
                          <option value="Certified Desk">Certified Desk</option>
                        </select>
                        <input placeholder="Response Time (e.g. 12 min)" value={editingAgency.responseTime} onChange={(e) => setEditingAgency({ ...editingAgency, responseTime: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px]" />
                        <input type="number" max={100} min={0} placeholder="Trust Score" value={editingAgency.trustScore} onChange={(e) => setEditingAgency({ ...editingAgency, trustScore: Number(e.target.value) })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[13px]" />
                        <input placeholder="Initials (2 letters)" maxLength={2} value={editingAgency.initials} onChange={(e) => setEditingAgency({ ...editingAgency, initials: e.target.value.toUpperCase() })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[13px]" />
                        <input placeholder="Specialties (comma separated)" value={agencySpecDraft} onChange={(e) => setAgencySpecDraft(e.target.value)} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px] sm:col-span-2" />
                      </div>
                      <button type="submit" className="cursor-pointer rounded-lg bg-[#0f1f1a] px-5 py-2.5 text-[12px] font-bold text-white dark:bg-[#d8a962] dark:text-[#0b1210]">Save Agency</button>
                    </form>
                  ) : (
                    <>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const fresh: Agency = {
                              id: `ag-${Date.now()}`,
                              name: '',
                              tier: 'Certified Desk',
                              city: 'Lahore',
                              trustScore: 94,
                              responseTime: '15 min',
                              activeListings: 10,
                              fakeReportsCount: 0,
                              specialties: ['Residential', 'Plots'],
                              initials: 'PD',
                              accent: '#1f6d52',
                              yearsActive: 5,
                            };
                            setEditingAgency(fresh);
                            setAgencySpecDraft(fresh.specialties.join(', '));
                            setIsNewAgency(true);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#c8643c] px-4 py-2 text-[12px] font-bold text-white"
                        >
                          <Plus className="h-4 w-4" /> Add Agency
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {agencies.map((a) => (
                          <div key={a.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                            <div className="flex items-center gap-3 min-w-0">
                              <div style={{ backgroundColor: a.accent }} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[13px] font-bold text-white">{a.initials}</div>
                              <div className="min-w-0">
                                <p className="truncate font-bold text-[var(--text-primary)]">{a.name}</p>
                                <p className="text-[11px] text-[var(--text-muted)]">{a.tier} · {a.city} · Trust {a.trustScore}</p>
                              </div>
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              <button type="button" onClick={() => { setEditingAgency({ ...a }); setAgencySpecDraft(a.specialties.join(', ')); setIsNewAgency(false); }} className="cursor-pointer rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] font-bold">Edit</button>
                              <button type="button" onClick={() => onDeleteAgency(a.id)} className="cursor-pointer rounded-md border border-[var(--border-hairline)] p-1 text-[#c8643c]"><Trash2 className="h-3.5 w-3.5" /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* AREA GUIDES CMS */}
              {tab === 'guides' && (
                <div className="space-y-4">
                  {editingGuide ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        onSaveGuide(editingGuide, isNewGuide);
                        setEditingGuide(null);
                      }}
                      className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-editorial text-[26px]">{isNewGuide ? 'Add Area Guide' : 'Edit Area Guide'}</h3>
                        <button type="button" onClick={() => setEditingGuide(null)} className="cursor-pointer text-[12px] font-semibold">Cancel</button>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input placeholder="Area Name" required value={editingGuide.name} onChange={(e) => setEditingGuide({ ...editingGuide, name: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px]" />
                        <select value={editingGuide.city} onChange={(e) => setEditingGuide({ ...editingGuide, city: e.target.value as Exclude<CityName, 'All Cities'> })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px] font-semibold">
                          {CITY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <input type="number" step="0.1" placeholder="Avg Price/Marla (Lakhs)" value={editingGuide.avgPricePerMarlaLakhs} onChange={(e) => setEditingGuide({ ...editingGuide, avgPricePerMarlaLakhs: Number(e.target.value) })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[13px]" />
                        <input type="number" step="0.1" placeholder="YoY Growth %" value={editingGuide.yoyGrowthPct} onChange={(e) => setEditingGuide({ ...editingGuide, yoyGrowthPct: Number(e.target.value) })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[13px]" />
                        <input placeholder="Image URL" value={editingGuide.image} onChange={(e) => setEditingGuide({ ...editingGuide, image: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[11px] sm:col-span-2" />
                        <textarea rows={2} placeholder="Summary" value={editingGuide.summary} onChange={(e) => setEditingGuide({ ...editingGuide, summary: e.target.value })} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-[13px] sm:col-span-2" />
                      </div>
                      <button type="submit" className="cursor-pointer rounded-lg bg-[#0f1f1a] px-5 py-2.5 text-[12px] font-bold text-white dark:bg-[#d8a962] dark:text-[#0b1210]">Save Area Guide</button>
                    </form>
                  ) : (
                    <>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingGuide({
                              id: `guide-${Date.now()}`,
                              name: '',
                              city: 'Lahore',
                              avgPricePerMarlaLakhs: 45,
                              yoyGrowthPct: 9.5,
                              livabilityScore: 92,
                              schoolsCount: 10,
                              parksCount: 14,
                              summary: '',
                              image: '/images/society-aerial.jpg',
                              demandLevel: 'High',
                            });
                            setIsNewGuide(true);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#c8643c] px-4 py-2 text-[12px] font-bold text-white"
                        >
                          <Plus className="h-4 w-4" /> Add Area Guide
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {areaGuides.map((g) => (
                          <div key={g.id} className="flex items-center gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
                            <img src={g.image} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-bold text-[var(--text-primary)]">{g.name}</p>
                              <p className="text-[11px] text-[var(--text-muted)]">{g.city} · PKR {g.avgPricePerMarlaLakhs}L/M · +{g.yoyGrowthPct}%</p>
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              <button type="button" onClick={() => { setEditingGuide({ ...g }); setIsNewGuide(false); }} className="cursor-pointer rounded-md border border-[var(--border-hairline)] px-2 py-1 text-[11px] font-bold">Edit</button>
                              <button type="button" onClick={() => onDeleteGuide(g.id)} className="cursor-pointer rounded-md border border-[var(--border-hairline)] p-1 text-[#c8643c]"><Trash2 className="h-3.5 w-3.5" /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* INQUIRIES & FLAGS */}
              {tab === 'inquiries' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-[15px] font-bold text-[var(--text-primary)]">Buyer Inquiries ({inquiries.length})</h3>
                    {inquiries.length === 0 ? (
                      <p className="mt-2 rounded-xl border border-dashed border-[var(--border-hairline)] p-6 text-center text-[13px] text-[var(--text-muted)]">No inquiries yet.</p>
                    ) : (
                      <div className="mt-3 space-y-3">
                        {inquiries.map((inq) => (
                          <div key={inq.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-[var(--text-primary)]">{inq.propertyTitle}</p>
                              <p className="text-[11px] text-[var(--accent-warm)]">{inq.type} · {inq.agencyName} {inq.tourDate ? `· Tour: ${inq.tourDate}` : ''}</p>
                              <p className="mt-1 text-[12px] text-[var(--text-secondary)]">“{inq.message}”</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <select
                                value={inq.status}
                                onChange={(e) => onUpdateInquiryStatus(inq.id, e.target.value as InquiryItem['status'])}
                                className="h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 text-[11px] font-semibold"
                              >
                                <option value="Active">Active</option>
                                <option value="Tour Confirmed">Tour Confirmed</option>
                                <option value="Archived">Archived</option>
                              </select>
                              <button type="button" onClick={() => onDeleteInquiry(inq.id)} className="cursor-pointer rounded-lg border border-[var(--border-hairline)] p-1.5 text-[#c8643c]">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-[var(--text-primary)]">
                      <Flag className="h-4 w-4 text-[#c8643c]" /> Reported Listings ({reportedIds.length})
                    </h3>
                    {reportedIds.length === 0 ? (
                      <p className="mt-2 rounded-xl border border-dashed border-[var(--border-hairline)] p-6 text-center text-[13px] text-[var(--text-muted)]">Zero flagged listings right now.</p>
                    ) : (
                      <div className="mt-3 space-y-2.5">
                        {reportedIds.map((rid) => {
                          const p = properties.find((x) => x.id === rid);
                          return (
                            <div key={rid} className="flex items-center justify-between gap-3 rounded-xl border border-[#c8643c]/30 bg-[#c8643c]/5 p-3.5">
                              <p className="text-[13px] font-semibold">{p ? p.title : rid}</p>
                              <div className="flex gap-2">
                                {p && (
                                  <button type="button" onClick={() => beginEditProperty(p)} className="cursor-pointer rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-bold">
                                    Edit
                                  </button>
                                )}
                                <button type="button" onClick={() => onClearFlag(rid)} className="cursor-pointer rounded-md bg-[#1f6d52] px-2.5 py-1 text-[11px] font-bold text-white">
                                  Resolve Flag
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* BRANDING, HERO & ADMIN SECURITY */}
              {tab === 'settings' && (
                <div className="space-y-6">
                  {settingsMsg && (
                    <div className="flex items-center gap-2 rounded-xl bg-[#1f6d52]/12 px-4 py-3 text-[12px] font-bold text-[#185c45] dark:text-[#6fd4ae]">
                      <CheckCircle2 className="h-4 w-4" /> {settingsMsg}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onSaveSiteConfig(configDraft);
                      setSettingsMsg('Website branding & hero updated live!');
                    }}
                    className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
                  >
                    <h3 className="font-editorial text-[26px] text-[var(--text-primary)]">Website Branding & Hero</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Website Name</label>
                        <input value={configDraft.brandName} onChange={(e) => setConfigDraft({ ...configDraft, brandName: e.target.value })} className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px] font-bold" />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Brand Tagline</label>
                        <input value={configDraft.brandTagline} onChange={(e) => setConfigDraft({ ...configDraft, brandTagline: e.target.value })} className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px]" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Hero Headline (Prefix · Italic Accent · Suffix)</label>
                        <div className="grid grid-cols-3 gap-2">
                          <input value={configDraft.heroHeadlinePrefix} onChange={(e) => setConfigDraft({ ...configDraft, heroHeadlinePrefix: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[12px]" />
                          <input value={configDraft.heroHeadlineAccent} onChange={(e) => setConfigDraft({ ...configDraft, heroHeadlineAccent: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[12px] italic" />
                          <input value={configDraft.heroHeadlineSuffix} onChange={(e) => setConfigDraft({ ...configDraft, heroHeadlineSuffix: e.target.value })} className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[12px]" />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Hero Subtitle</label>
                        <textarea rows={2} value={configDraft.heroSubtitle} onChange={(e) => setConfigDraft({ ...configDraft, heroSubtitle: e.target.value })} className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-[12px]" />
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mb-1 flex items-center justify-between">
                          <label className="text-[11px] font-bold text-[var(--text-muted)]">Hero Background Image</label>
                          <label className="inline-flex cursor-pointer items-center gap-1 rounded bg-[var(--accent-warm)]/12 px-2 py-0.5 text-[11px] font-bold text-[var(--accent-warm)]">
                            <Upload className="h-3 w-3" /> Upload Image
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                void handleImageFileUpload(f, (dataUrl) => setConfigDraft({ ...configDraft, heroImage: dataUrl }));
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>
                        <input value={configDraft.heroImage} onChange={(e) => setConfigDraft({ ...configDraft, heroImage: e.target.value })} className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[11px]" />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Contact Phone / WhatsApp</label>
                        <input value={configDraft.contactPhone} onChange={(e) => setConfigDraft({ ...configDraft, contactPhone: e.target.value })} className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[12px]" />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Contact Email</label>
                        <input value={configDraft.contactEmail} onChange={(e) => setConfigDraft({ ...configDraft, contactEmail: e.target.value })} className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-[12px]" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Footer Description</label>
                        <textarea rows={2} value={configDraft.footerDescription} onChange={(e) => setConfigDraft({ ...configDraft, footerDescription: e.target.value })} className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-[12px]" />
                      </div>
                    </div>
                    <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0f1f1a] px-5 py-2.5 text-[12px] font-bold text-white dark:bg-[#d8a962] dark:text-[#0b1210]">
                      <Save className="h-3.5 w-3.5" /> Save Site Branding
                    </button>
                  </form>

                  {/* Admin Password Form */}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (newAdminPass.length < 6) {
                        setSettingsMsg('Password must be at least 6 characters.');
                        return;
                      }
                      await onChangeCredentials(newAdminUser.trim() || adminUsername, newAdminPass);
                      setNewAdminPass('');
                      setSettingsMsg('Admin login credentials updated & hashed!');
                    }}
                    className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
                  >
                    <h3 className="font-editorial text-[26px] text-[var(--text-primary)]">Admin Credentials</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">Admin Username / Email</label>
                        <input value={newAdminUser} onChange={(e) => setNewAdminUser(e.target.value)} required className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px]" />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)]">New Password (min 6 chars)</label>
                        <input type="password" value={newAdminPass} onChange={(e) => setNewAdminPass(e.target.value)} required placeholder="Enter new strong password" className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-[13px]" />
                      </div>
                    </div>
                    <button type="submit" className="cursor-pointer rounded-xl bg-[#c8643c] px-5 py-2.5 text-[12px] font-bold text-white hover:bg-[#b25430]">
                      Update Admin Login
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
  );
}
