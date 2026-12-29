import { CHAPTER, EVENT } from '@/config/event';
/**
 * Centralized Two-Day Exhibition Programme configuration for RRGI EXHIBITION 2026.
 *
 * Strict data honesty policy:
 * - No fabricated dates, timings, submission deadlines, judging criteria, or prize claims.
 * - Day 01 submission URLs / templates remain configurable (`null` until officially released).
 * - Preserves `PROGRAMME_SESSIONS` for compatibility with `ProgrammeBookletScene.tsx`.
 */

export type ProgrammeIllustrationId =
  | 'idea'
  | 'ppt'
  | 'submission'
  | 'inauguration'
  | 'showcase'
  | 'demos'
  | 'finale';

export interface ProgrammeStage {
  id: string;
  dayId: 'day-01' | 'day-02';
  index: string;
  shortLabel: string;
  category: string;
  title: string;
  modeOrVenue: string;
  /** Confirmed local starting time, for example 10:30. */
  timeIST?: string;
  summary: string;
  details: string;
  illustration: ProgrammeIllustrationId;
  /** Whether this activity is part of the confirmed exhibition flow. */
  isConfirmed: boolean;
  /** Optional honest caveat shown alongside illustrative/configurable details. */
  note?: string;
  /** Optional real internal route link. Never add placeholder or fake external URLs. */
  action?: { label: string; to: string };
}

export interface ProgrammeAction {
  id: string;
  label: string;
  /** Existing internal route or official external URL; `null` renders an honest awaiting-confirmation state. */
  href: string | null;
  isExternal?: boolean;
  variant: 'primary' | 'secondary';
}

export interface ProgrammeDayConfig {
  id: 'day-01' | 'day-02';
  dayNumber: '01' | '02';
  label: string;
  modeLabel: 'ONLINE' | 'ON CAMPUS';
  themeLine1: string;
  themeEmphasis: string;
  surface: 'ivory' | 'navy';
  description: string;
  statusNote: string;
  disclaimerNote?: string;
  actions: ProgrammeAction[];
  stages: ProgrammeStage[];
}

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

export interface TransitionStep {
  id: string;
  index: string;
  label: string;
  caption: string;
  progress: number;
}

export const PROGRAMME_INTRO = {
  chapterIndex: CHAPTER.programme,
  chapterLabel: 'Event Programme',
  heading: {
    line1: 'From Ideas to',
    line2Emphasis: 'Reality.',
  },
  description:
    'Prepare your idea online on Day 1. See the prototypes and meet their makers on campus on Day 2.',
  tagline: 'Imagine. Present. Build. Exhibit.',
  dateStatus: 'Two-day programme · ' + EVENT.date,
  timezoneNote: 'Day 01 Online · Day 02 On Campus (IST)',
  disclaimer:
    'Exact event dates, submission deadlines, session timings, room allocations, and award details will be published only once officially confirmed.',
} as const;

export const PROGRAMME_DAYS: ProgrammeDay[] = [
  { id: 'day-01', label: 'Day 01 — Online', dateNote: 'Ideas Take Shape' },
  { id: 'day-02', label: 'Day 02 — On Campus', dateNote: 'Ideas Come to Life' },
];

/**
 * Configurable Day 01 submission links.
 * Replace `null` with official verified URLs when published.
 */
export const PROGRAMME_SUBMISSION_ACTIONS: ProgrammeAction[] = [
  {
    id: 'guidelines',
    label: 'View Submission Guidelines',
    href: null,
    variant: 'secondary',
  },
  {
    id: 'ppt-template',
    label: 'Download PPT Template',
    href: null,
    variant: 'secondary',
  },
  {
    id: 'submit-idea',
    label: 'Submit Your Idea',
    href: null,
    variant: 'primary',
  },
];

