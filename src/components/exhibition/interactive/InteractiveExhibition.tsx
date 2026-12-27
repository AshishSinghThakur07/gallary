import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ArrowRight, Crosshair, X } from 'lucide-react';
import { SectionChapter } from '@/components';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { STALL_DEMO_META } from './animation/demoMetadata';
import { getHotspotById, getHotspotsForTheme } from './config/exhibitionHotspots';
import { EXHIBITION_BRAND, EXHIBITION_PALETTE } from './config/exhibitionSceneConfig';
import { EXHIBITION_THEMES, getExhibitionThemeById } from './config/exhibitionThemes';
import { ExhibitionControls } from './controls/ExhibitionControls';
import { ExhibitionPlaybackBar } from './controls/ExhibitionPlaybackBar';
import { ExhibitionFallback } from './fallback/ExhibitionFallback';
import { useExhibitionController } from './hooks/useExhibitionController';
import { useExhibitionQuality } from './hooks/useExhibitionQuality';
import { useExhibitionVisibility } from './hooks/useExhibitionVisibility';
import { getGuidedTourEstimate } from './tour/guidedTourConfig';
import type { ExhibitionThemeId } from './types/exhibition.types';

const ExhibitionCanvas = lazy(() => import('./scene/ExhibitionCanvas'));

class ExhibitionErrorBoundary extends Component<
  { fallback: ReactNode; onError?: (err: Error) => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  componentDidCatch(error: Error): void {
    this.props.onError?.(error);
  }
  render(): ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

/**
 * RRGI EXHIBITION 2026 — Interactive Seven-Discipline 3D Exhibition Experience.
 * Phase 03: Adds collision-safe spline transitions, multi-domain state controller,
 * premium playback bar, manual CameraControls orbit, ~76.8s guided tour, and
 * 30 accessible engineering hotspots synchronized with world-space pins.
 */
export function InteractiveExhibition() {
  const prefersReducedMotion = useReducedMotion();
  const { controller, snapshot } = useExhibitionController('computing-ai', 'overview');
  const qualityProfile = useExhibitionQuality();
  const tourEstimate = useMemo(() => getGuidedTourEstimate(), []);

  const sectionRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const mobileListRef = useRef<HTMLDivElement>(null);

  const [contextLost, setContextLost] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExpandedFallback, setIsExpandedFallback] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [showManualHint, setShowManualHint] = useState(true);

  const isAnyFullscreen = isFullscreen || isExpandedFallback;

  const canUseWebGL = qualityProfile.tier !== 'FALLBACK' && !contextLost;
  const isVisible = useExhibitionVisibility(viewportRef, canUseWebGL);

  const activeTheme = getExhibitionThemeById(snapshot.activeThemeId);
  const demoMeta = STALL_DEMO_META[activeTheme.id];
  const activeHotspots = useMemo(() => getHotspotsForTheme(activeTheme.id), [activeTheme.id]);
  const selectedHotspot = getHotspotById(snapshot.selectedHotspotId);
  const isOverview = snapshot.viewMode === 'overview';
  const demoTimeRef = controller.getDemoTimeRef();

  // Keep controller lifecycle aligned with fallback state
  useEffect(() => {
    if (!canUseWebGL) {
      controller.markFallback('Schematic architectural preview active');
    }
