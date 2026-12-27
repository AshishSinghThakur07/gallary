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
  {
    id: 'elec-tx',
    themeId: 'electronics-communication',
    label: 'Transmitter Antenna',
    functionSummary: 'Wireless emission stage',
    description:
      'Illustrates conceptual directional wavefronts leaving the transmitting station toward a paired receiving node.',
    localPosition: [0.88, 1.38, -0.2],
  },
  {
    id: 'elec-rx',
    themeId: 'electronics-communication',
    label: 'Receiver Module',
    functionSummary: 'Signal arrival node',
    description:
      'Detects the incoming conceptual link and illuminates its local confirmation indicator once transmission reaches the node.',
    localPosition: [1.28, 0.78, 0.28],
  },

  // ZONE 05 — Civil Engineering (4)
  {
    id: 'civil-foundation',
    themeId: 'civil-engineering',
    label: 'Foundation & Abutments',
    functionSummary: 'Ground load transfer',
    description:
      'Reinforced base blocks seat the bridge piers and end abutments cleanly, anchoring the structure against vertical loads.',
    localPosition: [-0.56, 0.84, 0.14],
  },
  {
    id: 'civil-pier',
    themeId: 'civil-engineering',
    label: 'Bridge Pier & Bearings',
    functionSummary: 'Intermediate vertical support',
    description:
      'Transfers beam forces straight down to foundations through pier caps and compact steel bearing assemblies.',
    localPosition: [-0.24, 0.94, 0.14],
  },
  {
    id: 'civil-beam',
    themeId: 'civil-engineering',
    label: 'Structural Beams',
    functionSummary: 'Longitudinal span framing',
    description:
      'Cross-braced girders carry deck loads across open spans into the intermediate piers and end abutments.',
    localPosition: [0.02, 1.02, 0.16],
  },
  {
    id: 'civil-deck',
    themeId: 'civil-engineering',
    label: 'Bridge Deck',
    functionSummary: 'Elevated roadway surface',
    description:
      'Forms the continuous travel surface with paved asphalt and perimeter safety barriers; illustrative arrows show its load path.',
    localPosition: [0.22, 1.1, 0.1],
  },

  // ZONE 06 — Biotechnology & Healthcare (4)
  {
    id: 'bio-turret',
    themeId: 'biotechnology-healthcare',
    label: 'Microscope Objective',
    functionSummary: 'Rotating magnification turret',
    description:
      'Cycles cleanly between objective lens stops above the slide without contacting the specimen stage.',
    localPosition: [-0.34, 1.08, 0.14],
  },
  {
    id: 'bio-stage',
    themeId: 'biotechnology-healthcare',
    label: 'Specimen Stage',
    functionSummary: 'Precision focal platform',
    description:
      'Supports glass sample slides and performs subtle vertical adjustments for optical focusing above the illumination lamp.',
    localPosition: [-0.34, 0.95, 0.2],
  },
  {
    id: 'bio-backbone',
    themeId: 'biotechnology-healthcare',
    label: 'DNA Backbone',
    functionSummary: 'Helical structural strands',
    description:
      'Two coiled outer ribbons displayed as a separate molecular-scale educational model alongside the optical bench.',
    localPosition: [0.24, 1.14, 0.08],
  },
  {
    id: 'bio-pairs',
    themeId: 'biotechnology-healthcare',
    label: 'Base Pairs',
    functionSummary: 'Connecting molecular rungs',
    description:
      'Paired structural rungs spanning between both helical strands to illustrate the geometry of a double helix.',
    localPosition: [0.36, 1.24, 0.08],
  },

  // ZONE 07 — Energy & Sustainability (5)
  {
    id: 'eng-turbine',
    themeId: 'energy-sustainability',
    label: 'Wind Turbine',
    functionSummary: 'Aerodynamic rotor generator',
    description:
      'Three pitched blades mounted on a nacelle hub rotate around their local horizontal axis to illustrate wind capture.',
    localPosition: [-1.02, 1.44, -0.06],
  },
  {
    id: 'eng-solar',
    themeId: 'energy-sustainability',
    label: 'Solar Panel Array',
    functionSummary: 'Single-axis photovoltaic rack',
    description:
      'Tilts gently around a grounded mechanical hinge to illustrate directional orientation for solar energy collection.',
    localPosition: [0.04, 0.98, 0.12],
  },
  {
    id: 'eng-storage',
    themeId: 'energy-sustainability',
    label: 'Energy Storage',
    functionSummary: 'Stationary buffer enclosure',
    description:
      'Represents local storage buffering conceptual renewable generation before distribution to electrical loads.',
    localPosition: [0.86, 0.68, 0.04],
  },
  {
    id: 'eng-charger',
    themeId: 'energy-sustainability',
    label: 'EV Charging Station',
    functionSummary: 'Connected electrical load',
    description:
      'Links stored renewable power via a curved charging cable to demonstrate electric mobility infrastructure.',
    localPosition: [1.08, 0.62, 0.24],
  },
  {
    id: 'eng-ev',
    themeId: 'energy-sustainability',
    label: 'Electric Vehicle',
    functionSummary: 'Simplified mobility model',
    description:
      'Miniature electric vehicle parked beside the charging bollard illustrating the end point of the conceptual microgrid.',
    localPosition: [1.36, 0.34, 0.28],
  },
] as const;

export function getHotspotsForTheme(themeId: ExhibitionThemeId): readonly ExhibitionHotspot[] {
  return EXHIBITION_HOTSPOTS.filter((h) => h.themeId === themeId);
}

export function getHotspotById(id: string | null): ExhibitionHotspot | null {
  if (!id) return null;
  return EXHIBITION_HOTSPOTS.find((h) => h.id === id) ?? null;
}
