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
        const isSelected = hs.id === selectedHotspotId;
        return (
          <Html
            key={hs.id}
            position={[hs.localPosition[0], hs.localPosition[1], hs.localPosition[2]]}
            center
            occlude={false}
            distanceFactor={6}
            zIndexRange={[20, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectHotspot(hs.id);
              }}
              aria-label={`Inspect ${hs.label}`}
              aria-pressed={isSelected}
              title={hs.label}
              className={
                isSelected
                  ? 'w-8 h-8 sm:w-7 sm:h-7 rounded-full border-2 border-ivory bg-orange text-navy font-bold text-[11px] sm:text-[10px] leading-none flex items-center justify-center cursor-pointer shadow-sm transition-transform scale-110 focus-visible:outline-2 focus-visible:outline-ivory focus-visible:outline-offset-2'
                  : 'w-7 h-7 sm:w-6 sm:h-6 rounded-full border border-ivory/80 bg-[#101827]/85 text-ivory font-semibold text-[11px] sm:text-[10px] leading-none flex items-center justify-center cursor-pointer hover:border-orange hover:bg-navy transition-all focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2'
              }
            >
              {idx + 1}
            </button>
          </Html>
        );
      })}
    </group>
  );
}
