/**
 * Authoritative named labels for the unified AN-10 GSAP Master Entrance Timeline.
 * Eliminates scattered hardcoded delay offsets across stage controllers.
 */
export const TIMELINE_LABELS = {
  entranceStart: 'entrance:start',
  blueprintStart: 'blueprint:start',
  blueprintComplete: 'blueprint:complete',
  platformStart: 'platform:start',
  platformComplete: 'platform:complete',
  stallsStart: 'stalls:start',
  stallsComplete: 'stalls:complete',
  exhibitsStart: 'exhibits:start',
  exhibitsComplete: 'exhibits:complete',
  robotApproach: 'robot:approach',
  robotGrip: 'robot:grip',
  robotTransfer: 'robot:transfer',
  robotRelease: 'robot:release',
  robotComplete: 'robot:complete',
  lightingStart: 'lighting:start',
  lightingComplete: 'lighting:complete',
  /** Reserved extension slots for AN-11, AN-12 & AN-13. */
  brandingStart: 'branding:start',
  brandingComplete: 'branding:complete',
  transitionStart: 'transition:start',
  transitionComplete: 'transition:complete',
  entranceComplete: 'entrance:complete',
} as const;

export type TimelineLabelKey = (typeof TIMELINE_LABELS)[keyof typeof TIMELINE_LABELS];
