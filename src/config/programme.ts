import { CHAPTER, EVENT } from '@/config/event';

/**
 * Centralized Three-Phase, 12-Stage Event Programme configuration for RRGI TECHEXPO.
 *
 * Strict data honesty policy:
 * - Zero fabricated dates, timings, deadlines, preparation durations, venues, or awards.
 * - Optional `date` and `timeIST` fields remain undefined until officially confirmed.
 * - Preserves `PROGRAMME_SUBMISSION_ACTIONS` (consumed by `VisitPage.tsx`) and `PROGRAMME_SESSIONS`.
 */

export type ProgrammePhaseId = 'phase-01' | 'phase-02' | 'phase-03';

export type ProgrammeStageVisualId =
  | 'registration'
  | 'ppt'
  | 'selection'
  | 'confirmation'
  | 'preparation'
  | 'inauguration'
  | 'stall-allotment'
  | 'project-setup'
  | 'showcase'
  | 'lunch-break'
  | 'result-declaration'
  | 'finale';

export type ProgrammeAvailability = 'upcoming' | 'pending-portal' | 'tba';

export interface ProgrammeStageConfig {
  id: string;
  phaseId: ProgrammePhaseId;
  /** Continuous stage number across the entire exhibition (`01` through `12`). */
  number: string;
  title: string;
  /** Optional single-line subordinate metadata (no long paragraphs). */
  meta?: string;
  /** Visual slot rendered inside the dedicated 16:10 (or 21:9 panoramic) canvas. */
  visual: ProgrammeStageVisualId;
  /** Future cinematic refinement batch identifier (e.g. `B01`, `C01`, `D04`). */
  batchSlot: string;
  /** Whether stage occupies the full-width panoramic 21:9 finale slot. */
  panoramic?: boolean;
  /** Optional confirmed date/time — keep undefined until officially released. */
  date?: string;
  timeIST?: string;
  mode: 'online' | 'preparation' | 'on-campus';
  availability: ProgrammeAvailability;
  /** Accessible description for screen readers while visible UI stays minimal. */
  ariaDescription: string;
}

export interface ProgrammePhaseConfig {
  id: ProgrammePhaseId;
  eyebrow: string;
  label: string;
  headingLine1: string;
  headingEmphasis: string;
  theme: 'ivory' | 'blueprint' | 'navy';
  layout: 'three-col' | 'two-col-centered' | 'exhibition-rows';
  stages: ProgrammeStageConfig[];
}

export interface ProgrammeAction {
  id: string;
  label: string;
  /** Existing internal route or official external URL; `null` indicates pending confirmation. */
  href: string | null;
  isExternal?: boolean;
  variant: 'primary' | 'secondary';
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
  categoryLink?: { label: string; to: string };
  isProvisional: boolean;
}

export const PROGRAMME_INTRO = {
  chapterIndex: CHAPTER.programme,
  chapterLabel: 'Event Programme',
  heading: {
    line1: 'From Ideas to',
    line2Emphasis: 'Reality.',
  },
  description: 'Register. Create. Showcase. Celebrate.',
  datesLabel: EVENT.date === 'Announcing soon' ? 'Dates Announcing Soon' : EVENT.date,
  printDisclaimer:
    'Dates, timings, room allocations, and award details will be published once officially confirmed.',
} as const;

export const PREPARATION_WINDOW_MILESTONES = [
  { id: 'confirmed', label: 'Selection Confirmed' },
  { id: 'window', label: 'Preparation Window' },
  { id: 'exhibition', label: 'Exhibition Day' },
] as const;

