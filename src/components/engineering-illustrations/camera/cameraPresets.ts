import type {
  IllustrationCameraPose,
  ResponsiveCameraRigConfig,
} from '../types/illustration.types';

export function resolveResponsiveBasePose(
  config: ResponsiveCameraRigConfig,
  aspect: number,
): IllustrationCameraPose {
  return aspect >= config.minAspectForDesktop ? config.desktop : config.mobile;
}

export function lerpNumber(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
