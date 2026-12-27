import type { DemonstrationId, DemonstrationRegistration } from '../types/animation.types';

/**
 * Clean registry contract for Phase 02 engineering demonstration timelines.
 * Phase 01 registers zero active demonstrations by design.
 */
const registry = new Map<DemonstrationId, DemonstrationRegistration>();

export function registerDemonstration(def: DemonstrationRegistration): void {
  registry.set(def.id, def);
}

export function getDemonstration(id: DemonstrationId): DemonstrationRegistration | undefined {
  return registry.get(id);
}

export function listRegisteredDemonstrations(): readonly DemonstrationRegistration[] {
  return Array.from(registry.values());
}

export function clearDemonstrationRegistry(): void {
  registry.clear();
}
