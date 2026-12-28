import { BIOTECH_LAYOUT } from '../scenes/biotechnology-healthcare/biotechConfig';
import { evaluateBiotechTimeline } from '../scenes/biotechnology-healthcare/biotechTimeline';
import { CIVIL_LAYOUT } from '../scenes/civil-engineering/civilConfig';
import { evaluateCivilTimeline } from '../scenes/civil-engineering/civilTimeline';
import { COMPUTING_LAYOUT } from '../scenes/computing-ai/computingConfig';
import { evaluateComputingTimeline } from '../scenes/computing-ai/computingTimeline';
import { ELECTRONICS_LAYOUT } from '../scenes/electronics-communication/electronicsConfig';
import { evaluateElectronicsTimeline } from '../scenes/electronics-communication/electronicsTimeline';
import { ENERGY_LAYOUT } from '../scenes/energy-sustainability/energyConfig';
import { MECHANICAL_LAYOUT } from '../scenes/mechanical-engineering/mechanicalConfig';
import { evaluateMechanicalTimeline } from '../scenes/mechanical-engineering/mechanicalTimeline';
import { ROBOTICS_LAYOUT } from '../scenes/robotics-mechatronics/roboticsConfig';
import { evaluateRoboticsTimeline } from '../scenes/robotics-mechatronics/roboticsTimeline';
import type { AnnotationRegistry } from './annotation.types';

/**
 * Authoritative world-space component annotation definitions for all seven
 * RRGI EXHIBITION 2026 engineering illustrations (IA-13).
 * Dynamic `getAnchor(timeSec)` evaluators track moving joints, exploding layers,
 * reciprocating pistons, and multi-scale transitions with zero drift.
 */
