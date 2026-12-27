import { useMemo } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
  detectExhibitionQualityTier,
  EXHIBITION_QUALITY_PROFILES,
  type ExhibitionQualityProfile,
} from '../config/exhibitionQualityConfig';

export function useExhibitionQuality(): ExhibitionQualityProfile {
  const prefersReducedMotion = useReducedMotion();

  return useMemo(() => {
    const tier = detectExhibitionQualityTier(prefersReducedMotion);
    return EXHIBITION_QUALITY_PROFILES[tier];
  }, [prefersReducedMotion]);
}
