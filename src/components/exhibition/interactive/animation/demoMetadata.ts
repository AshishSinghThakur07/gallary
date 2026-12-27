import type { ExhibitionThemeId } from '../types/exhibition.types';

export interface StallDemonstrationMeta {
  readonly id: ExhibitionThemeId;
  readonly duration: number;
  readonly secondaryLabels: readonly string[];
  readonly phases: readonly { readonly start: number; readonly end: number; readonly label: string }[];
  readonly educationalNote: string;
}

export const STALL_DEMO_META: Readonly<Record<ExhibitionThemeId, StallDemonstrationMeta>> = {
  'computing-ai': {
    id: 'computing-ai',
    duration: 8,
    secondaryLabels: ['Intelligent Computing', 'Processing Architecture', 'Digital Infrastructure'],
    phases: [
      { start: 0, end: 1.2, label: 'Approaching workstation' },
      { start: 1.2, end: 2.4, label: 'Motherboard & socket focus' },
      { start: 2.4, end: 3.8, label: 'Processor alignment & seating' },
      { start: 3.8, end: 4.8, label: 'Retention & cooling assembly' },
      { start: 4.8, end: 6.0, label: 'Server indicators online' },
      { start: 6.0, end: 7.0, label: 'Conceptual input → processing → output' },
      { start: 7.0, end: 8.0, label: 'Complete workstation reveal' },
    ],
    educationalNote:
      'Conceptual assembly and workflow visualization illustrating CPU seating and server processing stages.',
  },
  'robotics-mechatronics': {
    id: 'robotics-mechatronics',
    duration: 10,
    secondaryLabels: ['Industrial Automation', 'Precision Engineering', 'Intelligent Machines'],
    phases: [
      { start: 0, end: 1.3, label: 'Approaching automation cell' },
      { start: 1.3, end: 2.4, label: 'Moving to intake station' },
      { start: 2.4, end: 3.2, label: 'Aligning wrist with component' },
      { start: 3.2, end: 4.0, label: 'Gripper clamping securely' },
      { start: 4.0, end: 4.8, label: 'Vertical lift clearance' },
      { start: 4.8, end: 6.6, label: 'Coordinated arm transfer' },
      { start: 6.6, end: 7.5, label: 'Precision placement' },
      { start: 7.5, end: 8.2, label: 'Releasing component' },
      { start: 8.2, end: 9.0, label: 'Retracting to rest pose' },
      { start: 9.0, end: 10.0, label: 'Automation workstation reveal' },
    ],
    educationalNote:
      'Analytical 2-link inverse kinematics with deterministic pickup, gripper attachment, and placement transforms.',
  },
  'mechanical-engineering': {
    id: 'mechanical-engineering',
    duration: 9,
    secondaryLabels: ['Mechanical Design', 'Manufacturing Technology', 'Motion & Transmission'],
    phases: [
      { start: 0, end: 1.3, label: 'Approaching engine bench' },
      { start: 1.3, end: 2.8, label: 'Controlled exploded view' },
      { start: 2.8, end: 4.2, label: 'Reassembling components' },
      { start: 4.2, end: 5.2, label: 'Crankshaft spooling up' },
      { start: 5.2, end: 6.8, label: 'Slider-crank piston reciprocation' },
      { start: 6.8, end: 7.8, label: 'Meshing gear transmission' },
      { start: 7.8, end: 9.0, label: 'Mechanical system reveal' },
    ],
    educationalNote:
      'Illustrative cutaway slider-crank mechanism coupled to a 18:12 meshing external gear pair.',
  },
  'electronics-communication': {
    id: 'electronics-communication',
    duration: 8,
    secondaryLabels: ['Embedded Systems', 'Semiconductor Technology', 'Wireless Communication'],
    phases: [
      { start: 0, end: 1.2, label: 'Approaching PCB bench' },
      { start: 1.2, end: 2.4, label: 'Inspecting board layout' },
      { start: 2.4, end: 3.4, label: 'Power rail indicator active' },
      { start: 3.4, end: 4.6, label: 'Conceptual input signal trace' },
      { start: 4.6, end: 5.6, label: 'Microcontroller processing state' },
      { start: 5.6, end: 6.8, label: 'Conceptual wireless TX → RX link' },
      { start: 6.8, end: 8.0, label: 'Electronics workstation reveal' },
    ],
    educationalNote:
      'Conceptual visualization distinguishing copper PCB traces from illustrative signal-path indicators.',
  },
  'civil-engineering': {
    id: 'civil-engineering',
    duration: 9,
    secondaryLabels: ['Structural Engineering', 'Infrastructure Development', 'Sustainable Construction'],
    phases: [
      { start: 0, end: 1.3, label: 'Approaching structural model' },
      { start: 1.3, end: 2.5, label: 'Foundations & abutments' },
      { start: 2.5, end: 4.0, label: 'Piers, bearings & girders' },
      { start: 4.0, end: 5.4, label: 'Bridge deck installation' },
      { start: 5.4, end: 6.8, label: 'Illustrative load path' },
      { start: 6.8, end: 7.8, label: 'Architectural frame assembly' },
      { start: 7.8, end: 9.0, label: 'Civil engineering stall reveal' },
    ],
    educationalNote:
      'Conceptual construction sequence and illustrative load path (deck → beams → piers → foundations).',
  },
  'biotechnology-healthcare': {
    id: 'biotechnology-healthcare',
    duration: 8,
    secondaryLabels: ['Biological Research', 'Biomedical Engineering', 'Healthcare Innovation'],
    phases: [
      { start: 0, end: 1.2, label: 'Approaching laboratory bench' },
      { start: 1.2, end: 2.5, label: 'Optical microscope focus' },
      { start: 2.5, end: 3.5, label: 'Objective turret rotation' },
      { start: 3.5, end: 4.5, label: 'Laboratory display overview' },
      { start: 4.5, end: 6.2, label: 'Molecular DNA double-helix model' },
      { start: 6.2, end: 7.0, label: 'Base-pair helical detail' },
      { start: 7.0, end: 8.0, label: 'Complete laboratory reveal' },
    ],
    educationalNote:
      'Separate optical microscope and molecular-scale DNA models for educational visualization only.',
  },
  'energy-sustainability': {
    id: 'energy-sustainability',
    duration: 9,
    secondaryLabels: ['Renewable Energy', 'Smart Energy Systems', 'Sustainable Engineering'],
    phases: [
      { start: 0, end: 1.3, label: 'Approaching renewable bay' },
      { start: 1.3, end: 2.6, label: 'Wind turbine acceleration' },
      { start: 2.6, end: 3.8, label: 'Solar tracking adjustment' },
      { start: 3.8, end: 5.2, label: 'Conceptual energy routing' },
      { start: 5.2, end: 6.5, label: 'Energy storage active' },
      { start: 6.5, end: 7.8, label: 'EV charging station active' },
      { start: 7.8, end: 9.0, label: 'Sustainability stall reveal' },
    ],
    educationalNote:
      'Conceptual microgrid illustration linking wind/solar generation, storage, and EV charging load.',
  },
};

export function getDemoPhaseLabel(id: ExhibitionThemeId, tSec: number): string {
  const meta = STALL_DEMO_META[id];
  const clamped = Math.max(0, Math.min(meta.duration, tSec));
  for (const p of meta.phases) {
    if (clamped >= p.start && clamped <= p.end) {
      return p.label;
    }
  }
  return meta.phases[meta.phases.length - 1]?.label ?? 'Showcase complete';
}
