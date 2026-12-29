// Public details shared by wayfinding, page headers, invitations and the programme.
export const EVENT = {
  name: 'RRGI Exhibition 2026',
  date: 'Announcing soon',
  submissionDeadlineIST: null as string | null,
  contact: null as string | null,
  /** Confirmed campus day in YYYY-MM-DD format. */
  campusDay: null as string | null,
  venue: 'Main Campus Atrium',
  admission: 'Open Campus Showcase',
} as const;

export const CHAPTER = {
  home: '01',
  about: '02',
  exhibition: '03',
  projects: '04',
  innovators: '05',
  programme: '06',
  gallery: '07',
  visit: '08',
} as const;
