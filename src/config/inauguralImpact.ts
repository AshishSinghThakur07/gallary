import type { GalleryPlate } from './gallery';

/**
 * Centralized Inaugural Impact archive configuration for `/inaugural-impact`.
 *
 * Strict data honesty policy:
 * - Zero invented numerical achievements, dates, quotations, or stock imagery
 *   presented as authentic archival photography.
 * - Unverified statistics stay hidden (`verified: false`, `value: null`) until
 *   official figures are supplied.
 * - Set `verified: true` with authentic `src`, `caption`, and `date` to publish
 *   each highlight, stat, photograph, or leadership note automatically.
 */

export interface InauguralStatRecord {
  id: string;
  label: string;
  value: number | null;
  suffix?: string;
  detail: string;
  verified: boolean;
}

export interface InauguralArchivalPhoto extends GalleryPlate {
  edition: string;
  date?: string;
  verified: boolean;
}

export interface InauguralHighlightRecord {
  id: string;
  index: string;
  category: string;
  title: string;
  summary: string;
  date: string | null;
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
    caption?: string;
  } | null;
  verified: boolean;
}

export interface InauguralContributionRecord {
  id: string;
  title: string;
  role: string;
  description: string;
}

export interface InauguralLeadershipNote {
  name: string;
  designation: string;
  institution: string;
  quote: string;
  verified: boolean;
}

export const INAUGURAL_IMPACT_COPY = {
  preview: {
    eyebrow: 'Our Legacy',
    heading: {
      line1: 'Where It All',
      line2Emphasis: 'Began.',
    },
    description:
      'Every edition builds on a founding chapter of student curiosity, institutional backing, and hands-on engineering. Explore the archival record documenting how RRGI TECHEXPO took shape.',
    ctaLabel: 'Explore Inaugural Impact',
    ctaTo: '/inaugural-impact',
  },
  hero: {
    eyebrow: 'Inaugural Archive · RRGI · HACKLANCE',
    titleLine1: 'Inaugural Season —',
    titleEmphasis: 'The Beginning of a Legacy.',
    subtitle: 'Every great journey begins with a vision.',
    scrollHint: 'Scroll to explore the archive',
  },
  beginning: {
    eyebrow: '01 / The Beginning',
    heading: 'How the Vision Took Shape',
    paragraphs: [
      'RRGI TECHEXPO began with a straightforward institutional goal: give students a campus stage to take engineering ideas beyond coursework and present working prototypes to peers, faculty, and guests.',
      'Guided by RRGI and curated with HACKLANCE, the inaugural framework brought together multiple disciplines—from computing and robotics to civil infrastructure, biotechnology, and sustainable energy—under one collaborative banner.',
      'This permanent archive preserves verified milestones, institutional contributions, and authentic documentation as each chapter of the inaugural edition is formally recorded.',
    ],
    pillars: [
      { label: 'Institutional Vision', detail: 'Bridging classroom theory with tangible student builds.' },
      { label: 'Student Innovation', detail: 'Hands-on prototyping, testing, and live demonstration.' },
      { label: 'Interdisciplinary Collaboration', detail: 'Seven engineering disciplines sharing one floor.' },
      { label: 'Open Knowledge Sharing', detail: 'Direct dialogue between makers, educators, and visitors.' },
    ],
  },
  stats: {
    eyebrow: '02 / Verified Figures',
    heading: 'Inaugural Impact Dashboard',
    pendingNotice:
      'Official inaugural metrics are awaiting final institutional verification. Individual counters stay hidden until verified figures are released—no placeholder or estimated numbers are displayed.',
  },
  highlights: {
    eyebrow: '03 / Archival Timeline',
    heading: 'Inaugural Highlights',
    subtitle: 'Key milestones documenting the inaugural edition from opening ceremony to close.',
    pendingPhotoNote: 'Official archival photograph pending verification.',
  },
  contributions: {
    eyebrow: '04 / Acknowledgments',
    heading: 'Institutional Contributions',
    subtitle:
      'Recognizing the institutions, educators, organizers, and contributors whose work establishes the exhibition.',
  },
  gallery: {
    eyebrow: '05 / Archival Gallery',
    heading: 'Moments That Defined the Season',
    subtitle: 'Authentic photographs from the inaugural edition, filterable by chapter.',
    emptyNotice:
      'Authentic inaugural photographs will be published here once officially archived. Stock or placeholder images are intentionally excluded.',
    filters: [
      { id: 'all', label: 'All moments' },
      { id: 'projects', label: 'Projects' },
      { id: 'studio', label: 'Studio & prep' },
      { id: 'spaces', label: 'Ceremony & hall' },
    ] as const,
  },
  lookingAhead: {
    eyebrow: '06 / Looking Ahead',
    headingLine1: 'From the First Step to the',
    headingEmphasis: 'Future.',
    description:
      'Building on the inaugural foundation, RRGI TECHEXPO continues inviting students, mentors, and partners to push engineering curiosity further.',
    ctas: [
      { id: 'explore', label: 'Explore Current Edition', to: '/#exhibition', variant: 'primary' as const },
      { id: 'team', label: 'Meet the Organizing Team', to: '/#team', variant: 'secondary' as const },
      { id: 'partner', label: 'Become a Partner', to: '/#sponsors', variant: 'secondary' as const },
    ],
  },
} as const;

/**
 * Verified hero photograph — set only to an authentic archival image.
 */
export const INAUGURAL_HERO_MEDIA: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
} | null = null;