export const PROGRAMME_TWO_DAY_CONFIG: ProgrammeDayConfig[] = [
  {
    id: 'day-01',
    dayNumber: '01',
    label: 'DAY 01',
    modeLabel: 'ONLINE',
    themeLine1: 'Ideas Take',
    themeEmphasis: 'Shape.',
    surface: 'ivory',
    description:
      'Develop your concept, prepare your presentation and submit your innovative idea online.',
    statusNote: 'Online Participation · Guidelines & Portal Awaiting Confirmation',
    disclaimerNote:
      'Submission animations and slide categories (Problem, Idea, Working Principle, Application) are illustrative previews — no live file upload occurs here.',
    actions: PROGRAMME_SUBMISSION_ACTIONS,
    stages: [
      {
        id: 'idea-development',
        dayId: 'day-01',
        index: '01',
        shortLabel: 'Ideation',
        category: 'Concept',
        title: 'Idea Development',
        modeOrVenue: 'Online / Self-Paced',
        summary:
          'Brainstorm real-world challenges, sketch early mechanisms, and shape a clear engineering direction before building slides.',
        details:
          'Document observations, rough schematics, and core goals in your notebook to anchor the presentation narrative.',
        illustration: 'idea',
        isConfirmed: true,
      },
      {
        id: 'ppt-preparation',
        dayId: 'day-01',
        index: '02',
        shortLabel: 'Presentation',
        category: 'Slide Deck',
        title: 'PPT Preparation',
        modeOrVenue: 'Online / Digital Deck',
        summary:
          'Organize your concept into a concise digital presentation communicating the problem, solution, and working principle.',
        details:
          'A suggested outline covers the problem, proposed idea, working principle and a practical application. Official slide rules are pending.',
        illustration: 'ppt',
        isConfirmed: true,
        note: 'Illustrative slide categories',
      },
      {
        id: 'online-submission',
        dayId: 'day-01',
        index: '03',
        shortLabel: 'Submission',
        category: 'Portal',
        title: 'Online Submission',
        modeOrVenue: 'Online',
        summary:
          'Package your finalized presentation deck into a single digital file for online idea and PPT submission.',
        details:
          'Official submission portal URL, accepted file formats, and deadline will appear here once released.',
        illustration: 'submission',
        isConfirmed: true,
        note: 'Preview animation only — not a live upload',
      },
    ],
  },
  {
    id: 'day-02',
    dayNumber: '02',
    label: 'DAY 02',
    modeLabel: 'ON CAMPUS',
    themeLine1: 'Ideas Come to',
    themeEmphasis: 'Life.',
    surface: 'navy',
    description:
      'Step into the exhibition and experience student innovations, working prototypes, creative projects and live engineering demonstrations.',
    statusNote: 'On campus · ' + EVENT.venue + ' & exhibition zones',
    disclaimerNote:
      'Arena visuals present an original conceptual miniature rather than a verified architectural floor plan.',
    actions: [
      {
        id: 'explore-zones',
        label: 'Explore Exhibition Zones',
        href: '/#exhibition',
        variant: 'primary',
      },
      {
        id: 'browse-projects',
        label: 'Browse Projects',
        href: '/projects',
        variant: 'secondary',
      },
      {
        id: 'plan-visit',
        label: 'Plan Your Visit',
        href: '/visit',
        variant: 'secondary',
      },
    ],
    stages: [
      {
        id: 'inaugural-ceremony',
        dayId: 'day-02',
        index: '01',
        shortLabel: 'Inauguration',
        category: 'Launch',
        title: 'Opening & Inaugural Ceremony',
        modeOrVenue: EVENT.venue,
        summary:
          'Ceremonial welcome and ribbon cutting launching RRGI EXHIBITION 2026 across every participating zone on campus.',
        details:
          'Opening remarks, exhibition highlights overview, and student guide introductions welcoming families, alumni, and visitors.',
        illustration: 'inauguration',
        isConfirmed: true,
      },
      {
        id: 'exhibition-showcase',
        dayId: 'day-02',
        index: '02',
        shortLabel: 'Exhibition',
        category: 'Showcase',
        title: 'Physical Exhibition Showcase',
        modeOrVenue: 'Zones 01–07',
        summary:
          'Walk through student-built models, engineering displays, and creative architectural showcases at your own pace.',
        details:
          'Creators stand beside each stall to discuss prototypes, build notebooks, design choices, and real-world applications.',
        illustration: 'showcase',
        isConfirmed: true,
        action: { label: 'Explore Zones', to: '/#exhibition' },
      },
      {
        id: 'live-demonstrations',
        dayId: 'day-02',
        index: '03',
        shortLabel: 'Demonstration',
        category: 'Interactive',
        title: 'Live Engineering Demonstrations',
        modeOrVenue: 'Exhibition Arena',
        summary:
          'Experience live robotics operation, mechanical systems, solar setups, electronics, and hands-on science experiments.',
        details:
          'Interactive stations allow visitors to observe working mechanisms up close and ask technical questions directly to student teams.',
        illustration: 'demos',
        isConfirmed: true,
        action: { label: 'Browse Projects', to: '/projects' },
      },
      {
        id: 'closing-ceremony',
        dayId: 'day-02',
        index: '04',
        shortLabel: 'Finale',
        category: 'Closing',
        title: 'Closing Ceremony',
        modeOrVenue: EVENT.venue,
        summary:
          'Concluding reflections celebrating student creativity and teamwork across RRGI EXHIBITION 2026.',
        details:
          'Join the teams for a final look at what they learned while building and presenting their exhibits.',
        illustration: 'finale',
        isConfirmed: true,
        note: 'Awards & prize details not implied unless confirmed',
      },
    ],
  },
];

