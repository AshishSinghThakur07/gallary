import { ACTIVE_EDITION } from './sponsors';

/**
 * Centralized Team & Institutional Leadership configuration for RRGI TECHEXPO.
 *
 * Strict data honesty policy:
 * - Do NOT fabricate names, designations, photographs, messages, or social URLs.
 * - Populate `TEAM_MEMBERS` only with verified, officially approved profiles.
 * - Supported roles and committee divisions are declared declaratively so adding
 *   records to `TEAM_MEMBERS` renders full portrait cards and category filters
 *   without editing component code.
 */

export type TeamCategory = 'dignitary' | 'committee';

export type DignitarySubcategory =
  | 'chairman'
  | 'vice-chairman'
  | 'executive-director'
  | 'director'
  | 'dean'
  | 'hods'
  | 'faculty-conveners';

export type CommitteeSubcategory =
  | 'faculty-coordinators'
  | 'lead-student-organizers'
  | 'technical-leads'
  | 'event-management'
  | 'sponsorship-outreach'
  | 'creative-media'
  | 'design-development'
  | 'operations'
  | 'volunteers';

export type TeamSubcategory = DignitarySubcategory | CommitteeSubcategory;

export interface TeamMemberPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface TeamMemberRecord {
  id: string;
  name: string;
  photo: TeamMemberPhoto | null;
  designation: string;
  department: string;
  category: TeamCategory;
  subcategory: TeamSubcategory;
  affiliation?: string;
  message?: string;
  socials?: {
    linkedin?: string;
    portfolio?: string;
  };
  priority: number;
  visible: boolean;
  edition: string;
}

export interface TeamSubcategoryMeta<T extends TeamSubcategory = TeamSubcategory> {
  id: T;
  label: string;
  shortNote: string;
}

export const COMMITTEE_ROLES: TeamSubcategoryMeta<CommitteeSubcategory>[] = [
  { id: 'faculty-coordinators', label: 'Faculty Coordinators', shortNote: 'Mentorship & coordination' },
  { id: 'lead-student-organizers', label: 'Lead Student Organizers', shortNote: 'Overall execution' },
  { id: 'technical-leads', label: 'Technical Leads', shortNote: 'Systems & live demos' },
  { id: 'event-management', label: 'Event Management Team', shortNote: 'Schedule & stage flow' },
  { id: 'sponsorship-outreach', label: 'Sponsorship & Outreach Team', shortNote: 'Partner relations' },
  { id: 'creative-media', label: 'Creative & Media Team', shortNote: 'Visuals & documentation' },
  { id: 'design-development', label: 'Design & Development Team', shortNote: 'Digital platform' },
  { id: 'operations', label: 'Operations Team', shortNote: 'Venue & logistics' },
  { id: 'volunteers', label: 'Volunteers', shortNote: 'Hospitality & desk support' },
];

/**
 * Verified team directory.
 * Add approved entries only — the page shows approved members automatically.
 */
export const TEAM_MEMBERS: TeamMemberRecord[] = [];

export function getVisibleTeamMembers(
  category: TeamCategory,
  subcategory?: TeamSubcategory | 'all',
  edition = ACTIVE_EDITION,
): TeamMemberRecord[] {
  return TEAM_MEMBERS.filter(
    (m) =>
      m.visible &&
      m.edition === edition &&
      m.category === category &&
      (!subcategory || subcategory === 'all' || m.subcategory === subcategory),
  ).sort((a, b) => a.priority - b.priority);
}
