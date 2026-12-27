/**
 * Centralized Exhibition Programme configuration for RRGI Exhibition 2026.
 */

export interface ProgrammeSession {
  id: string;
  dayId: string;
  time: string;
  duration?: string;
  title: string;
  venue: string;
  category: string;
  summary: string;
  details?: string;
  categoryLink?: { label: string; to: string };
  isProvisional: boolean;
}

export interface ProgrammeDay {
  id: string;
  label: string;
  dateNote: string;
}

export const PROGRAMME_INTRO = {
  chapterIndex: '07',
  chapterLabel: 'Event Schedule',
  heading: {
    line1: 'A Day of',
    line2Emphasis: 'Discovery.',
  },
  description:
    'Follow the rhythm of RRGI Exhibition 2026 — from the opening welcome and live robotics demos to open gallery hours and the closing celebration.',
  dateStatus: 'Full Timings Announcing Soon',
  timezoneNote: 'All sessions hosted in IST at Main Campus Atrium',
  disclaimer:
    'Exact start times and room maps will be released ahead of exhibition day.',
} as const;

export const PROGRAMME_DAYS: ProgrammeDay[] = [
  { id: 'day-outline', label: 'Event Flow', dateNote: 'Main Campus Atrium' },
];

export const PROGRAMME_SESSIONS: ProgrammeSession[] = [
  {
    id: 'opening-assembly',
    dayId: 'day-outline',
    time: '01',
    duration: 'Opening Segment',
    title: 'Opening Welcome & Ribbon Cutting',
    venue: 'Main Campus Atrium',
    category: 'Launch',
    summary: 'Kick off RRGI Exhibition 2026 as the six themed zones open simultaneously to families, alumni, and visiting guests.',
    details: 'Welcome remarks, exhibition highlights overview, and student guide introductions right inside the central atrium.',
    isProvisional: false,
  },
  {
    id: 'hall-walkthroughs',
    dayId: 'day-outline',
    time: '02',
    duration: 'All-Day Access',
    title: 'Open Exhibition Hall Walkthroughs',
    venue: 'Zones 01–06',
    category: 'Showcase',
    summary: 'Explore Science, Technology, Mathematics, Creative Arts, Environment, and Culture & Heritage at your own pace.',
    details: 'Student creators stand beside every exhibit to walk you through prototypes, notebooks, live models, and behind-the-scenes stories.',
    categoryLink: { label: 'Explore Zones', to: '/exhibition' },
    isProvisional: false,
  },
  {
    id: 'live-demonstrations',
    dayId: 'day-outline',
    time: '03',
    duration: 'Featured Hours',
    title: 'Live Robotics & Science Demo Hours',
    venue: 'Science & Tech Arena',
    category: 'Interactive',
    summary: 'Catch high-energy rover runs, solar tracking experiments, and visitor-challenge stations running live on the exhibition floor.',
    details: 'Get hands-on with interactive setups, ask technical questions directly to the builders, and test designs yourself.',
    categoryLink: { label: 'Browse Projects', to: '/projects' },
    isProvisional: false,
  },
  {
    id: 'studio-showcase',
    dayId: 'day-outline',
    time: '04',
    duration: 'Open Gallery',
    title: 'Art, Architecture & Heritage Walk',
    venue: 'North Gallery Wing',
    category: 'Curated',
    summary: 'Step into the quieter studio wing featuring charcoal series, basswood pavilions, woven textiles, and living craft archives.',
    details: 'Curated lighting and pin-up critique boards highlight process sketches alongside finished gallery pieces.',
    categoryLink: { label: 'View Gallery', to: '/gallery' },
    isProvisional: false,
  },
  {
    id: 'closing-celebration',
    dayId: 'day-outline',
    time: '05',
    duration: 'Finale Segment',
    title: 'Creator Spotlights & Closing Finale',
    venue: 'Main Campus Atrium',
    category: 'Finale',
    summary: 'Celebrate standout ideas, creative craftsmanship, and the student teams who made RRGI Exhibition 2026 unforgettable.',
    details: 'Group reflections, applause for every participating team, and closing remarks inviting everyone back next year.',
    isProvisional: false,
  },
];
