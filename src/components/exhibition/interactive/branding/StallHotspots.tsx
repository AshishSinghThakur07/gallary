import { Html } from '@react-three/drei';
import { getHotspotsForTheme } from '../config/exhibitionHotspots';
import type { ExhibitionTheme } from '../types/exhibition.types';

export interface StallHotspotsProps {
  theme: ExhibitionTheme;
  selectedHotspotId: string | null;
  visible: boolean;
  onSelectHotspot: (id: string) => void;
}

/**
 * Restrained world-space interactive hotspots attached strictly to the active
 * stall (hidden during active cinematic playback to avoid clutter).
 * Accessible keyboard equivalents live inside the dynamic info panel below.
 */
export function StallHotspots({
  theme,
  selectedHotspotId,
  visible,
  onSelectHotspot,
}: StallHotspotsProps) {
  if (!visible) return null;

  const hotspots = getHotspotsForTheme(theme.id);

  return (
    <group
      name={`Hotspots-${theme.code}`}
      position={[theme.transform.position[0], theme.transform.position[1], theme.transform.position[2]]}
      rotation={[theme.transform.rotation[0], theme.transform.rotation[1], theme.transform.rotation[2]]}
    >
      {hotspots.map((hs, idx) => {
