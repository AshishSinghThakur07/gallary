import { EVENT } from './event';

/**
 * Centralized Sponsorship & Institutional Partners configuration for RRGI TECHEXPO.
 *
 * Strict data honesty policy:
 * - Only RRGI (Host Institution) and HACKLANCE (Organizing Technical Society) are confirmed.
 * - All commercial sponsorship and partner tiers remain `upcoming` ("Revealing Soon").
 * - Do NOT add fictional company names, placeholder logos, or unconfirmed websites.
 * - To confirm a sponsor later, update `name`, `logo`, `website`, `description`,
 *   `status: 'confirmed'`, and optional `announcementDate` — the UI updates automatically.
 */

export type SponsorStatus = 'upcoming' | 'confirmed' | 'hidden';

export type SponsorCategoryId =
  | 'host-institution'
  | 'organizing-society'
  | 'training-placement'
  | 'title-sponsor'
  | 'powered-by'
  | 'platinum'
  | 'gold'
  | 'silver'
  | 'technology'
  | 'innovation'
  | 'knowledge-workshop'
  | 'community'
  | 'media-outreach'
  | 'refreshment'
  | 'merchandise-goodies';

export type SponsorTierGroup = 'institutional' | 'headline' | 'major' | 'partner';

export interface SponsorLogoAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface SponsorCategoryMeta {
  id: SponsorCategoryId;
  label: string;
  group: SponsorTierGroup;
  prominence: 'institutional' | 'hero' | 'featured' | 'standard' | 'compact';
  displayOrder: number;
  shortNote: string;
}

export interface SponsorRecord {
  id: string;
  name: string;
  category: SponsorCategoryId;
  logo: SponsorLogoAsset | null;
  website: string | null;
  description: string;
  status: SponsorStatus;
  visible: boolean;
  priority: number;
  announcementDate: string | null;
  edition: string;
  /** Optional short monogram shown only for confirmed institutions awaiting an official logo file. */
  monogramLabel?: string;
}

export const ACTIVE_EDITION = '2026';

export const SPONSORSHIP_ENQUIRY = {
  /** Official partnership desk email. Keep `null` until verified and supplied. */
  contactEmail: null as string | null,
  /** Optional backend endpoint URL to accept JSON POST enquiries. */
  endpointUrl: null as string | null,
  pendingNotice:
    'Copy your enquiry to share with the organizers. Online submission is unavailable.',
  tiers: [
    'Title Sponsor',
    'Powered By Partner',
    'Platinum Sponsor',
    'Gold Sponsor',
    'Silver Sponsor',
    'Technology / Innovation Partner',
    'Knowledge, Community or Media Partner',
    'Refreshment / Merchandise Partner',
  ],
} as const;

export const SPONSOR_CATEGORIES: SponsorCategoryMeta[] = [
  {
    id: 'host-institution',
    label: 'Host Institution',
    group: 'institutional',
    prominence: 'institutional',
    displayOrder: 1,
    shortNote: 'Academic host and campus venue steward.',
  },
  {
    id: 'organizing-society',
    label: 'Technical Club',
    group: 'institutional',
    prominence: 'institutional',
    displayOrder: 2,
    shortNote: 'Student-led technical curation and event organization.',
  },
  {
    id: 'training-placement',
    label: 'Training & Placement',
    group: 'institutional',
    prominence: 'institutional',
    displayOrder: 3,
    shortNote: 'Training & Placement Department supporting industry readiness and student showcases.',
  },
  {
    id: 'title-sponsor',
    label: 'Title Sponsor',
    group: 'headline',
    prominence: 'hero',
    displayOrder: 4,
    shortNote: 'Presenting partner leading RRGI TECHEXPO.',
  },
  {
    id: 'powered-by',
    label: 'Powered By Partner',
    group: 'headline',
    prominence: 'hero',
    displayOrder: 5,
    shortNote: 'Core enabling partner supporting the showcase.',
  },
  {
    id: 'platinum',
    label: 'Platinum Sponsors',
    group: 'major',
    prominence: 'featured',
    displayOrder: 6,
    shortNote: 'Premier engineering and industry backers.',
  },
  {
    id: 'gold',
    label: 'Gold Sponsors',
    group: 'major',
    prominence: 'featured',
    displayOrder: 7,
    shortNote: 'Key discipline and showcase supporters.',
  },
  {
    id: 'silver',
    label: 'Silver Sponsors',
    group: 'major',
    prominence: 'standard',
    displayOrder: 8,
    shortNote: 'Supporting technical and campus partners.',
  },
  {
    id: 'technology',
    label: 'Technology Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 9,
    shortNote: 'Tools, hardware, and software infrastructure.',
  },
  {
    id: 'innovation',
    label: 'Innovation Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 10,
    shortNote: 'Prototyping, R&D, and incubation ecosystems.',
  },
  {
    id: 'knowledge-workshop',
    label: 'Knowledge & Workshop Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 11,
    shortNote: 'Workshops, mentorship, and technical learning.',
  },
  {
    id: 'community',
    label: 'Community Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 12,
    shortNote: 'Developer, maker, and campus communities.',
  },
  {
    id: 'media-outreach',
    label: 'Media & Outreach Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 13,
    shortNote: 'Coverage, storytelling, and campus reach.',
  },
  {
    id: 'refreshment',
    label: 'Refreshment Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 14,
    shortNote: 'Hospitality for visitors, teams, and guests.',
  },
  {
    id: 'merchandise-goodies',
    label: 'Merchandise & Goodies Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 15,
    shortNote: 'Participant kits, badges, and memorabilia.',
  },
];

