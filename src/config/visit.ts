import { EVENT } from '@/config/event';
/**
 * Centralized Visitor Experience & FAQ configuration for RRGI Exhibition 2026.
 */

export interface VisitorDetail {
  label: string;
  value: string;
  note: string;
}

export interface VisitorFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const VISIT_INFO = {
  heading: {
    line1: 'Plan Your',
    line2Emphasis: 'Visit.',
  },
  subtitle:
    'Everything you need to experience RRGI Exhibition 2026 — venue access, showcase highlights, and answers to common visitor questions.',
  primaryDateDisplay: EVENT.date,
  primaryDateNote: 'Day 1 online · Day 2 on campus',
  details: [
    {
      label: 'Venue',
      value: EVENT.venue,
      note: 'Spanning seven engineering disciplines plus the North Gallery Wing.',
    },
    {
      label: 'Showcase Hours',
      value: 'Day 2 · On campus',
      note: 'Exact opening and live demo slot timings will be shared ahead of launch.',
    },
    {
      label: 'Admission',
      value: EVENT.admission,
      note: 'Families, alumni, educators, and curious guests are warmly invited.',
    },
    {
      label: 'Accessibility',
      value: 'Step-Free Pathways',
      note: 'Spacious aisles and welcome desk guidance throughout the venue.',
    },
  ] satisfies VisitorDetail[],
  registrationNotice:
    'RRGI Exhibition 2026 welcomes campus visitors on Day 2. Check here for guest pass updates.',
  faqs: [
    {
      id: 'faq-who',
      question: 'Who can attend RRGI Exhibition 2026?',
      answer:
        'Parents, families, alumni, educators, visiting schools, and friends of the community are warmly invited to explore all seven engineering disciplines and talk directly with student creators.',
    },
    {
      id: 'faq-timing',
      question: 'When will the exact dates and demo timings be released?',
      answer:
        'The official exhibition date and hour-by-hour live demo schedule will be announced right here ahead of the event. Explore the two-day programme to see what to expect.',
    },
    {
      id: 'faq-explore',
      question: 'Can I preview exhibition zones and featured projects before visiting?',
      answer:
        'Yes. Browse the Exhibition and Projects pages to discover each engineering discipline, preview standout prototypes, and plan your route through the atrium.',
    },
    {
      id: 'faq-interactive',
      question: 'Are the exhibits hands-on and family friendly?',
      answer:
        'Absolutely. Many stalls feature live robotics runs, working solar rigs, interactive geometry puzzles, and studio installations built to engage visitors of all ages.',
    },
  ] satisfies VisitorFaqItem[],
} as const;
