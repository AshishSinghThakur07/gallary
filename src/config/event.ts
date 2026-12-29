// Public details shared by wayfinding, page headers, invitations and the programme.
export const EVENT = {
  name: 'RRGI TECHEXPO',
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
  programme: '05',
  gallery: '06',
  visit: '07',
} as const;