/**
 * Configurable online registration & submission links.
 * Replace `null` with official verified URLs when released.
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

export const PROGRAMME_PHASES: ProgrammePhaseConfig[] = [
  {
    id: 'phase-01',
    eyebrow: '01 / ONLINE PHASE',
    label: 'ONLINE REGISTRATION & SELECTION',
    headingLine1: 'Every Innovation',
    headingEmphasis: 'Starts Here.',
    theme: 'ivory',
    layout: 'three-col',
    stages: [
      {
        id: 'registration',
        phaseId: 'phase-01',
        number: '01',
        title: 'Registration',
        meta: 'Online · Portal pending',
        visual: 'registration',
        batchSlot: 'B01',
        mode: 'online',
        availability: 'pending-portal',
        ariaDescription: 'Stage 01: Online team registration.',
      },
      {
        id: 'ppt-submission',
        phaseId: 'phase-01',
        number: '02',
        title: 'PPT Submission',
        meta: 'Online · Portal pending',
        visual: 'ppt',
        batchSlot: 'B02',
        mode: 'online',
        availability: 'pending-portal',
        ariaDescription: 'Stage 02: Online presentation and idea deck submission.',
      },
      {
        id: 'online-selection',
        phaseId: 'phase-01',
        number: '03',
        title: 'Online Selection',
        meta: 'Online screening',
        visual: 'selection',
        batchSlot: 'B03',
        mode: 'online',
        availability: 'upcoming',
        ariaDescription: 'Stage 03: Online screening and shortlisting of submitted ideas.',
      },
    ],
  },
  {
    id: 'phase-02',
    eyebrow: '02 / PREPARATION PHASE',
    label: 'CONFIRMATION & PREPARATION',
    headingLine1: 'From Selection to',
    headingEmphasis: 'Creation.',
    theme: 'blueprint',
    layout: 'two-col-centered',
    stages: [
      {
        id: 'selection-confirmation',
        phaseId: 'phase-02',
        number: '04',
        title: 'Selection Confirmation',
        meta: 'Shortlist notice',
        visual: 'confirmation',
        batchSlot: 'C01',
        mode: 'preparation',
        availability: 'upcoming',
        ariaDescription: 'Stage 04: Official confirmation for shortlisted teams.',
      },
      {
        id: 'project-preparation',
        phaseId: 'phase-02',
        number: '05',
        title: 'Project Preparation',
        meta: 'Prototype development',
        visual: 'preparation',
        batchSlot: 'C02',
        mode: 'preparation',
        availability: 'upcoming',
        ariaDescription: 'Stage 05: Engineering model and prototype build before exhibition day.',
      },
    ],
  },
  {
    id: 'phase-03',
    eyebrow: '03 / EXHIBITION DAY',
    label: 'ON CAMPUS · EXHIBITION DAY',
    headingLine1: 'Where Ideas Come',
    headingEmphasis: 'Alive.',
    theme: 'navy',
    layout: 'exhibition-rows',
    stages: [
      {
        id: 'inauguration',
        phaseId: 'phase-03',
        number: '06',
        title: 'Inauguration',
        meta: EVENT.venue,
        visual: 'inauguration',
        batchSlot: 'D01',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Stage 06: On-campus inauguration and official launch of RRGI TechExpo.',
      },
      {
        id: 'stall-allotment',
        phaseId: 'phase-03',
        number: '07',
        title: 'Stall Allotment',
        meta: 'Zones 01–07',
        visual: 'stall-allotment',
        batchSlot: 'D02',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Stage 07: Assignment of exhibition spaces across Zones 01 to 07.',
      },
      {
        id: 'project-setup',
        phaseId: 'phase-03',
        number: '08',
        title: 'Project Setup',
        meta: 'On campus',
        visual: 'project-setup',
        batchSlot: 'D03',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Stage 08: Physical installation and calibration of student projects.',
      },
      {
        id: 'exhibition-evaluation',
        phaseId: 'phase-03',
        number: '09',
        title: 'Exhibition & Evaluation',
        meta: 'Zones 01–07',
        visual: 'showcase',
        batchSlot: 'D04',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Stage 09: Live public exhibition showcase and project evaluation.',
      },
      {
        id: 'lunch-break',
        phaseId: 'phase-03',
        number: '10',
        title: 'Lunch Break',
        meta: 'Campus dining',
        visual: 'lunch-break',
        batchSlot: 'D05',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Stage 10: Scheduled lunch interval for participants and guests.',
      },
      {
        id: 'result-declaration',
        phaseId: 'phase-03',
        number: '11',
        title: 'Result Declaration',
        meta: 'Schedule pending',
        visual: 'result-declaration',
        batchSlot: 'D06',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Stage 11: Announcement of final exhibition results once confirmed.',
      },
      {
        id: 'prize-closing-ceremony',
        phaseId: 'phase-03',
        number: '12',
        title: 'Prize & Closing Ceremony',
        visual: 'finale',
        batchSlot: 'D07',
        panoramic: true,
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Stage 12: Panoramic closing ceremony and celebration of participants.',
      },
    ],
  },
];

/** Flat chronological list of all 12 stages for print & data lookups. */
export const PROGRAMME_ALL_STAGES: ProgrammeStageConfig[] = PROGRAMME_PHASES.flatMap(
  (phase) => phase.stages,
);

/** Backward-compatible session list aligned to the 12-stage chronological flow. */
export const PROGRAMME_SESSIONS: ProgrammeSession[] = PROGRAMME_ALL_STAGES.map((stage) => ({
  id: stage.id,
  dayId: stage.phaseId,
  time: stage.number,
  duration: stage.phaseId === 'phase-01' ? 'Online Phase' : stage.phaseId === 'phase-02' ? 'Preparation Phase' : 'Exhibition Day',
  title: stage.title,
  venue: stage.meta ?? (stage.mode === 'online' ? 'Online' : EVENT.venue),
  category: stage.batchSlot,
  summary: stage.ariaDescription,
  isProvisional: stage.availability !== 'upcoming',
}));
