import { EVENT } from './event';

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

// Add only confirmed, public information from the organisers.
interface CampusAccess {
  directions?: string;
  gate?: string;
  mapUrl?: string;
  hoursIST?: string;
  entryPolicy?: string;
  accessibleRoute?: string;
  accessibilityEmail?: string;
  helpDesk?: string;
  contactEmail?: string;
}

export const ACCESS: CampusAccess = {};

export const VISITOR_FAQS: VisitorFaqItem[] = [
  { id: 'day', question: 'Which day should I visit?',
    answer: 'Day 2 is the on-campus exhibition with the opening ceremony, student exhibits, live demonstrations and closing ceremony.' },
  { id: 'entry', question: 'Do I need a pass?',
    answer: ACCESS.entryPolicy ?? 'Entry requirements are awaiting confirmation. The invitation on the homepage is decorative and does not serve as an entry pass.' },
  { id: 'access', question: 'How can I plan an accessible visit?',
    answer: ACCESS.accessibleRoute ?? 'The campus team has yet to confirm the accessible route. Check this page for access instructions before travelling.' },
];

export const EXHIBITOR_FAQS: VisitorFaqItem[] = [
  { id: 'slides', question: 'What should I prepare for Day 1?',
    answer: 'Explain the problem, the idea, how it works and one practical application. Prepare a presentation for online submission.' },
  { id: 'submission', question: 'Where and when do I submit?',
    answer: EVENT.submissionDeadlineIST ? 'Submit by ' + EVENT.submissionDeadlineIST + ' IST.' :
      'The deadline is pending. The Day 1 programme will list the official submission link and file requirements when available.' },
  { id: 'display', question: 'When do teams demonstrate their projects?',
    answer: 'Teams present their work on campus on Day 2. Use the programme to see the order of sessions.' },
];

// Preserve the public configuration shape for other catalogue consumers.
export const VISIT_INFO = {
  heading: { line1: 'Plan Your', line2Emphasis: 'Visit.' },
  subtitle: 'Plan your visit to the campus exhibition.',
  primaryDateDisplay: EVENT.date,
  primaryDateNote: 'Day 1 online · Day 2 on campus',
  details: [
    { label: 'Venue', value: EVENT.venue, note: ACCESS.directions ?? '' },
    { label: 'Admission', value: EVENT.admission, note: ACCESS.entryPolicy ?? 'Entry policy pending' },
  ] satisfies VisitorDetail[],
  registrationNotice: ACCESS.entryPolicy ?? 'Entry policy pending',
  faqs: VISITOR_FAQS,
};
