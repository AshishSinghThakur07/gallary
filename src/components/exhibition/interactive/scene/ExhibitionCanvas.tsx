import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExhibitionQualityProfile } from '../config/exhibitionQualityConfig';
import type {
  CameraPreset,
  CameraViewMode,
  ExhibitionThemeId,
  ManualCameraCommand,
} from '../types/exhibition.types';
import { ExhibitionScene } from './ExhibitionScene';

export interface ExhibitionCanvasProps {
  profile: ExhibitionQualityProfile;
  activeThemeId: ExhibitionThemeId;
  viewMode: CameraViewMode;
  cameraPreset: CameraPreset;
  isDemoPlaying: boolean;
  isManualControl: boolean;
  isTourActive: boolean;
  zoomOffset: number;
  selectedHotspotId: string | null;
  hotspotFocusedId: string | null;
  manualCommand: ManualCameraCommand | null;
  reducedMotion: boolean;
  demoTimeRef: { current: number };
  onSelectTheme: (id: ExhibitionThemeId) => void;
  onSelectHotspot: (id: string) => void;
  onManualInteract?: () => void;
  onTransitionComplete?: () => void;
  onSceneReady?: () => void;
  onContextLost: () => void;
  onContextRestored?: () => void;
}

/**
 * Lazy-loaded R3F `<Canvas>` shell keeping Three.js / Drei / R3F completely
 * isolated from the initial homepage JS bundle.
 */
export function ExhibitionCanvas({
  profile,
  activeThemeId,
  viewMode,
  cameraPreset,
  isDemoPlaying,
  isManualControl,
  isTourActive,
  zoomOffset,
  selectedHotspotId,
  hotspotFocusedId,
  manualCommand,
  reducedMotion,
  demoTimeRef,
  onSelectTheme,
  onSelectHotspot,
  onManualInteract,
  onTransitionComplete,
  onSceneReady,
  onContextLost,
  onContextRestored,
}: ExhibitionCanvasProps) {
