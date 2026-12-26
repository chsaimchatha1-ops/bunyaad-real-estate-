export interface SiteStat {
  value: string;
  label: string;
}

export interface SiteConfig {
  brandName: string;
  brandTagline: string;
  heroEyebrow: string;
  heroHeadlinePrefix: string;
  heroHeadlineAccent: string;
  heroHeadlineSuffix: string;
  heroSubtitle: string;
  heroImage: string;
  footerDescription: string;
  footerBadge: string;
  contactPhone: string;
  contactEmail: string;
  stats: SiteStat[];
}

export interface AdminAuthRecord {
  username: string;
  passwordHash: string;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandName: 'Bunyaad',
  brandTagline: 'Pakistan Property Index',
  heroEyebrow: 'Zero duplicate ads · Deed-audited listings · Fair value pricing',
  heroHeadlinePrefix: 'Property search built on',
  heroHeadlineAccent: 'evidence',
  heroHeadlineSuffix: ', not noise.',
  heroSubtitle:
    'Pakistan’s calm, intelligence-first real estate exchange. Every listing carries a live Trust Score, consolidated broker desks, block-level price history, and privacy-protected inquiries.',
  heroImage: '/images/hero-villa.jpg',
  footerDescription:
    'An independent, anti-clutter Pakistani real estate platform designed around deed verification, fair-value transparency, and buyer privacy.',
  footerBadge: 'Zero banner ads · Zero spam cold-calling',
  contactPhone: '+92 300 0000000',
  contactEmail: 'hello@bunyaad.pk',
  stats: [
    { value: '18,420', label: 'Deed-Audited Listings' },
    { value: '94.6%', label: 'Duplicate Ads Eliminated' },
    { value: '12 min', label: 'Median Verified Response' },
    { value: '38 Cities', label: 'Live Price Index Coverage' },
  ],
};

// SHA-256 hashing helper for client-side admin gate
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`bunyaad_salt_v1::${password}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const DEFAULT_ADMIN_USERNAME = 'admin@bunyaad.pk';
export const DEFAULT_ADMIN_PASSWORD = 'Admin@2026';

export function fileToCompressedDataUrl(file: File, maxWidth = 1200, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
