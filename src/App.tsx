import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { AdminPortalPage } from './components/AdminPortalPage';
import { AgenciesSection } from './components/AgenciesSection';
import { CompareDrawer } from './components/CompareDrawer';
import { ExploreSection } from './components/ExploreSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MarketIndexSection } from './components/MarketIndexSection';
import { Navbar } from './components/Navbar';
import { NewProjectsSection } from './components/NewProjectsSection';
import { PlotFinderModal } from './components/PlotFinderModal';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { SavedHubDrawer } from './components/SavedHubDrawer';
import { ToolsStudio } from './components/ToolsStudio';
import {
  AGENCIES,
  AREA_GUIDES,
  INITIAL_PROPERTIES,
  NEW_PROJECTS,
} from './data/mockData';
import type {
  Agency,
  AreaGuide,
  AreaUnit,
  CityName,
  CurrencyCode,
  InquiryItem,
  NewProject,
  PlotItem,
  Property,
  PropertyCategory,
  PurposeType,
} from './types';
import {
  DEFAULT_ADMIN_PASSWORD,
  DEFAULT_ADMIN_USERNAME,
  DEFAULT_SITE_CONFIG,
  hashPassword,
  type AdminAuthRecord,
  type SiteConfig,
} from './utils/siteConfig';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function isAdminPath(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin';
}