/**
 * Centralized sponsor records.
 * Update `logo` once official RRGI and HACKLANCE SVG/PNG assets are supplied under `public/images/logos/`.
 */
export const SPONSORS: SponsorRecord[] = [
  {
    id: 'inst-rrgi',
    name: 'RRGI',
    category: 'host-institution',
    logo: {
      src: '/images/logos/rrgi.png',
      alt: 'R.R. Group of Institutions logo',
      width: 483,
      height: 478,
    },
    website: null,
    description: `Host institution anchoring ${EVENT.name} at the ${EVENT.venue}.`,
    status: 'confirmed',
    visible: true,
    priority: 1,
    announcementDate: null,
    edition: ACTIVE_EDITION,
    monogramLabel: 'RRGI',
  },
  {
    id: 'inst-hacklance',
    name: 'HACKLANCE',
    category: 'organizing-society',
    logo: {
      src: '/images/logos/hacklance.jpg',
      alt: 'HACKLANCE Technical Club logo',
      width: 1024,
      height: 1024,
    },
    website: null,
    description: 'Organizing technical club curating student engineering showcases and live demonstrations.',
    status: 'confirmed',
    visible: true,
    priority: 2,
    announcementDate: null,
    edition: ACTIVE_EDITION,
    monogramLabel: 'HACKLANCE',
  },
  {
    id: 'inst-tnp',
    name: 'T&P Department',
    category: 'training-placement',
    logo: {
      src: '/images/logos/tnp.png',
      alt: 'Training & Placement Department logo',
      width: 601,
      height: 408,
    },
    website: null,
    description: 'Training & Placement Department supporting industry readiness and student showcases.',
    status: 'confirmed',
    visible: true,
    priority: 3,
    announcementDate: null,
    edition: ACTIVE_EDITION,
    monogramLabel: 'T&P',
  },
  {
    id: 'slot-title-sponsor',
    name: 'Undisclosed',
    category: 'title-sponsor',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 10,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
  {
    id: 'slot-powered-by',
    name: 'Undisclosed',
    category: 'powered-by',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 11,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
  {
    id: 'slot-platinum',
    name: 'Undisclosed',
    category: 'platinum',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 12,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
  {
    id: 'slot-gold',
    name: 'Undisclosed',
    category: 'gold',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 13,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
  {
    id: 'slot-silver',
    name: 'Undisclosed',
    category: 'silver',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 14,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
  {
    id: 'slot-technology',
    name: 'Undisclosed',
    category: 'technology',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 20,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
  {
    id: 'slot-innovation',
    name: 'Undisclosed',
    category: 'innovation',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 21,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
  {
    id: 'slot-knowledge-workshop',
    name: 'Undisclosed',
    category: 'knowledge-workshop',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 22,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
  {
    id: 'slot-community',
    name: 'Undisclosed',
    category: 'community',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 23,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
  {
    id: 'slot-media-outreach',
    name: 'Undisclosed',
    category: 'media-outreach',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 24,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
  {
    id: 'slot-refreshment',
    name: 'Undisclosed',
    category: 'refreshment',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 25,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
  {
    id: 'slot-merchandise-goodies',
    name: 'Undisclosed',
    category: 'merchandise-goodies',
    logo: null,
    website: null,
    description: 'Official announcement pending confirmation.',
    status: 'upcoming',
    visible: true,
    priority: 26,
    announcementDate: null,
    edition: ACTIVE_EDITION,
  },
];

export function getVisibleSponsorsByCategory(
  category: SponsorCategoryId,
  edition = ACTIVE_EDITION,
): SponsorRecord[] {
  return SPONSORS.filter(
    (s) =>
      s.visible &&
      s.status !== 'hidden' &&
      s.edition === edition &&
      s.category === category,
  ).sort((a, b) => a.priority - b.priority);
}
