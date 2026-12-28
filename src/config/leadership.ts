import { CHAPTER } from './event';

/**
 * Centralized Institutional Identity & Leadership Message configuration
 * for RRGI Exhibition 2026.
 *
 * IMPORTANT: Do not fabricate leadership names, designations, portraits,
 * handwritten signatures, rankings, or attributed quotations.
 * Populate the optional fields below once official approved content is supplied.
 */

export interface LeadershipMessageRecord {
  id: string;
  /** Populate only with verified official name. */
  name?: string;
  /** Populate only with confirmed designation (e.g. Principal, Director, Chairman). */
  designation?: string;
  institution: string;
  /** Approved portrait image — when omitted, renders a refined text-led composition. */
  portrait?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    caption?: string;
  };
  /** Approved authentic signature image — omitted unless officially supplied. */
  signatureSrc?: string;
  /** Lead quotation or unattributed institutional excerpt. */
  excerptPrefix: string;
  excerptEmphasis: string;
  excerptSuffix: string;
  /** Concise body paragraphs accompanying the excerpt. */
  paragraphs: string[];
  /** Optional extended paragraphs revealed via accessible disclosure. */
  extendedParagraphs?: string[];
  isApproved: boolean;
}

export const LEADERSHIP_INTRO = {
  chapterIndex: CHAPTER.innovators,
  chapterLabel: 'A Message From Leadership',
  heading: {
    line1: 'Inspiring the Next',
    line2Emphasis: 'Generation.',
  },
  institutionLabel: 'RRGI',
  eventLabel: 'RRGI Exhibition 2026',
  officialWebsiteUrl: undefined as string | undefined,
  disclaimer:
    'Text-led provisional layout — official leadership message, confirmed name, designation, and approved portrait are pending.',
} as const;

export const PRIMARY_LEADERSHIP_MESSAGE: LeadershipMessageRecord = {
  id: 'primary-leadership',
  institution: 'RRGI — RRGI Exhibition 2026',
  excerptPrefix: 'Nurturing curiosity, disciplined inquiry, and the confidence to imagine ',
  excerptEmphasis: 'thoughtful solutions',
  excerptSuffix: ' for tomorrow.',
  paragraphs: [
    'This space is reserved for the verified leadership message introducing RRGI Exhibition 2026, celebrating experiential learning, creative collaboration, and the academic dedication of participating students.',
    'Once approved institutional remarks and a verified portrait photograph are supplied, this editorial spread will automatically transition into its full portrait-and-message layout.',
  ],
  isApproved: false,
};
