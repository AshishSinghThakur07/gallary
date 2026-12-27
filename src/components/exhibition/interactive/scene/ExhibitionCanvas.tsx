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
  return (
    <Canvas
      frameloop="demand"
      dpr={[profile.dpr[0], profile.dpr[1]]}
      shadows={profile.enableShadows ? 'percentage' : false}
      camera={{
        position: [
          cameraPreset.position[0],
          cameraPreset.position[1],
          cameraPreset.position[2],
        ],
        fov: cameraPreset.fov,
        near: 0.25,
        far: 120,
      }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          onContextLost();
        });
        gl.domElement.addEventListener('webglcontextrestored', () => {
          onContextRestored?.();
        });
      }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <ExhibitionScene
        profile={profile}
        activeThemeId={activeThemeId}
        viewMode={viewMode}
        cameraPreset={cameraPreset}
        isDemoPlaying={isDemoPlaying}
        isManualControl={isManualControl}
        isTourActive={isTourActive}
        zoomOffset={zoomOffset}
        selectedHotspotId={selectedHotspotId}
        hotspotFocusedId={hotspotFocusedId}
        manualCommand={manualCommand}
        reducedMotion={reducedMotion}
        demoTimeRef={demoTimeRef}
        onSelectTheme={onSelectTheme}
        onSelectHotspot={onSelectHotspot}
        onManualInteract={onManualInteract}
        onTransitionComplete={onTransitionComplete}
        onSceneReady={onSceneReady}
      />
    </Canvas>
  );
}

export default ExhibitionCanvas;
