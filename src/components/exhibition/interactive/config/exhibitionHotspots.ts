import type { ExhibitionThemeId, Vec3 } from '../types/exhibition.types';

export interface ExhibitionHotspot {
  readonly id: string;
  readonly themeId: ExhibitionThemeId;
  readonly label: string;
  readonly functionSummary: string;
  readonly description: string;
  /** Stall-local anchor coordinate matching actual Phase 02 geometry positions. */
  readonly localPosition: Vec3;
}

/**
 * Centralized educational hotspot registry across all seven disciplines (30 total).
 * Strictly factual engineering descriptions — zero invented student project names,
 * zero fabricated specs, and zero unsupported performance claims.
 */
export const EXHIBITION_HOTSPOTS: readonly ExhibitionHotspot[] = [
  // ZONE 01 — Computing & AI (4)
  {
    id: 'comp-processor',
    themeId: 'computing-ai',
    label: 'Processor (CPU)',
    functionSummary: 'Instruction execution core',
    description:
      'Seats vertically into the motherboard socket beneath a finned heatsink and fan to manage heat dissipation during computation.',
    localPosition: [-0.01, 0.91, 0.1],
  },
  {
    id: 'comp-motherboard',
    themeId: 'computing-ai',
    label: 'Motherboard',
    functionSummary: 'Primary system interconnect',
    description:
      'Multilayer printed circuit board linking the processor socket, memory slots, expansion buses, and power delivery components.',
    localPosition: [0.06, 0.81, 0.24],
  },
  {
    id: 'comp-memory',
    themeId: 'computing-ai',
    label: 'Memory Modules',
    functionSummary: 'High-speed working storage',
    description:
      'Holds active program instructions and data close to the processor for fast read and write access during operation.',
    localPosition: [0.24, 0.86, 0.1],
  },
  {
    id: 'comp-server',
    themeId: 'computing-ai',
    label: 'Server Infrastructure',
    functionSummary: 'Rack-mounted compute units',
    description:
      'Consolidated enclosures providing reliable ventilation, organized cabling, and status indicators for shared digital workloads.',
    localPosition: [1.04, 0.92, -0.02],
  },

  // ZONE 02 — Robotics & Mechatronics (5)
  {
    id: 'rob-base',
    themeId: 'robotics-mechatronics',
    label: 'Base Joint',
    functionSummary: 'Azimuth rotation axis',
    description:
      'Heavy bolted mounting base and rotating turret that pivot the entire robotic manipulator smoothly across its operating envelope.',
    localPosition: [-0.26, 0.91, 0.08],
  },
  {
    id: 'rob-shoulder',
    themeId: 'robotics-mechatronics',
    label: 'Shoulder Joint',
    functionSummary: 'Primary reach actuator',
    description:
      'High-torque bearing housing driving the upper arm forward and upward toward the intake and placement stations.',
    localPosition: [-0.26, 1.05, 0.14],
  },
