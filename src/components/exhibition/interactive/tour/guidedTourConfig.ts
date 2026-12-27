import { EXHIBITION_THEMES } from '../config/exhibitionThemes';

export const GUIDED_TOUR_TIMING = {
  openingDurationSec: 3.0,
  transitionDurationSec: 1.4,
  closingDurationSec: 3.0,
} as const;

export interface GuidedTourEstimate {
  readonly zoneCount: number;
  readonly demoTotalSec: number;
  readonly transitionTotalSec: number;
  readonly totalDurationSec: number;
}

export function getGuidedTourEstimate(): GuidedTourEstimate {
  const demoTotalSec = EXHIBITION_THEMES.reduce(
    (sum, t) => sum + t.demonstration.duration,
    0,
  );
  const transitionTotalSec =
    EXHIBITION_THEMES.length * GUIDED_TOUR_TIMING.transitionDurationSec;
  return {
    zoneCount: EXHIBITION_THEMES.length,
    demoTotalSec,
    transitionTotalSec: Number(transitionTotalSec.toFixed(1)),
    totalDurationSec: Number(
      (
        GUIDED_TOUR_TIMING.openingDurationSec +
        demoTotalSec +
        transitionTotalSec +
        GUIDED_TOUR_TIMING.closingDurationSec
      ).toFixed(1),
    ),
  };
}