export const ILLUSTRATION_ANNOTATIONS: AnnotationRegistry = {
  'computing-ai': [
    {
      id: 'c-ihs',
      title: 'Heat Spreader',
      description: 'Transfers heat away from the processor',
      startTime: 0.15,
      endTime: 2.0,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateComputingTimeline(t, true);
        return [COMPUTING_LAYOUT.socket.center[0] + 0.34, f.ihsY + 0.05, COMPUTING_LAYOUT.socket.center[2]];
      },
    },
    {
      id: 'c-die',
      title: 'Silicon Die',
      description: 'Contains processing circuitry',
      startTime: 0.25,
      endTime: 1.9,
      preferredSide: 'left',
      priority: 2,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateComputingTimeline(t, true);
        return [COMPUTING_LAYOUT.socket.center[0] - 0.26, f.dieY + 0.02, COMPUTING_LAYOUT.socket.center[2]];
      },
    },
    {
      id: 'c-sub',
      title: 'CPU Substrate',
      description: 'Connects the die to the package',
      startTime: 0.35,
      endTime: 1.95,
      preferredSide: 'right',
      priority: 3,
      mobileVisible: false,
      getAnchor: (t) => {
        const f = evaluateComputingTimeline(t, true);
        return [COMPUTING_LAYOUT.socket.center[0] + 0.48, f.substrateY + 0.02, COMPUTING_LAYOUT.socket.center[2] + 0.2];
      },
    },
    {
      id: 'c-socket',
      title: 'CPU Socket',
      description: 'Connects processor to motherboard',
      startTime: 2.05,
      endTime: 3.45,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [COMPUTING_LAYOUT.socket.center[0] - 0.6, 0.06, COMPUTING_LAYOUT.socket.center[2] + 0.3],
    },
    {
      id: 'c-ram',
      title: 'RAM Slots',
      description: 'Hold system memory modules',
      startTime: 2.15,
      endTime: 3.55,
      preferredSide: 'right',
      priority: 2,
      mobileVisible: true,
      getAnchor: () => [1.18, 0.2, -0.06],
    },
    {
      id: 'c-traces',
      title: 'Circuit Traces',
      description: 'Carry electrical signals',
      startTime: 3.5,
      endTime: 4.75,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [0.58, 0.02, 0.46],
    },
    {
      id: 'c-caps',
      title: 'Capacitors',
      description: 'Help stabilize electrical supply',
      startTime: 3.58,
      endTime: 4.75,
      preferredSide: 'left',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [-1.34, 0.1, -0.1],
    },
    {
      id: 'c-nn',
      title: 'Neural Network',
      description: 'Conceptual connected processing layers',
      startTime: 4.82,
      endTime: 6.3,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [1.02, 1.18, -0.04],
    },
  ],

  'robotics-mechatronics': [
    {
      id: 'r-base',
      title: 'Rotary Base',
      description: 'Supports base rotation',
      startTime: 0.15,
      endTime: 1.7,
      preferredSide: 'left',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [-0.88, 0.12, 0.22],
    },
    {
      id: 'r-shoulder',
      title: 'Shoulder Joint',
      description: 'Controls primary arm movement',
      startTime: 0.22,
      endTime: 1.75,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [-0.78, 0.46, 0.18],
    },
    {
      id: 'r-gripper',
      title: 'Gripper',
      description: 'Holds the workpiece',
      startTime: 1.75,
      endTime: 3.25,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateRoboticsTimeline(t, true);
        return [f.tipTarget[0], f.tipTarget[1] + 0.14, f.tipTarget[2]];
      },
    },
    {
      id: 'r-part',
      title: 'Workpiece',
      description: 'Component being transferred',
      startTime: 1.82,
      endTime: 3.2,
      preferredSide: 'right',
      priority: 2,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateRoboticsTimeline(t, true);
        if (f.attachment === 'attached-to-gripper') return f.tipTarget;
        if (f.attachment === 'at-pickup') return ROBOTICS_LAYOUT.pickup.workpieceCenter;
        return ROBOTICS_LAYOUT.fixture.workpieceCenter;
      },
    },
    {
      id: 'r-elbow',
      title: 'Elbow Joint',
      description: 'Extends and retracts the arm',
      startTime: 3.25,
      endTime: 4.85,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateRoboticsTimeline(t, true);
        const [bx, , bz] = ROBOTICS_LAYOUT.robot.basePos;
        const r = -ROBOTICS_LAYOUT.robot.upperLen * Math.sin(f.shoulderPitch);
        const y = ROBOTICS_LAYOUT.robot.shoulderPivotY + ROBOTICS_LAYOUT.robot.upperLen * Math.cos(f.shoulderPitch);
        return [bx + r * Math.cos(f.baseYaw), y, bz - r * Math.sin(f.baseYaw)];
      },
    },
    {
      id: 'r-wrist',
      title: 'Wrist Assembly',
      description: 'Controls tool orientation',
      startTime: 3.35,
      endTime: 4.85,
      preferredSide: 'right',
      priority: 2,
      mobileVisible: false,
      getAnchor: (t) => {
        const f = evaluateRoboticsTimeline(t, true);
        return [f.tipTarget[0], f.tipTarget[1] + 0.24, f.tipTarget[2]];
      },
    },
    {
      id: 'r-fixture',
      title: 'Assembly Fixture',
      description: 'Positions component for assembly',
      startTime: 4.85,
      endTime: 6.3,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [0.58, 0.14, -0.4],
    },
  ],

  'mechanical-engineering': [
    {
      id: 'm-head',
      title: 'Cylinder Head',
      description: 'Closes the top of the cylinders',
      startTime: 0.15,
      endTime: 1.95,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateMechanicalTimeline(t, true);
        return [-0.52, MECHANICAL_LAYOUT.head.baseY + f.headOffsetY + 0.12, 0.18];
      },
    },
    {
      id: 'm-piston-0',
      title: 'Piston',
      description: 'Moves within the cylinder',
      startTime: 0.25,
      endTime: 1.95,
      preferredSide: 'right',
      priority: 2,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateMechanicalTimeline(t, true);
        return [MECHANICAL_LAYOUT.cylinderXs[3], f.cylinders[3].pistonPinY + f.pistonOffsetY, 0.12];
      },
    },
    {
      id: 'm-crank-0',
      title: 'Crankshaft',
      description: 'Converts reciprocating and rotary motion',
      startTime: 0.35,
      endTime: 1.95,
      preferredSide: 'left',
      priority: 3,
      mobileVisible: false,
      getAnchor: (t) => {
        const f = evaluateMechanicalTimeline(t, true);
        return [-0.66, MECHANICAL_LAYOUT.crankCenterY + f.crankOffsetY, 0.12];
      },
    },
    {
      id: 'm-rod',
      title: 'Connecting Rod',
      description: 'Links the piston and crankshaft',
      startTime: 2.1,
      endTime: 3.55,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateMechanicalTimeline(t, true);
        const c = f.cylinders[1];
        return [MECHANICAL_LAYOUT.cylinderXs[1], (c.pinY + c.pistonPinY) * 0.5, c.pinZ * 0.5];
      },
    },
    {
      id: 'm-block',
      title: 'Cylinder Block',
      description: 'Houses the cylinders',
      startTime: 2.2,
      endTime: 3.55,
      preferredSide: 'right',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [0.68, 0.88, -0.22],
    },
    {
      id: 'm-piston-op',
      title: 'Piston',
      description: 'Exact slider-crank stroke',
      startTime: 3.6,
      endTime: 4.9,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateMechanicalTimeline(t, true);
        return [MECHANICAL_LAYOUT.cylinderXs[0], f.cylinders[0].pistonPinY, 0.12];
      },
    },
    {
      id: 'm-gear',
      title: 'Transmission Gear',
      description: 'Transfers rotational motion',
      startTime: 4.92,
      endTime: 6.3,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [1.04, 0.72, 0.34],
    },
    {
      id: 'm-fly',
      title: 'Flywheel',
      description: 'Helps smooth rotational speed',
      startTime: 5.02,
      endTime: 6.3,
      preferredSide: 'left',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [-0.96, 0.56, 0.12],
    },
  ],

  'electronics-communication': [
    {
      id: 'e-pcb',
      title: 'PCB',
      description: 'Supports and connects components',
      startTime: 0.15,
      endTime: 1.95,
      preferredSide: 'left',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [-1.62, 0.0, 0.65],
    },
    {
      id: 'e-mcu',
      title: 'Microcontroller',
      description: 'Executes embedded instructions',
      startTime: 0.22,
      endTime: 1.95,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateElectronicsTimeline(t, true);
        return [-0.82, f.mcuOffsetY + 0.06, 0.1];
      },
    },
    {
      id: 'e-xtal',
      title: 'Crystal Oscillator',
      description: 'Provides a timing reference',
      startTime: 2.05,
      endTime: 3.45,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [-0.82, 0.08, 0.62],
    },
    {
      id: 'e-cap',
      title: 'Capacitor',
      description: 'Stabilizes electrical charge',
      startTime: 2.15,
      endTime: 3.45,
      preferredSide: 'right',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [-1.74, 0.11, 0.48],
    },
    {
      id: 'e-rf',
      title: 'RF Module',
      description: 'Supports radio communication',
      startTime: 3.55,
      endTime: 4.95,
      preferredSide: 'left',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [0.0, 0.1, -0.16],
    },
    {
      id: 'e-ant',
      title: 'Antenna',
      description: 'Transmits radio signals',
      startTime: 3.6,
      endTime: 5.05,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => ELECTRONICS_LAYOUT.txAntennaWorldMid,
    },
    {
      id: 'e-rx',
      title: 'Receiver',
      description: 'Receives transmitted information',
      startTime: 5.05,
      endTime: 6.3,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [1.54, 0.12, -0.1],
    },
  ],

  'civil-engineering': [
    {
      id: 'cv-piles',
      title: 'Foundation Piles',
      description: 'Transfer loads into deeper ground',
      startTime: 0.15,
      endTime: 1.75,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateCivilTimeline(t, true);
        return [-1.06, -0.08 + f.pileOffsetY, 0.34];
      },
    },
    {
      id: 'cv-cap',
      title: 'Pile Cap',
      description: 'Distributes loads across piles',
      startTime: 0.25,
      endTime: 1.75,
      preferredSide: 'right',
      priority: 2,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateCivilTimeline(t, true);
        return [1.06, 0.04 + f.capOffsetY, 0.42];
      },
    },
    {
      id: 'cv-pylon',
      title: 'Pylon',
      description: 'Anchors the stay cables',
      startTime: 1.85,
      endTime: 3.25,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [-1.06, 1.32, 0.32],
    },
    {
      id: 'cv-deck',
      title: 'Bridge Deck',
      description: 'Carries roadway traffic',
      startTime: 3.25,
      endTime: 4.75,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [0.22, CIVIL_LAYOUT.deckTopY, 0.3],
    },
    {
      id: 'cv-girder',
      title: 'Structural Girder',
      description: 'Supports the bridge deck',
      startTime: 3.35,
      endTime: 4.75,
      preferredSide: 'left',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [-0.52, CIVIL_LAYOUT.deckBottomY - 0.02, 0.2],
    },
    {
      id: 'cv-cables',
      title: 'Stay Cables',
      description: 'Transfer deck loads to pylons',
      startTime: 4.82,
      endTime: 6.3,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [-0.56, 1.0, 0.32],
    },
    {
      id: 'cv-load',
      title: 'Illustrative Load Path',
      description: 'Conceptual force flow to ground',
      startTime: 5.2,
      endTime: 6.3,
      preferredSide: 'right',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [1.06, 0.88, 0.34],
    },
  ],

  'biotechnology-healthcare': [
    {
      id: 'b-obj',
      title: 'Objective Lens',
      description: 'Magnifies the specimen image',
      startTime: 0.15,
      endTime: 1.85,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [0.08, 0.9, 0.08],
    },
    {
      id: 'b-stage',
      title: 'Sample Stage',
      description: 'Supports the microscope slide',
      startTime: 0.25,
      endTime: 1.85,
      preferredSide: 'left',
      priority: 2,
      mobileVisible: true,
      getAnchor: (t) => {
        const f = evaluateBiotechTimeline(t, true);
        return [-0.28, BIOTECH_LAYOUT.microscope.stageY + f.stageLiftY + 0.02, 0.14];
      },
    },
    {
      id: 'b-mem',
      title: 'Cell Membrane',
      description: 'Regulates exchange with environment',
      startTime: 2.25,
      endTime: 3.7,
      preferredSide: 'right',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [0.68, BIOTECH_LAYOUT.focalCenterY + 0.38, 0.2],
    },
    {
      id: 'b-nuc',
      title: 'Nucleus',
      description: 'Contains most cellular DNA',
      startTime: 2.35,
      endTime: 3.7,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [-0.24, BIOTECH_LAYOUT.focalCenterY + 0.08, 0.18],
    },
    {
      id: 'b-chr',
      title: 'Chromosome',
      description: 'Organizes genetic material',
      startTime: 3.45,
      endTime: 4.35,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [0.1, BIOTECH_LAYOUT.focalCenterY, 0.12],
    },
    {
      id: 'b-dna',
      title: 'DNA Double Helix',
      description: 'Molecular structure of DNA',
      startTime: 4.75,
      endTime: 6.3,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [-0.34, BIOTECH_LAYOUT.focalCenterY + 0.42, 0.12],
    },
    {
      id: 'b-bp',
      title: 'Base Pairs',
      description: 'Connect complementary A–T / G–C bases',
      startTime: 4.95,
      endTime: 6.3,
      preferredSide: 'right',
      priority: 2,
      mobileVisible: true,
      getAnchor: () => [0.22, BIOTECH_LAYOUT.focalCenterY - 0.14, 0.18],
    },
  ],

  'energy-sustainability': [
    {
      id: 'en-blades',
      title: 'Rotor Blades',
      description: 'Capture energy from wind',
      startTime: 0.2,
      endTime: 1.85,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [-1.52, 1.86, -0.32],
    },
    {
      id: 'en-nacelle',
      title: 'Nacelle',
      description: 'Houses turbine equipment',
      startTime: 0.35,
      endTime: 1.85,
      preferredSide: 'right',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [-1.08, ENERGY_LAYOUT.turbines[1].towerH, 0.36],
    },
    {
      id: 'en-solar',
      title: 'Solar Panels',
      description: 'Convert sunlight into electricity',
      startTime: 1.85,
      endTime: 3.15,
      preferredSide: 'left',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [-0.28, 0.28, 0.56],
    },
    {
      id: 'en-inv',
      title: 'Inverter',
      description: 'Converts DC electricity into AC',
      startTime: 3.1,
      endTime: 4.5,
      preferredSide: 'left',
      priority: 2,
      mobileVisible: true,
      getAnchor: () => [-0.06, 0.28, -0.26],
    },
    {
      id: 'en-batt',
      title: 'Battery Storage',
      description: 'Stores electrical energy',
      startTime: 3.2,
      endTime: 4.65,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [0.62, 0.36, -0.24],
    },
    {
      id: 'en-grid',
      title: 'Distribution Network',
      description: 'Supplies connected electrical loads',
      startTime: 4.85,
      endTime: 6.3,
      preferredSide: 'right',
      priority: 1,
      mobileVisible: true,
      getAnchor: () => [1.54, 0.62, -0.1],
    },
    {
      id: 'en-ev',
      title: 'EV Charger',
      description: 'Delivers energy to an electric vehicle',
      startTime: 5.05,
      endTime: 6.3,
      preferredSide: 'left',
      priority: 2,
      mobileVisible: false,
      getAnchor: () => [0.96, 0.22, 0.58],
    },
  ],
};
