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

export const SPONSORS_INTRO = {
  eyebrow: 'Sponsors & Partners',
  heading: {
    line1: 'The Partners Behind the',
    line2Emphasis: 'Vision.',
  },
  subtitle:
    'Bringing institutions, industry leaders and communities together to empower the next generation of innovators.',
  revealTitle: 'Revealing Soon',
  revealMicrocopy: 'Something exciting is in the making.',
  classificationNote:
    'Sponsorship categories below represent proposed classifications and do not indicate confirmed partnerships until officially announced.',
  cta: {
    label: 'Become a Partner',
    supporting:
      'Join us in shaping the future of innovation, technology and engineering.',
  },
} as const;

export const SPONSORSHIP_ENQUIRY = {
  /** Official partnership desk email. Keep `null` until verified and supplied. */
  contactEmail: null as string | null,
  /** Optional backend endpoint URL to accept JSON POST enquiries. */
  endpointUrl: null as string | null,
  pendingNotice:
    'Direct online enquiry delivery will be activated once the official partnership desk email or endpoint is confirmed. You can still compose and copy a structured enquiry brief below.',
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
    label: 'Organizing Technical Society',
    group: 'institutional',
    prominence: 'institutional',
    displayOrder: 2,
    shortNote: 'Student-led technical curation and event organization.',
  },
  {
    id: 'title-sponsor',
    label: 'Title Sponsor',
    group: 'headline',
    prominence: 'hero',
    displayOrder: 3,
    shortNote: 'Presenting partner leading RRGI TECHEXPO.',
  },
  {
    id: 'powered-by',
    label: 'Powered By Partner',
    group: 'headline',
    prominence: 'hero',
    displayOrder: 4,
    shortNote: 'Core enabling partner supporting the showcase.',
  },
  {
    id: 'platinum',
    label: 'Platinum Sponsors',
    group: 'major',
    prominence: 'featured',
    displayOrder: 5,
    shortNote: 'Premier engineering and industry backers.',
  },
  {
    id: 'gold',
    label: 'Gold Sponsors',
    group: 'major',
    prominence: 'featured',
    displayOrder: 6,
    shortNote: 'Key discipline and showcase supporters.',
  },
  {
    id: 'silver',
    label: 'Silver Sponsors',
    group: 'major',
    prominence: 'standard',
    displayOrder: 7,
    shortNote: 'Supporting technical and campus partners.',
  },
  {
    id: 'technology',
    label: 'Technology Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 8,
    shortNote: 'Tools, hardware, and software infrastructure.',
  },
  {
    id: 'innovation',
    label: 'Innovation Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 9,
    shortNote: 'Prototyping, R&D, and incubation ecosystems.',
  },
  {
    id: 'knowledge-workshop',
    label: 'Knowledge & Workshop Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 10,
    shortNote: 'Workshops, mentorship, and technical learning.',
  },
  {
    id: 'community',
    label: 'Community Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 11,
    shortNote: 'Developer, maker, and campus communities.',
  },
  {
    id: 'media-outreach',
    label: 'Media & Outreach Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 12,
    shortNote: 'Coverage, storytelling, and campus reach.',
  },
  {
    id: 'refreshment',
    label: 'Refreshment Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 13,
    shortNote: 'Hospitality for visitors, teams, and guests.',
  },
  {
    id: 'merchandise-goodies',
    label: 'Merchandise & Goodies Partners',
    group: 'partner',
    prominence: 'compact',
    displayOrder: 14,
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
    logo: null,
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
    logo: null,
    website: null,
    description: 'Organizing technical society curating student engineering showcases and live demonstrations.',
    status: 'confirmed',
    visible: true,
    priority: 2,
    announcementDate: null,
    edition: ACTIVE_EDITION,
    monogramLabel: 'HACKLANCE',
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

export function getSponsorCategoriesByGroup(group: SponsorTierGroup): SponsorCategoryMeta[] {
  return SPONSOR_CATEGORIES.filter((c) => c.group === group).sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );
}
