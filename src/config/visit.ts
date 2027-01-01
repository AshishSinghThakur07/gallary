import { EVENT } from './event';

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

export const ACCESS: CampusAccess = {
  directions: 'NH-24, Sitapur Rd, Bakshi Ka Talab, Bhaisamau, Uttar Pradesh 226201',
  mapUrl:
    'https://www.google.com/maps?um=1&ie=UTF-8&fb=1&gl=in&sa=X&geocode=KdUnfwBzUZk5MdndFwCeD44N&daddr=NH-24,+Sitapur+Rd,+Bakshi+Ka+Talab,+Bhaisamau,+Uttar+Pradesh+226201',
};

export const VISITOR_FAQS: VisitorFaqItem[] = [
  { id: 'day', question: 'Which day should I visit?',
    answer: 'Day 2 is the on-campus exhibition with the opening ceremony, student exhibits, live demonstrations and closing ceremony.' },
  { id: 'entry', question: 'Do I need a pass?',
    answer: ACCESS.entryPolicy ?? 'Entry requirements are awaiting confirmation.' },
  { id: 'access', question: 'How can I plan an accessible visit?',
    answer: ACCESS.accessibleRoute ?? 'The campus team will confirm the accessible route here.' },
];

export const EXHIBITOR_FAQS: VisitorFaqItem[] = [
  { id: 'slides', question: 'What should I prepare for Day 1?',
    answer: 'Explain the problem, the idea, how it works and one practical application. Prepare a presentation for online submission.' },
  { id: 'submission', question: 'Where and when do I submit?',
    answer: EVENT.submissionDeadlineIST ? 'Submit by ' + EVENT.submissionDeadlineIST + ' IST.' :
      'Check the Day 1 programme for the submission link and deadline once announced.' },
  { id: 'display', question: 'When do teams demonstrate their projects?',
    answer: 'Teams present their work on campus on Day 2. Use the programme to see the order of sessions.' },
];
