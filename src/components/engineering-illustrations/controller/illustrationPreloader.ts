import type { ComponentType } from 'react';
import type { IllustrationId } from '../types/illustration.types';

/**
 * Shared dynamic-import registry for all seven discipline 3D scenes.
 * Keeps `InteractiveExhibition` lightweight (zero Three.js in main bundle)
 * while allowing targeted prefetching so switching disciplines
 * never stalls waiting for a lazy network chunk.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ILLUSTRATION_SCENE_LOADERS: Record<IllustrationId, () => Promise<{ default: ComponentType<any> }>> = {
  'computing-ai': () =>
    import('../scenes/computing-ai/ComputingAIScene').then((m) => ({
      default: m.ComputingAIScene,
    })),
  'robotics-mechatronics': () =>
    import('../scenes/robotics-mechatronics/RoboticsMechatronicsScene').then((m) => ({
      default: m.RoboticsMechatronicsScene,
    })),
  'mechanical-engineering': () =>
    import('../scenes/mechanical-engineering/MechanicalEngineeringScene').then((m) => ({
      default: m.MechanicalEngineeringScene,
    })),
  'electronics-communication': () =>
    import('../scenes/electronics-communication/ElectronicsCommunicationScene').then((m) => ({
      default: m.ElectronicsCommunicationScene,
    })),
  'civil-engineering': () =>
    import('../scenes/civil-engineering/CivilEngineeringScene').then((m) => ({
      default: m.CivilEngineeringScene,
    })),
  'biotechnology-healthcare': () =>
    import('../scenes/biotechnology-healthcare/BiotechnologyHealthcareScene').then((m) => ({
      default: m.BiotechnologyHealthcareScene,
    })),
  'energy-sustainability': () =>
    import('../scenes/energy-sustainability/EnergySustainabilityScene').then((m) => ({
      default: m.EnergySustainabilityScene,
    })),
};

const prefetched = new Set<IllustrationId>();

export function preloadIllustrationScene(id: IllustrationId): void {
  if (prefetched.has(id)) return;
  prefetched.add(id);
  void ILLUSTRATION_SCENE_LOADERS[id]().catch(() => {
    prefetched.delete(id);
  });
}