export function App() {
  // Route separation: "/" = pure client site, "/admin" = private Admin Portal
  const [onAdminRoute, setOnAdminRoute] = useState<boolean>(() => isAdminPath());

  useEffect(() => {
    const onPop = () => setOnAdminRoute(isAdminPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // CMS-Managed Collections (Admin-Only Editable, Persisted in localStorage)
  const [properties, setProperties] = useState<Property[]>(() =>
    readStorage<Property[]>('bunyaad_cms_properties', INITIAL_PROPERTIES)
  );
  const [projects, setProjects] = useState<NewProject[]>(() =>
    readStorage<NewProject[]>('bunyaad_cms_projects', NEW_PROJECTS)
  );
  const [agencies, setAgencies] = useState<Agency[]>(() =>
    readStorage<Agency[]>('bunyaad_cms_agencies', AGENCIES)
  );
  const [areaGuides, setAreaGuides] = useState<AreaGuide[]>(() =>
    readStorage<AreaGuide[]>('bunyaad_cms_guides', AREA_GUIDES)
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() =>
    readStorage<SiteConfig>('bunyaad_cms_siteconfig', DEFAULT_SITE_CONFIG)
  );

  // Admin Authentication State
  const [adminAuth, setAdminAuth] = useState<AdminAuthRecord | null>(() =>
    readStorage<AdminAuthRecord | null>('bunyaad_admin_auth', null)
  );
  const [isAdmin, setIsAdmin] = useState<boolean>(
    () => sessionStorage.getItem('bunyaad_admin_session') === 'active'
  );

  // Client Preferences
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    readStorage<CurrencyCode>('bunyaad_currency', 'PKR')
  );
  const [areaUnit, setAreaUnit] = useState<AreaUnit>(() =>
    readStorage<AreaUnit>('bunyaad_unit', 'marla')
  );
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    readStorage<boolean>('bunyaad_dark', false)
  );

  // Client Filters
  const [purpose, setPurpose] = useState<PurposeType>('buy');
  const [city, setCity] = useState<CityName>('All Cities');
  const [category, setCategory] = useState<PropertyCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [minTrust, setMinTrust] = useState(85);
  const [belowMarketOnly, setBelowMarketOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'recommended' | 'price_asc' | 'price_desc' | 'trust'>(
    'recommended'
  );

  // Client User State
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage<string[]>('bunyaad_saved', ['prop-1', 'prop-3'])
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [reportedIds, setReportedIds] = useState<string[]>(() =>
    readStorage<string[]>('bunyaad_reported', [])
  );
  const [inquiries, setInquiries] = useState<InquiryItem[]>(() =>
    readStorage<InquiryItem[]>('bunyaad_inquiries', [])
  );

  // Modals / Drawers
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [showPlotFinder, setShowPlotFinder] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3200);
  };

  // Live sync across separate tabs (Admin tab updates → Client tab refreshes automatically!)
  useEffect(() => {
    const handleStorageSync = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        if (e.key === 'bunyaad_cms_properties') setProperties(JSON.parse(e.newValue));
        if (e.key === 'bunyaad_cms_projects') setProjects(JSON.parse(e.newValue));
        if (e.key === 'bunyaad_cms_agencies') setAgencies(JSON.parse(e.newValue));
        if (e.key === 'bunyaad_cms_guides') setAreaGuides(JSON.parse(e.newValue));
        if (e.key === 'bunyaad_cms_siteconfig') setSiteConfig(JSON.parse(e.newValue));
        if (e.key === 'bunyaad_inquiries') setInquiries(JSON.parse(e.newValue));
        if (e.key === 'bunyaad_reported') setReportedIds(JSON.parse(e.newValue));
      } catch {
        // ignore malformed storage values
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  // Initialize default hashed admin credential once if missing
  useEffect(() => {
    if (!adminAuth) {
      void hashPassword(DEFAULT_ADMIN_PASSWORD).then((passwordHash) => {
        const record: AdminAuthRecord = {
          username: DEFAULT_ADMIN_USERNAME,
          passwordHash,
        };
        setAdminAuth(record);
        localStorage.setItem('bunyaad_admin_auth', JSON.stringify(record));
      });
    }
  }, [adminAuth]);

  // Persist CMS data & preferences
  useEffect(() => {
    localStorage.setItem('bunyaad_cms_properties', JSON.stringify(properties));
  }, [properties]);
  useEffect(() => {
    localStorage.setItem('bunyaad_cms_projects', JSON.stringify(projects));
  }, [projects]);
  useEffect(() => {
    localStorage.setItem('bunyaad_cms_agencies', JSON.stringify(agencies));
  }, [agencies]);
  useEffect(() => {
    localStorage.setItem('bunyaad_cms_guides', JSON.stringify(areaGuides));
  }, [areaGuides]);
  useEffect(() => {
    localStorage.setItem('bunyaad_cms_siteconfig', JSON.stringify(siteConfig));
    document.title = onAdminRoute
      ? `${siteConfig.brandName} — Admin Portal`
      : `${siteConfig.brandName} — ${siteConfig.brandTagline}`;
  }, [siteConfig, onAdminRoute]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('bunyaad_dark', JSON.stringify(darkMode));
  }, [darkMode]);
  useEffect(() => {
    localStorage.setItem('bunyaad_currency', JSON.stringify(currency));
  }, [currency]);
  useEffect(() => {
    localStorage.setItem('bunyaad_unit', JSON.stringify(areaUnit));
  }, [areaUnit]);
  useEffect(() => {
    localStorage.setItem('bunyaad_saved', JSON.stringify(savedIds));
  }, [savedIds]);
  useEffect(() => {
    localStorage.setItem('bunyaad_reported', JSON.stringify(reportedIds));
  }, [reportedIds]);
  useEffect(() => {
    localStorage.setItem('bunyaad_inquiries', JSON.stringify(inquiries));
  }, [inquiries]);

  // Admin Auth Handlers
  const handleAdminLogin = async (username: string, password: string): Promise<boolean> => {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();
    const expectedHash = adminAuth?.passwordHash ?? (await hashPassword(DEFAULT_ADMIN_PASSWORD));
    const expectedUser = (adminAuth?.username ?? DEFAULT_ADMIN_USERNAME).trim().toLowerCase();
    const attemptHash = await hashPassword(cleanPass);

    if (cleanUser === expectedUser && attemptHash === expectedHash) {
      setIsAdmin(true);
      sessionStorage.setItem('bunyaad_admin_session', 'active');
      notify('Admin panel unlocked');
      return true;
    }
    return false;
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('bunyaad_admin_session');
    notify('Admin portal locked');
  };

  const handleChangeCredentials = async (newUsername: string, newPassword: string) => {
    if (!isAdmin) return;
    const passwordHash = await hashPassword(newPassword.trim());
    const updated: AdminAuthRecord = { username: newUsername.trim(), passwordHash };
    setAdminAuth(updated);
    localStorage.setItem('bunyaad_admin_auth', JSON.stringify(updated));
    notify('Admin username & password updated');
  };

  // Admin-Only Guarded CMS Mutations
  const handleSaveProperty = (prop: Property, isNew: boolean) => {
    if (!isAdmin) return;
    setProperties((prev) =>
      isNew ? [prop, ...prev] : prev.map((p) => (p.id === prop.id ? prop : p))
    );
    notify(isNew ? 'New property published to client site' : 'Property updated live');
  };

  const handleDeleteProperty = (id: string) => {
    if (!isAdmin) return;
    setProperties((prev) => prev.filter((p) => p.id !== id));
    setSavedIds((prev) => prev.filter((x) => x !== id));
    setCompareIds((prev) => prev.filter((x) => x !== id));
    setReportedIds((prev) => prev.filter((x) => x !== id));
    notify('Property removed from client site');
  };

  const handleSaveProject = (proj: NewProject, isNew: boolean) => {
    if (!isAdmin) return;
    setProjects((prev) => (isNew ? [proj, ...prev] : prev.map((p) => (p.id === proj.id ? proj : p))));
    notify(isNew ? 'Project added' : 'Project updated');
  };

  const handleDeleteProject = (id: string) => {
    if (!isAdmin) return;
    setProjects((prev) => prev.filter((p) => p.id !== id));
    notify('Project deleted');
  };

  const handleSaveAgency = (agency: Agency, isNew: boolean) => {
    if (!isAdmin) return;
    setAgencies((prev) =>
      isNew ? [agency, ...prev] : prev.map((a) => (a.id === agency.id ? agency : a))
    );
    notify(isNew ? 'Agency added' : 'Agency updated');
  };

  const handleDeleteAgency = (id: string) => {
    if (!isAdmin) return;
    setAgencies((prev) => prev.filter((a) => a.id !== id));
    notify('Agency deleted');
  };

  const handleSaveGuide = (guide: AreaGuide, isNew: boolean) => {
    if (!isAdmin) return;
    setAreaGuides((prev) =>
      isNew ? [guide, ...prev] : prev.map((g) => (g.id === guide.id ? guide : g))
    );
    notify(isNew ? 'Area guide added' : 'Area guide updated');
  };

  const handleDeleteGuide = (id: string) => {
    if (!isAdmin) return;
    setAreaGuides((prev) => prev.filter((g) => g.id !== id));
    notify('Area guide deleted');
  };

  const handleSaveSiteConfig = (cfg: SiteConfig) => {
    if (!isAdmin) return;
    setSiteConfig(cfg);
    notify('Website branding updated live');
  };

  const handleResetDefaults = () => {
    if (!isAdmin) return;
    setProperties(INITIAL_PROPERTIES);
    setProjects(NEW_PROJECTS);
    setAgencies(AGENCIES);
    setAreaGuides(AREA_GUIDES);
    setSiteConfig(DEFAULT_SITE_CONFIG);
    notify('All site data reset to defaults');
  };

  const handleImportBackup = (json: string): boolean => {
    if (!isAdmin) return false;
    try {
      const parsed = JSON.parse(json) as Partial<{
        properties: Property[];
        projects: NewProject[];
        agencies: Agency[];
        areaGuides: AreaGuide[];
        siteConfig: SiteConfig;
      }>;
      if (Array.isArray(parsed.properties)) setProperties(parsed.properties);
      if (Array.isArray(parsed.projects)) setProjects(parsed.projects);
      if (Array.isArray(parsed.agencies)) setAgencies(parsed.agencies);
      if (Array.isArray(parsed.areaGuides)) setAreaGuides(parsed.areaGuides);
      if (parsed.siteConfig && parsed.siteConfig.brandName) setSiteConfig(parsed.siteConfig);
      notify('Backup restored successfully');
      return true;
    } catch {
      return false;
    }
  };

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = properties.filter((p) => {
      if (p.purpose !== purpose) return false;
      if (city !== 'All Cities' && p.city !== city) return false;
      if (category !== 'All' && p.category !== category) return false;
      if (p.trustScore < minTrust) return false;
      if (belowMarketOnly && p.fairValue !== 'Below Market') return false;
      if (q) {
        const hay = `${p.title} ${p.sector} ${p.city} ${p.address} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.pricePkr - b.pricePkr);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.pricePkr - a.pricePkr);
    if (sortBy === 'trust') return [...list].sort((a, b) => b.trustScore - a.trustScore);
    return [...list].sort(
      (a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) || b.trustScore - a.trustScore
    );
  }, [properties, purpose, city, category, searchQuery, minTrust, belowMarketOnly, sortBy]);

  // ------------------------------------------------------------------
  // SEPARATE ROUTE: /admin — Completely isolated from the client page!
  // ------------------------------------------------------------------
  if (onAdminRoute) {
    if (!isAdmin) {
      return (
        <AdminPortalPage
          brandName={siteConfig.brandName}
          adminUsername={adminAuth?.username ?? DEFAULT_ADMIN_USERNAME}
          onLogin={handleAdminLogin}
        />
      );
    }

    return (
      <>
        <AdminPanel
          open={true}
          currency={currency}
          properties={properties}
          projects={projects}
          agencies={agencies}
          areaGuides={areaGuides}
          inquiries={inquiries}
          reportedIds={reportedIds}
          siteConfig={siteConfig}
          adminUsername={adminAuth?.username ?? DEFAULT_ADMIN_USERNAME}
          onClose={() => {}}
          onLogout={handleAdminLogout}
          onSaveProperty={handleSaveProperty}
          onDeleteProperty={handleDeleteProperty}
          onSaveProject={handleSaveProject}
          onDeleteProject={handleDeleteProject}
          onSaveAgency={handleSaveAgency}
          onDeleteAgency={handleDeleteAgency}
          onSaveGuide={handleSaveGuide}
          onDeleteGuide={handleDeleteGuide}
          onUpdateInquiryStatus={(id, status) => {
            setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
            notify(`Inquiry marked as ${status}`);
          }}
          onDeleteInquiry={(id) => {
            setInquiries((prev) => prev.filter((i) => i.id !== id));
            notify('Inquiry deleted');
          }}
          onClearFlag={(propertyId) => {
            setReportedIds((prev) => prev.filter((x) => x !== propertyId));
            notify('Flag resolved');
          }}
          onSaveSiteConfig={handleSaveSiteConfig}
          onChangeCredentials={handleChangeCredentials}
          onResetDefaults={handleResetDefaults}
          onImportBackup={handleImportBackup}
        />

        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-white/15 bg-[#0f1f1a] px-4 py-2.5 text-[12px] font-semibold text-white shadow-xl"
            >
              <CheckCircle2 className="h-4 w-4 text-[#52c997]" />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  // ------------------------------------------------------------------
  // PUBLIC CLIENT WEBSITE: / — ZERO admin buttons, ZERO admin trace!
  // ------------------------------------------------------------------
  const scrollToExplore = () => {
    document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      notify(exists ? 'Removed from your Vault' : 'Saved to your Vault');
      return exists ? prev.filter((x) => x !== id) : [id, ...prev];
    });
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        notify('Compare up to 3 properties side by side');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleReport = (id: string) => {
    if (reportedIds.includes(id)) return;
    setReportedIds((prev) => [...prev, id]);
    notify('Listing flagged for verification review');
  };

  const handleSendInquiry = (item: Omit<InquiryItem, 'id' | 'createdAt' | 'status'>) => {
    const record: InquiryItem = {
      ...item,
      id: `inq-${Date.now()}`,
      createdAt: 'Just now',
      status: item.type === 'Site Tour' ? 'Tour Confirmed' : 'Active',
    };
    setInquiries((prev) => [record, ...prev]);
    notify('Sent privately — your number remains masked');
  };

  const handleReservePlot = (plot: PlotItem) => {
    handleSendInquiry({
      propertyId: plot.id,
      propertyTitle: `Plot #${plot.plotNumber} (${plot.marla} Marla · ${plot.facing})`,
      agencyName: `${siteConfig.brandName} Plot Advisory`,
      type: 'Masked Message',
      message: `Please send the official layout sheet and transfer dues summary for Plot #${plot.plotNumber}, ${plot.society}.`,
      numberMasked: true,
    });
    setShowPlotFinder(false);
    setShowSavedDrawer(true);
  };

  const handleSelectCityAndScroll = (targetCity: CityName) => {
    setCity(targetCity);
    setSearchQuery('');
    scrollToExplore();
  };

  const handleResetFilters = () => {
    setCity('All Cities');
    setCategory('All');
    setSearchQuery('');
    setMinTrust(85);
    setBelowMarketOnly(false);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar
        siteConfig={siteConfig}
        currency={currency}
        setCurrency={setCurrency}
        areaUnit={areaUnit}
        setAreaUnit={setAreaUnit}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        savedCount={savedIds.length}
        inquiriesCount={inquiries.length}
        onOpenSaved={() => setShowSavedDrawer(true)}
        onOpenPlotFinder={() => setShowPlotFinder(true)}
      />

      <main>
        <HeroSection
          siteConfig={siteConfig}
          purpose={purpose}
          setPurpose={setPurpose}
          city={city}
          setCity={setCity}
          category={category}
          setCategory={setCategory}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearch={scrollToExplore}
          onOpenPlotFinder={() => setShowPlotFinder(true)}
        />

        <ExploreSection
          properties={filteredProperties}
          totalCount={properties.filter((p) => p.purpose === purpose).length}
          currency={currency}
          areaUnit={areaUnit}
          purpose={purpose}
          setPurpose={setPurpose}
          city={city}
          setCity={setCity}
          category={category}
          setCategory={setCategory}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          minTrust={minTrust}
          setMinTrust={setMinTrust}
          belowMarketOnly={belowMarketOnly}
          setBelowMarketOnly={setBelowMarketOnly}
          sortBy={sortBy}
          setSortBy={setSortBy}
          savedIds={savedIds}
          compareIds={compareIds}
          reportedIds={reportedIds}
          onToggleSave={handleToggleSave}
          onToggleCompare={handleToggleCompare}
          onReport={handleReport}
          onSelectProperty={setSelectedProperty}
          onResetFilters={handleResetFilters}
        />

        <NewProjectsSection
          projects={projects}
          currency={currency}
          onInquireProject={(name, projectCity) => {
            handleSendInquiry({
              propertyId: name,
              propertyTitle: `${name} (${projectCity})`,
              agencyName: `${siteConfig.brandName} Escrow Advisory`,
              type: 'Masked Message',
              message: `Please share the updated floor plans and escrow payment schedule for ${name}.`,
              numberMasked: true,
            });
            setShowSavedDrawer(true);
          }}
        />

        <ToolsStudio currency={currency} />

        <MarketIndexSection areaGuides={areaGuides} onSelectCity={handleSelectCityAndScroll} />

        <AgenciesSection agencies={agencies} onSelectCity={handleSelectCityAndScroll} />
      </main>

      <Footer
        siteConfig={siteConfig}
        onSelectCity={handleSelectCityAndScroll}
        onOpenPlotFinder={() => setShowPlotFinder(true)}
      />

      {/* Client Overlays */}
      <PropertyDetailModal
        property={selectedProperty}
        agencies={agencies}
        currency={currency}
        areaUnit={areaUnit}
        isSaved={selectedProperty ? savedIds.includes(selectedProperty.id) : false}
        onClose={() => setSelectedProperty(null)}
        onToggleSave={handleToggleSave}
        onSendInquiry={handleSendInquiry}
      />

      <CompareDrawer
        items={properties.filter((p) => compareIds.includes(p.id))}
        openModal={showCompareModal}
        currency={currency}
        areaUnit={areaUnit}
        onOpenModal={() => setShowCompareModal(true)}
        onCloseModal={() => setShowCompareModal(false)}
        onRemove={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
        onClear={() => setCompareIds([])}
      />

      <PlotFinderModal
        open={showPlotFinder}
        currency={currency}
        onClose={() => setShowPlotFinder(false)}
        onReservePlot={handleReservePlot}
      />

      <SavedHubDrawer
        open={showSavedDrawer}
        currency={currency}
        savedProperties={properties.filter((p) => savedIds.includes(p.id))}
        inquiries={inquiries}
        reportedProperties={properties.filter((p) => reportedIds.includes(p.id))}
        onClose={() => setShowSavedDrawer(false)}
        onSelectProperty={setSelectedProperty}
        onRemoveSaved={handleToggleSave}
        onArchiveInquiry={(id) => {
          setInquiries((prev) => prev.filter((i) => i.id !== id));
          notify('Conversation closed & contact masked');
        }}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-20 right-5 z-50 flex items-center gap-2 rounded-xl border border-white/15 bg-[#0f1f1a] px-4 py-2.5 text-[12px] font-semibold text-white shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#52c997]" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
