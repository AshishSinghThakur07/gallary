import { EVENT } from '@/config/event';

/**
 * Centralized Two-Day, 11-Tile Event Programme configuration for RRGI TECHEXPO.
 *
 * Consolidates all 12 original event activities cleanly into two chronological days:
 * - Day 1 (`phase-01`): 5 tiles (Registration, Idea & PPT Submission, Online Selection,
 *   Selection Confirmation, Project Preparation)
 * - Day 2 (`phase-03`, preserving legacy anchor): 6 tiles (Inauguration, Stall Allotment,
 *   Project Setup, Exhibition & Evaluation, Lunch Break, Results & Closing Ceremony)
 */

export type ProgrammePhaseId = 'phase-01' | 'phase-03';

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
  | 'results-ceremony';

export type ProgrammeAvailability = 'upcoming' | 'pending-portal' | 'tba';

export interface ProgrammeStageConfig {
  id: string;
  phaseId: ProgrammePhaseId;
  /** Chronological number within its day (`01`–`05` on Day 1, `01`–`06` on Day 2). */
  number: string;
  title: string;
  /** Optional single-line metadata used in print broadsheet & accessible summaries. */
  meta?: string;
  visual: ProgrammeStageVisualId;
  batchSlot: string;
  /** Whether tile spans full width on mobile (<768px). */
  mobileFull?: boolean;
  date?: string;
  timeIST?: string;
  mode: 'online' | 'preparation' | 'on-campus';
  availability: ProgrammeAvailability;
  ariaDescription: string;
}

export interface ProgrammePhaseConfig {
  id: ProgrammePhaseId;
  label: string;
  dayTitle: string;
  subtitle: string;
  stages: ProgrammeStageConfig[];
}

export interface ProgrammeAction {
  id: string;
  label: string;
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
  datesLabel: EVENT.date,
  printDisclaimer: 'Timings and room assignments will follow.',
} as const;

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
    label: 'Day 1 · Online submissions',
    dayTitle: 'Day 1',
    subtitle: 'Online Submissions',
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
        ariaDescription: 'Day 1, 01: Online team registration.',
      },
      {
        id: 'ppt-submission',
        phaseId: 'phase-01',
        number: '02',
        title: 'Idea & PPT Submission',
        meta: 'Online · Portal pending',
        visual: 'ppt',
        batchSlot: 'B02',
        mode: 'online',
        availability: 'pending-portal',
        ariaDescription: 'Day 1, 02: Online presentation and idea deck submission.',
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
        ariaDescription: 'Day 1, 03: Online screening and shortlisting of submitted ideas.',
      },
      {
        id: 'selection-confirmation',
        phaseId: 'phase-01',
        number: '04',
        title: 'Selection Confirmation',
        meta: 'Shortlist notice',
        visual: 'confirmation',
        batchSlot: 'C01',
        mode: 'preparation',
        availability: 'upcoming',
        ariaDescription: 'Day 1, 04: Official confirmation for shortlisted teams.',
      },
      {
        id: 'project-preparation',
        phaseId: 'phase-01',
        number: '05',
        title: 'Project Preparation',
        meta: 'Prototype development',
        visual: 'preparation',
        batchSlot: 'C02',
        mobileFull: true,
        mode: 'preparation',
        availability: 'upcoming',
        ariaDescription: 'Day 1, 05: Engineering model and prototype build before exhibition day.',
      },
    ],
  },
  {
    id: 'phase-03',
    label: 'Day 2 · Campus exhibition',
    dayTitle: 'Day 2',
    subtitle: 'Campus Exhibition',
    stages: [
      {
        id: 'inauguration',
        phaseId: 'phase-03',
        number: '01',
        title: 'Inauguration',
        meta: EVENT.venue,
        visual: 'inauguration',
        batchSlot: 'D01',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Day 2, 01: On-campus inauguration and official launch of RRGI TechExpo.',
      },
      {
        id: 'stall-allotment',
        phaseId: 'phase-03',
        number: '02',
        title: 'Stall Allotment',
        meta: 'Zones 01–07',
        visual: 'stall-allotment',
        batchSlot: 'D02',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Day 2, 02: Assignment of exhibition spaces across Zones 01 to 07.',
      },
      {
        id: 'project-setup',
        phaseId: 'phase-03',
        number: '03',
        title: 'Project Setup',
        meta: 'On campus',
        visual: 'project-setup',
        batchSlot: 'D03',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Day 2, 03: Physical installation and calibration of student projects.',
      },
      {
        id: 'exhibition-evaluation',
        phaseId: 'phase-03',
        number: '04',
        title: 'Exhibition & Evaluation',
        meta: 'Zones 01–07',
        visual: 'showcase',
        batchSlot: 'D04',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Day 2, 04: Live public exhibition showcase and project evaluation.',
      },
      {
        id: 'lunch-break',
        phaseId: 'phase-03',
        number: '05',
        title: 'Lunch Break',
        meta: 'Campus dining',
        visual: 'lunch-break',
        batchSlot: 'D05',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Day 2, 05: Scheduled lunch interval for participants and guests.',
      },
      {
        id: 'results-closing-ceremony',
        phaseId: 'phase-03',
        number: '06',
        title: 'Results & Closing Ceremony',
        meta: 'Schedule pending',
        visual: 'results-ceremony',
        batchSlot: 'D06',
        mode: 'on-campus',
        availability: 'tba',
        ariaDescription: 'Day 2, 06: Result declaration, prize distribution, and closing ceremony.',
      },
    ],
  },
];

export const PROGRAMME_ALL_STAGES: ProgrammeStageConfig[] = PROGRAMME_PHASES.flatMap(
  (phase) => phase.stages,
);

export const PROGRAMME_SESSIONS: ProgrammeSession[] = PROGRAMME_ALL_STAGES.map((stage) => ({
  id: stage.id,
  dayId: stage.phaseId,
  time: stage.number,
  duration: stage.phaseId === 'phase-01' ? 'Day 1 · Online submissions' : 'Day 2 · Campus exhibition',
  title: stage.title,
  venue: stage.meta ?? (stage.mode === 'online' ? 'Online' : EVENT.venue),
  category: stage.batchSlot,
  summary: stage.ariaDescription,
  isProvisional: stage.availability !== 'upcoming',
}));
