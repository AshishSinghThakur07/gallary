/**
 * Public barrel for lightweight engineering-illustration metadata, controls,
 * and fallbacks. `EngineeringIllustrationViewer` is intentionally NOT
 * re-exported here so Three.js / R3F / Drei stay strictly code-split into an
 * async chunk via `lazy(() => import('.../EngineeringIllustrationViewer'))`.
 */
export { IllustrationControls } from './components/IllustrationControls';
export { IllustrationFallback } from './components/IllustrationFallback';
export { OverviewFallbackSVG } from './overview/OverviewFallbackSVG';
export { OVERVIEW_DISCIPLINES, OVERVIEW_CYCLE_SEC } from './overview/config/overviewLayout';
export {
  getIllustrationDefinition,
  getRegisteredIllustrationIds,
  hasIllustrationForDiscipline,
} from './controller/illustrationRegistry';
export { createIllustrationController } from './controller/illustrationController';
export { COMPUTING_DEFINITION, COMPUTING_LAYOUT, COMPUTING_CAMERA_RIG } from './scenes/computing-ai/computingConfig';
export { evaluateComputingTimeline } from './scenes/computing-ai/computingTimeline';
export type {
  IllustrationControllerSnapshot,
  IllustrationDefinition,
  IllustrationId,
  IllustrationQualityTier,
  IllustrationStageMarker,
} from './types/illustration.types';
