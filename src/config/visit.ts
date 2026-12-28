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
  primaryDateDisplay: 'Announcing Soon',
  primaryDateNote: 'Official event date reveal coming shortly.',
  details: [
    {
      label: 'Venue',
      value: 'Main Campus Atrium',
      note: 'Spanning seven engineering disciplines plus the North Gallery Wing.',
    },
    {
      label: 'Showcase Hours',
      value: 'Full-Day Event',
      note: 'Exact opening and live demo slot timings will be shared ahead of launch.',
    },
    {
      label: 'Admission',
      value: 'Open Campus Showcase',
      note: 'Families, alumni, educators, and curious guests are warmly invited.',
    },
    {
      label: 'Accessibility',
      value: 'Step-Free Pathways',
      note: 'Spacious aisles and welcome desk guidance throughout the Main Atrium.',
    },
  ] satisfies VisitorDetail[],
  registrationNotice:
    'RRGI Exhibition 2026 welcomes campus visitors across every themed hall. Watch for the official date announcement and guest pass details here soon.',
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
        'The official exhibition date and hour-by-hour live demo schedule will be announced right here ahead of the event. Explore the Event Flow in the Programme section to see what to expect.',
    },
    {
      id: 'faq-explore',
      question: 'Can I preview exhibition zones and featured projects before visiting?',
      answer:
        'Yes. Browse the Exhibition and Projects pages to discover each themed zone, preview standout prototypes, and plan your route through the atrium.',
    },
    {
      id: 'faq-interactive',
      question: 'Are the exhibits hands-on and family friendly?',
      answer:
        'Absolutely. Many stalls feature live robotics runs, working solar rigs, interactive geometry puzzles, and studio installations built to engage visitors of all ages.',
    },
  ] satisfies VisitorFaqItem[],
} as const;