/**
 * Eight tracked inaugural metrics. Keep `verified: false` and `value: null` until confirmed.
 */
export const INAUGURAL_STATS: InauguralStatRecord[] = [
  { id: 'participants', label: 'Total Participants', value: null, detail: 'Registered and participating students', verified: false },
  { id: 'institutions', label: 'Participating Institutions', value: null, detail: 'Colleges and academic units represented', verified: false },
  { id: 'projects', label: 'Projects Exhibited', value: null, detail: 'Models and working prototypes presented', verified: false },
  { id: 'disciplines', label: 'Technical Disciplines', value: null, detail: 'Engineering and science domains covered', verified: false },
  { id: 'experts', label: 'Industry Experts', value: null, detail: 'Reviewers, speakers, and visiting mentors', verified: false },
  { id: 'awards', label: 'Awards & Recognitions', value: null, detail: 'Confirmed honors and special mentions', verified: false },
  { id: 'workshops', label: 'Workshops Conducted', value: null, detail: 'Technical sessions and demonstrations', verified: false },
  { id: 'volunteers', label: 'Volunteers & Organizers', value: null, detail: 'Faculty and student operations team', verified: false },
];

/**
 * Seven milestone slots for the archival timeline.
 */
export const INAUGURAL_HIGHLIGHTS: InauguralHighlightRecord[] = [
  {
    id: 'inauguration-ceremony',
    index: '01',
    category: 'Launch',
    title: 'Inauguration Ceremony',
    summary: 'Formal opening welcoming participating teams, faculty, and campus guests.',
    date: null,
    image: null,
    verified: false,
  },
  {
    id: 'ribbon-cutting',
    index: '02',
    category: 'Ceremony',
    title: 'Ribbon-Cutting Ceremony',
    summary: 'Symbolic opening of the exhibition floor for visitors and evaluators.',
    date: null,
    image: null,
    verified: false,
  },
  {
    id: 'project-exhibitions',
    index: '03',
    category: 'Showcase',
    title: 'Project Exhibitions',
    summary: 'Student prototypes, architectural models, and technical stalls across exhibition zones.',
    date: null,
    image: null,
    verified: false,
  },
  {
    id: 'expert-interactions',
    index: '04',
    category: 'Dialogue',
    title: 'Expert Interactions',
    summary: 'Technical conversations, project walkthroughs, and constructive engineering feedback.',
    date: null,
    image: null,
    verified: false,
  },
  {
    id: 'innovation-showcases',
    index: '05',
    category: 'Live Demos',
    title: 'Innovation Showcases',
    summary: 'Hands-on demonstrations highlighting practical engineering problem solving.',
    date: null,
    image: null,
    verified: false,
  },
  {
    id: 'award-distribution',
    index: '06',
    category: 'Recognition',
    title: 'Award Distribution',
    summary: 'Honoring confirmed standout projects and team efforts where officially awarded.',
    date: null,
    image: null,
    verified: false,
  },
  {
    id: 'closing-ceremony',
    index: '07',
    category: 'Finale',
    title: 'Closing Ceremony',
    summary: 'Concluding remarks celebrating collaboration across departments and student teams.',
    date: null,
    image: null,
    verified: false,
  },
];

export const INAUGURAL_CONTRIBUTIONS: InauguralContributionRecord[] = [
  {
    id: 'contrib-rrgi',
    title: 'RRGI',
    role: 'Host Institution',
    description: 'Academic patronage, campus venue, and institutional stewardship.',
  },
  {
    id: 'contrib-hacklance',
    title: 'HACKLANCE',
    role: 'Organizing Technical Society',
    description: 'Technical curation, student mobilization, and showcase execution.',
  },
  {
    id: 'contrib-leadership',
    title: 'Institutional Leadership',
    role: 'Strategic Guidance',
    description: 'Vision, approvals, and sustained encouragement for experiential engineering.',
  },
  {
    id: 'contrib-faculty',
    title: 'Faculty Members',
    role: 'Mentorship & Coordination',
    description: 'Technical guidance, academic oversight, and student preparation.',
  },
  {
    id: 'contrib-committee',
    title: 'Student Organizing Committee',
    role: 'Operations & Curation',
    description: 'Planning, design, outreach, technical support, and on-ground execution.',
  },
  {
    id: 'contrib-departments',
    title: 'Supporting Departments',
    role: 'Campus Infrastructure',
    description: 'Cross-departmental coordination enabling labs, stalls, and visitor flow.',
  },
  {
    id: 'contrib-partners',
    title: 'Confirmed Partners & Contributors',
    role: 'Ecosystem Support',
    description: 'Recognized individually as official partnerships are verified and announced.',
  },
];

/**
 * Optional verified inaugural note from leadership. Keep `null` until officially approved.
 */
export const INAUGURAL_LEADERSHIP_NOTE: InauguralLeadershipNote | null = null;

/**
 * Authentic archival photographs only. Do NOT insert stock/placeholder images here.
 */
export const INAUGURAL_ARCHIVE_PHOTOS: InauguralArchivalPhoto[] = [];

export function getVerifiedInauguralStats(): InauguralStatRecord[] {
  return INAUGURAL_STATS.filter((s) => s.verified && typeof s.value === 'number');
}

export function getVerifiedInauguralPhotos(): InauguralArchivalPhoto[] {
  return INAUGURAL_ARCHIVE_PHOTOS.filter((p) => p.verified);
}
