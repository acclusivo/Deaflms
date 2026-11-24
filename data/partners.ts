/**
 * Centralized Partners & Collaborators Data Source
 * DeafLMS Platform — Acclusivo
 * 
 * Strict Duplicate Prevention Architecture:
 * - Unique string ID constraint
 * - Normalized organization name deduplication
 * - Central single source of truth
 */

export type PartnerCategory = 'partner' | 'collaborator' | 'supporter';

export interface Partner {
  id: string;
  name: string;
  logo: string;
  website?: string;
  category?: PartnerCategory;
  alt: string;
  description?: string;
}

/**
 * Normalizes organization names for robust duplicate detection:
 * Strips punctuation, collapses whitespace, and lowercases.
 * E.g., "FCT UBEB", "FCT-UBEB", "fct ubeb" -> "fctubeb"
 */
export function normalizeOrgName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Verified raw partners list.
 * Only genuine institutions and approved partners.
 */
export const RAW_PARTNERS: Partner[] = [
  {
    id: 'fct-ubeb',
    name: 'FCT UBEB',
    logo: '/images/partners/UBEB.jpeg',
    website: 'https://fctubeb.gov.ng',
    category: 'partner',
    alt: 'FCT Universal Basic Education Board (FCT UBEB) official logo',
    description: 'Federal Capital Territory Universal Basic Education Board',
  },
  {
    id: 'abuja-association-of-the-deaf',
    name: 'Abuja Association of the Deaf',
    logo: '/images/partners/AAD.jpeg',
    category: 'collaborator',
    alt: 'Abuja Association of the Deaf (AAD) official logo',
    description: 'Apex grassroots Deaf community leadership in Abuja, FCT',
  },
  {
    id: 'tech-inclusion-for-the-deaf-initiative',
    name: 'Tech Inclusion for the Deaf Initiative',
    logo: '/images/partners/TIDI.png',
    category: 'partner',
    alt: 'Tech Inclusion for the Deaf Initiative (TIDI) official logo',
    description: 'Empowering Deaf youth with in-demand visual digital and tech skills',
  },
  {
    id: 'jonapwd',
    name: 'JONAPWD',
    logo: '/images/partners/JONAPWD.png',
    website: 'https://jonapwd.org',
    category: 'supporter',
    alt: 'Joint National Association of Persons with Disabilities (JONAPWD) logo',
    description: 'Joint National Association of Persons with Disabilities • Nigeria',
  },
  {
    id: 'nnad',
    name: 'Nigeria National Association of the Deaf',
    logo: '/images/partners/NNAD.png',
    category: 'partner',
    alt: 'Nigeria National Association of the Deaf (NNAD) official logo',
    description: 'National apex organization representing Deaf citizens across Nigeria',
  },
  {
    id: 'abuja-school-for-the-deaf-kuje',
    name: 'Abuja School for the Deaf Kuje',
    logo: '/images/partners/abuja-school-for-the-deaf-kuje.svg',
    category: 'partner',
    alt: 'Abuja School for the Deaf Kuje official logo',
    description: 'Government Special Education Center Kuje, Abuja FCT',
  },
  {
    id: 'government-junior-secondary-school',
    name: 'Government Junior Secondary School',
    logo: '/images/partners/government-junior-secondary-school.svg',
    category: 'collaborator',
    alt: 'Government Junior Secondary School (GJSS) logo',
    description: 'Inclusive education and special needs secondary education unit',
  },
];

/**
 * Deduplication Engine:
 * Filters out duplicate partners by ID, logo path, or normalized name.
 * Guarantees that any accidental duplicates in data or dynamic additions are suppressed.
 */
export function getVerifiedPartners(partnersList: Partner[] = RAW_PARTNERS): Partner[] {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const seenLogos = new Set<string>();
  const uniquePartners: Partner[] = [];

  for (const partner of partnersList) {
    if (!partner || !partner.id || !partner.name) continue;

    const normalizedId = partner.id.trim().toLowerCase();
    const normalizedName = normalizeOrgName(partner.name);
    const normalizedLogo = partner.logo.trim().toLowerCase();

    // Prevent duplicates across ID, normalized name, or logo file path
    if (seenIds.has(normalizedId) || seenNames.has(normalizedName) || seenLogos.has(normalizedLogo)) {
      continue;
    }

    seenIds.add(normalizedId);
    seenNames.add(normalizedName);
    seenLogos.add(normalizedLogo);

    uniquePartners.push({
      ...partner,
      id: normalizedId,
      name: partner.name.trim(),
    });
  }

  return uniquePartners;
}

/**
 * Exported active, verified partners collection with duplicate suppression applied.
 */
export const PARTNERS: Partner[] = getVerifiedPartners(RAW_PARTNERS);
