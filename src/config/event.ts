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
  /** Hero material info card values (configurable without altering subpage defaults). */
  heroDate: 'Revealing Soon',
  heroVenue: 'RRGI, Lucknow',
  registrationFee: 'Revealing Soon',
  scope: 'PAN UTTAR PRADESH',
} as const;

export type SocialPlatform = 'instagram' | 'linkedin' | 'youtube' | 'x';

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  /** Populate only with confirmed public profile URLs. */
  url: string | null;
  /** Optional display handle (e.g. '@rrgitechexpo'). */
  handle?: string | null;
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  { platform: 'instagram', label: 'Instagram', url: null },
  { platform: 'linkedin', label: 'LinkedIn', url: null },
  { platform: 'youtube', label: 'YouTube', url: null },
  { platform: 'x', label: 'X', url: null },
];
