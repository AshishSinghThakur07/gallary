import { TIMELINE_LABELS } from '../animation/timelineLabels';

/**
 * Authoritative 10.00-second master schedule for the Cinematic Industrial
 * Robotics Exhibition Launch (RRGI EXHIBITION 2026).
 *
 * Scenes 01–08:
 *   0.00–0.90s  Establishing wide shot (full exhibition lit & ready)
 *   0.90–2.00s  Camera push-in; robotic arm starts approach at 1.00s
 *   2.00–3.25s  Precision CPU pickup & flush clamp (carried=1 at 3.25s)
 *   3.25–5.20s  Mechanical lift & smooth servo transfer across aisle
 *   5.20–6.65s  Alignment, slow descent, PCB placement & symmetrical release
 *   6.65–8.15s  Retract, return to rest, cinematic dolly-out reveal
 *   8.15–9.40s  Premium RRGI EXHIBITION 2026 editorial branding reveal
 *   9.40–10.00s Seamless sliding-gateway handoff into Warm Ivory homepage
 */
export const MASTER_TIMELINE_CONFIG = {
  totalDurationSec: 10.0,
  assembledDurationSec: 8.15,
  devSlowTimeScale: 0.35,
  slots: {
    /** Kept for backward compatibility with dev construction inspector. */
    blueprint: { start: 0.0, duration: 0.5 },
    platform: { start: 0.5, duration: 0.5 },
    stalls: { start: 1.0, duration: 0.8 },
    /** Primary 10s hero mechanical operation (7.15s active motion). */
    robotics: { start: 1.0, duration: 7.15 },
    exhibits: { start: 1.8, duration: 0.7 },
    lighting: { start: 0.0, duration: 0.9 },
    branding: { start: 8.15, duration: 1.25 },
    transition: { start: 9.4, duration: 0.6 },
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
