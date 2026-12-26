export type CurrencyCode = 'PKR' | 'USD' | 'GBP' | 'AED';
export type AreaUnit = 'marla' | 'kanal' | 'sqft' | 'sqyd';
export type MarlaStandard = '225' | '272.25';
export type PurposeType = 'buy' | 'rent';
export type PropertyCategory = 'House' | 'Apartment' | 'Plot' | 'Commercial' | 'Penthouse';
export type CityName = 'All Cities' | 'Lahore' | 'Islamabad' | 'Karachi' | 'Rawalpindi' | 'Multan' | 'Faisalabad';
export type FairValueStatus = 'Below Market' | 'Fair Price' | 'Above Market';

export interface PricePoint {
  month: string;
  pricePerMarla: number; // PKR Lakhs
}

export interface TrustAudit {
  ownershipDeed: boolean;
  geoPinned: boolean;
  photoTimestamped: boolean;
  duplicateCleaned: boolean;
  lastAudited: string;
  auditorNote: string;
}

export interface Property {
  id: string;
  title: string;
  purpose: PurposeType;
  category: PropertyCategory;
  city: Exclude<CityName, 'All Cities'>;
  sector: string;
  address: string;
  pricePkr: number; // Total sale price or monthly rent in PKR
  areaSqFt: number;
  beds?: number;
  baths?: number;
  parking?: number;
  yearBuilt?: number;
  possession: 'Ready' | 'Under Construction' | 'Plot Possession';
  fairValue: FairValueStatus;
  marketDeltaPct: number; // negative = below market, positive = above market
  trustScore: number; // 0 - 100
  groupedAgentsCount: number; // replaces duplicate spam cards
  primaryAgencyId: string;
  images: string[];
  features: string[];
  nearbyAmenities: { label: string; distance: string }[];
  coordinates: { x: number; y: number }; // percentage on stylized sector map
  priceHistory: PricePoint[];
  audit: TrustAudit;
  description: string;
  viewsThisWeek: number;
  savedCount: number;
  isFeatured?: boolean;
  postedAt: string;
}

export interface NewProject {
  id: string;
  name: string;
  developer: string;
  city: Exclude<CityName, 'All Cities'>;
  location: string;
  startingPricePkr: number;
  installmentMonthlyPkr: number;
  completion: string;
  unitsAvailable: number;
  projectedYieldPct: number;
  categories: string[];
  image: string;
  badge: string;
  description: string;
}

export interface Agency {
  id: string;
  name: string;
  tier: 'Founding Partner' | 'Verified Premier' | 'Certified Desk';
  city: Exclude<CityName, 'All Cities'>;
  trustScore: number;
  responseTime: string;
  activeListings: number;
  fakeReportsCount: number;
  specialties: string[];
  initials: string;
  accent: string;
  yearsActive: number;
}

export interface AreaGuide {
  id: string;
  name: string;
  city: Exclude<CityName, 'All Cities'>;
  avgPricePerMarlaLakhs: number;
  yoyGrowthPct: number;
  livabilityScore: number;
  schoolsCount: number;
  parksCount: number;
  summary: string;
  image: string;
  demandLevel: 'Very High' | 'High' | 'Steady';
}

export interface PlotItem {
  id: string;
  plotNumber: string;
  society: string;
  block: string;
  row: number;
  col: number;
  marla: number;
  status: 'Available' | 'Reserved' | 'Sold';
  facing: 'Standard' | 'Corner' | 'Park Facing' | 'Main Boulevard';
  pricePkr: number;
}

export interface InquiryItem {
  id: string;
  propertyId: string;
  propertyTitle: string;
  agencyName: string;
  type: 'Masked Message' | 'Site Tour';
  message: string;
  tourDate?: string;
  createdAt: string;
  status: 'Active' | 'Tour Confirmed' | 'Archived';
  numberMasked: boolean;
}
