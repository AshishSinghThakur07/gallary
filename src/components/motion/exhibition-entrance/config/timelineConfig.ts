import { TIMELINE_LABELS } from '../animation/timelineLabels';

/**
 * Authoritative 12.00-second master schedule for the Premium Cinematic
 * Entrance V3 (RRGI EXHIBITION 2026).
 *
 * Scenes 01–10:
 *   0.00–0.80s   Cinematic opening (studio & exhibition visible immediately)
 *   0.80–2.00s   Exhibition establishing shot (slow drift, gate readable)
 *   2.00–3.20s   Smooth physical dolly approach; arm starts at 2.00s
 *   3.20–4.60s   Robotic pickup close-up & flush clamp (carried=1 at 4.60s)
 *   4.60–6.50s   Controlled lift & unwrapped servo transfer tracking shot
 *   6.50–7.80s   Precision CPU placement, LED confirmation & release
 *   7.80–9.20s   Exhibition exploration glide past stalls; arm returns to rest
 *   9.20–10.40s  Smooth cinematic zoom-out revealing complete hall
 *   10.40–11.40s Final 1.00s brand appreciation hold
 *   11.40–12.00s Seamless 600ms sliding-gateway homepage transition
 */
export const MASTER_TIMELINE_CONFIG = {
  totalDurationSec: 12.0,
  assembledDurationSec: 10.4,
  devSlowTimeScale: 0.35,
  slots: {
    /** Kept for backward compatibility with dev construction inspector. */
    blueprint: { start: 0.0, duration: 0.5 },
    platform: { start: 0.5, duration: 0.5 },
    stalls: { start: 1.0, duration: 0.8 },
    /** Primary 12s hero mechanical operation (7.20s active motion). */
    robotics: { start: 2.0, duration: 7.2 },
    exhibits: { start: 1.8, duration: 0.7 },
    lighting: { start: 0.0, duration: 0.8 },
    branding: { start: 10.4, duration: 1.0 },
    transition: { start: 11.4, duration: 0.6 },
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
