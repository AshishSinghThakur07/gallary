import { BIOTECH_DEFINITION } from '../scenes/biotechnology-healthcare/biotechConfig';
import { CIVIL_DEFINITION } from '../scenes/civil-engineering/civilConfig';
import { COMPUTING_DEFINITION } from '../scenes/computing-ai/computingConfig';
import { ELECTRONICS_DEFINITION } from '../scenes/electronics-communication/electronicsConfig';
import { ENERGY_DEFINITION } from '../scenes/energy-sustainability/energyConfig';
import { MECHANICAL_DEFINITION } from '../scenes/mechanical-engineering/mechanicalConfig';
import { ROBOTICS_DEFINITION } from '../scenes/robotics-mechatronics/roboticsConfig';
import type { IllustrationDefinition, IllustrationId } from '../types/illustration.types';

/**
 * Complete seven-discipline registry (IA-01 through IA-07).
 * Every engineering zone now renders an isolated 7-second cinematic
 * illustration sharing one WebGL canvas, controller, and studio rig.
 */
const ILLUSTRATION_DEFINITIONS: Record<IllustrationId, IllustrationDefinition> = {
  'computing-ai': COMPUTING_DEFINITION,
  'robotics-mechatronics': ROBOTICS_DEFINITION,
  'mechanical-engineering': MECHANICAL_DEFINITION,
  'electronics-communication': ELECTRONICS_DEFINITION,
  'civil-engineering': CIVIL_DEFINITION,
  'biotechnology-healthcare': BIOTECH_DEFINITION,
  'energy-sustainability': ENERGY_DEFINITION,
};

export function hasIllustrationForDiscipline(id: string): id is IllustrationId {
  return Object.prototype.hasOwnProperty.call(ILLUSTRATION_DEFINITIONS, id);
}

export function getIllustrationDefinition(
  id: IllustrationId,
): IllustrationDefinition | undefined {
  return ILLUSTRATION_DEFINITIONS[id];
}

export function getRegisteredIllustrationIds(): IllustrationId[] {
  return Object.keys(ILLUSTRATION_DEFINITIONS) as IllustrationId[];
}
