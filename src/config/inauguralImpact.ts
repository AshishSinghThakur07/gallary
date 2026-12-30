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
  caption?: string;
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
    description: 'Hosted the exhibition on campus.',
  },
  {
    id: 'contrib-hacklance',
    title: 'HACKLANCE',
    role: 'Organizing Technical Society',
    description: 'Coordinated student teams and demonstrations.',
  },
  {
    id: 'contrib-leadership',
    title: 'Institutional Leadership',
    role: 'Strategic Guidance',
    description: 'Approved the exhibition and guided planning.',
  },
  {
    id: 'contrib-faculty',
    title: 'Faculty Members',
    role: 'Mentorship & Coordination',
    description: 'Mentored teams as they built and tested prototypes.',
  },
  {
    id: 'contrib-committee',
    title: 'Student Organizing Committee',
    role: 'Operations & Curation',
    description: 'Managed design, outreach and event operations.',
  },
  {
    id: 'contrib-departments',
    title: 'Supporting Departments',
    role: 'Campus Infrastructure',
    description: 'Provided labs and set up the exhibition stalls.',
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
