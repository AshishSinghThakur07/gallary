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
