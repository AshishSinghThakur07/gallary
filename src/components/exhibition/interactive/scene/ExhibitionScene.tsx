import { useEffect, useMemo } from 'react';
import { EXHIBITION_THEMES, getExhibitionThemeById } from '../config/exhibitionThemes';
import type { ExhibitionQualityProfile } from '../config/exhibitionQualityConfig';
import type {
  CameraPreset,
  CameraViewMode,
  ExhibitionThemeId,
  ManualCameraCommand,
} from '../types/exhibition.types';
import { ExhibitionGateSign } from '../branding/ExhibitionGateSign';
import { StallHotspots } from '../branding/StallHotspots';
import { AdaptiveDprMonitor } from '../camera/AdaptiveDprMonitor';
import { ExhibitionCameraRig } from '../camera/ExhibitionCameraRig';
import { ExhibitionEnvironment } from '../environment/ExhibitionEnvironment';
import { ExhibitionLighting } from '../environment/ExhibitionLighting';
import { createExhibitionMaterialLibrary } from '../environment/exhibitionMaterials';
import { BiotechnologyStallBay } from '../stalls/biotechnology/BiotechnologyStallBay';
import { CivilStallBay } from '../stalls/civil/CivilStallBay';
import { ComputingStallBay } from '../stalls/computing/ComputingStallBay';
import { ElectronicsStallBay } from '../stalls/electronics/ElectronicsStallBay';
import { MechanicalStallBay } from '../stalls/mechanical/MechanicalStallBay';
import { RoboticsStallBay } from '../stalls/robotics/RoboticsStallBay';
import { SustainabilityStallBay } from '../stalls/sustainability/SustainabilityStallBay';
import { ExhibitionPlatform } from './ExhibitionPlatform';
import { ExhibitionStall } from './ExhibitionStall';

export interface ExhibitionSceneProps {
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
}

/**
 * Connected seven-stall 3D engineering exhibition hall (Phase 03).
 * Integrates spline transitions, optional manual CameraControls orbit, and
 * active-stall-only educational hotspots hidden during cinematic playback.
 */
export function ExhibitionScene({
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
}: ExhibitionSceneProps) {
  const materials = useMemo(() => createExhibitionMaterialLibrary(), []);

  useEffect(() => {
    onSceneReady?.();
    return () => {
      materials.dispose();
    };
  }, [materials, onSceneReady]);

  const activeTheme = getExhibitionThemeById(activeThemeId);
  // Show interactive 3D hotspots only on active stall when NOT actively playing / touring
  const showHotspots = viewMode !== 'overview' && !isDemoPlaying && !isTourActive;

