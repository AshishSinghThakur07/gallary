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
  {
    id: 'rob-elbow',
    themeId: 'robotics-mechatronics',
    label: 'Elbow Joint',
    functionSummary: 'Articulated forearm hinge',
    description:
      'Coordinates with the shoulder joint via analytical inverse kinematics so the wrist stays clear of obstacles during transfer.',
    localPosition: [-0.14, 1.38, 0.1],
  },
  {
    id: 'rob-effector',
    themeId: 'robotics-mechatronics',
    label: 'End-Effector Wrist',
    functionSummary: 'Vertical orientation compensation',
    description:
      'Counter-rotates against shoulder and elbow pitch so carried components remain level throughout pickup, transfer, and placement.',
    localPosition: [0.12, 1.18, 0.08],
  },
  {
    id: 'rob-gripper',
    themeId: 'robotics-mechatronics',
    label: 'Parallel-Jaw Gripper',
    functionSummary: 'Precision clamping mechanism',
    description:
      'Linearly opposes both jaws flush against the payload dimensions to grasp and release without penetrating the component.',
    localPosition: [0.28, 0.9, 0.16],
  },

  // ZONE 03 — Mechanical Engineering (4)
  {
    id: 'mech-piston',
    themeId: 'mechanical-engineering',
    label: 'Piston & Rings',
    functionSummary: 'Reciprocating chamber element',
    description:
      'Travels vertically inside the cylinder sleeve with compression rings sealing the upper chamber in the cutaway model.',
    localPosition: [-0.15, 1.06, 0.06],
  },
  {
    id: 'mech-rod',
    themeId: 'mechanical-engineering',
    label: 'Connecting Rod',
    functionSummary: 'Motion-conversion linkage',
    description:
      'Links the reciprocating piston wrist pin to the offset crankpin, maintaining a rigid mechanical distance at every angle.',
    localPosition: [-0.01, 0.96, 0.08],
  },
  {
    id: 'mech-crank',
    themeId: 'mechanical-engineering',
    label: 'Crankshaft',
    functionSummary: 'Rotational power shaft',
    description:
      'Converts linear piston movement into smooth rotational motion paired with a heavy flywheel for momentum continuity.',
    localPosition: [0.24, 0.89, 0.08],
  },
  {
    id: 'mech-gears',
    themeId: 'mechanical-engineering',
    label: 'Gear Transmission',
    functionSummary: '18:12 external spur mesh',
    description:
      'Paired toothed gears rotating in opposite directions at a fixed speed ratio determined strictly by their tooth counts.',
    localPosition: [1.02, 1.04, -0.06],
  },

  // ZONE 04 — Electronics & Communication (4)
  {
    id: 'elec-pcb',
    themeId: 'electronics-communication',
    label: 'Printed Circuit Board',
    functionSummary: 'Copper bus & mounting plane',
    description:
      'Routes electrical traces between connectors, passive components, regulator hardware, and the central microcontroller.',
    localPosition: [-0.28, 0.91, 0.22],
  },
  {
    id: 'elec-mcu',
    themeId: 'electronics-communication',
    label: 'Microcontroller',
    functionSummary: 'Embedded logic stage',
    description:
      'Coordinates input signals and prepares outgoing messages for transmission through the conceptual RF link.',
    localPosition: [-0.08, 0.94, 0.08],
  },
