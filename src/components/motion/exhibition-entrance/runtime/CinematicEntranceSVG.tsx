import { useCallback, useEffect, useRef } from 'react';
import { useEntranceSlot } from '../controller/entranceSlotContext';
import { ExhibitionEntranceSVG } from '../fallback/ExhibitionEntranceSVG';
import type { SvgEntranceStage } from '../fallback/config/svgSceneConfig';

/**
 * Default-exported lazy runtime adapter for the standalone zero-Three.js SVG
 * exhibition entrance fallback, wired directly to AN-16/17 `EntranceSlotContext`.
 */
export default function CinematicEntranceSVG() {
  const slot = useEntranceSlot();
  const slotRef = useRef(slot);
  const generationRef = useRef(slot?.generation ?? 0);

  useEffect(() => {
    slotRef.current = slot;
  });

  const handleReady = useCallback(() => {
    const api = slotRef.current;
    if (!api || !api.isGenerationCurrent(generationRef.current)) return;
    api.markReady();
    api.markPlaying();
  }, []);

  const handleStageChange = useCallback((stage: SvgEntranceStage) => {
    if (stage === 'TRANSITION') {
      slotRef.current?.markTransitioning();
    }
  }, []);

  const handleComplete = useCallback(() => {
    const api = slotRef.current;
    if (!api || !api.isGenerationCurrent(generationRef.current)) return;
    api.complete();
  }, []);

  return (
    <ExhibitionEntranceSVG
      autoPlay
      timeScale={1.6}
      onReady={handleReady}
      onStageChange={handleStageChange}
      onComplete={handleComplete}
    />
  );
}
