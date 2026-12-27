import { TIMELINE_LABELS } from '../animation/timelineLabels';

/**
 * Authoritative provisional master schedule for the ~4.0s Cinematic Isometric
 * Exhibition Assembly (AN-10).
 *
 * Notice overlapping choreography: robotic arm approach begins at 1.45s while
 * stalls finish settling, and transfer overlaps secondary exhibit formation so
 * the full sequence remains crisp, legible, and fast.
 */
export const MASTER_TIMELINE_CONFIG = {
  totalDurationSec: 4.0,
  assembledDurationSec: 3.0,
  devSlowTimeScale: 0.25,
  slots: {
    blueprint: { start: 0.0, duration: 0.5 },
    platform: { start: 0.5, duration: 0.5 },
    stalls: { start: 1.0, duration: 0.8 },
    robotics: { start: 1.45, duration: 1.25 },
    exhibits: { start: 1.8, duration: 0.7 },
    lighting: { start: 2.5, duration: 0.5 },
    /** Reserved slots populated by AN-12 / AN-11 / AN-13. */
    branding: { start: 3.0, duration: 0.5 },
    transition: { start: 3.5, duration: 0.5 },
  },
  labels: TIMELINE_LABELS,
} as const;

export type MasterStageName =
  | 'IDLE'
  | 'BLUEPRINT'
  | 'PLATFORM'
  | 'STALLS'
  | 'EXHIBITS'
  | 'ROBOTICS'
  | 'LIGHTING'
  | 'BRANDING'
  | 'TRANSITION'
  | 'COMPLETED';