export const PROGRAMME_TRANSITION_STEPS: TransitionStep[] = [
  {
    id: 'slide',
    index: '01',
    label: 'Slide',
    caption: 'A submitted digital slide separates from the Day 01 deck.',
    progress: 0.08,
  },
  {
    id: 'blueprint',
    index: '02',
    label: 'Blueprint',
    caption: 'The presentation sheet expands into an isometric technical blueprint.',
    progress: 0.3,
  },
  {
    id: 'extrude',
    index: '03',
    label: 'Extrude',
    caption: 'Drafted construction lines lift into three-dimensional structural geometry.',
    progress: 0.55,
  },
  {
    id: 'prototype',
    index: '04',
    label: 'Prototype',
    caption: 'Beveled mechanical modules converge onto an illuminated base plinth.',
    progress: 0.78,
  },
  {
    id: 'reality',
    index: '05',
    label: 'Reality',
    caption: 'The concept enters the deep-navy Day 02 campus exhibition arena.',
    progress: 1.0,
  },
];

/**
 * Backward-compatible flat list aligned to the two-day flow
 * (consumed by `ProgrammeBookletScene.tsx` and print views).
 */
export const PROGRAMME_SESSIONS: ProgrammeSession[] = [
  {
    id: 'idea-development',
    dayId: 'day-01',
    time: '01',
    duration: 'Day 01 · Online',
    title: 'Idea Development & Concept Preparation',
    venue: 'Online',
    category: 'Ideation',
    summary:
      'Brainstorm real-world problems, sketch technical concepts, and structure your innovation direction.',
    isProvisional: false,
  },
  {
    id: 'ppt-preparation',
    dayId: 'day-01',
    time: '02',
    duration: 'Day 01 · Online',
    title: 'PPT Preparation & Online Submission',
    venue: 'Online',
    category: 'Submission',
    summary:
      'Assemble a digital presentation covering your concept and submit your idea online once portal links open.',
    isProvisional: false,
  },
  {
    id: 'opening-assembly',
    dayId: 'day-02',
    time: '03',
    duration: 'Day 02 · On Campus',
    title: 'Opening & Inaugural Ceremony',
    venue: EVENT.venue,
    category: 'Launch',
    summary:
      'Kick off RRGI EXHIBITION 2026 with the ceremonial welcome and ribbon cutting across campus zones.',
    isProvisional: false,
  },
  {
    id: 'hall-walkthroughs',
    dayId: 'day-02',
    time: '04',
    duration: 'Day 02 · On Campus',
    title: 'Physical Exhibition & Live Demonstrations',
    venue: 'Zones 01–07',
    category: 'Showcase',
    summary:
      'Explore working prototypes, robotics demos, mechanical models, solar systems, and architectural showcases.',
    categoryLink: { label: 'Explore Zones', to: '/#exhibition' },
    isProvisional: false,
  },
  {
    id: 'closing-celebration',
    dayId: 'day-02',
    time: '05',
    duration: 'Day 02 · On Campus',
    title: 'Closing Ceremony',
    venue: EVENT.venue,
    category: 'Finale',
    summary:
      'Celebrate the student teams, creativity, and engineering spirit behind RRGI EXHIBITION 2026.',
    categoryLink: { label: 'Plan Your Visit', to: '/visit' },
    isProvisional: true,
  },
];
