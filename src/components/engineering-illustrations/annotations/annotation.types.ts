import type { IllustrationId, Vec3 } from '../types/illustration.types';

export type AnnotationSide = 'left' | 'right';

export interface ComponentAnnotationSpec {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly startTime: number;
  readonly endTime: number;
  readonly preferredSide: AnnotationSide;
  readonly priority: number; // lower = higher priority (1 keeps visible on mobile)
  readonly mobileVisible: boolean;
  /** Returns exact world-space anchor coordinates synced deterministically to timeline. */
  readonly getAnchor: (timeSec: number) => Vec3;
}

export type AnnotationRegistry = Readonly<
  Record<IllustrationId, readonly ComponentAnnotationSpec[]>
>;

export interface AnnotationDomRefs {
  anchorGroup: SVGGElement | null;
  outerRing: SVGCircleElement | null;
  dot: SVGCircleElement | null;
  leaderLine: SVGPolylineElement | null;
  labelBox: HTMLDivElement | null;
  titleEl: HTMLSpanElement | null;
  descEl: HTMLSpanElement | null;
}

export interface AnnotationProjectionState {
  id: string;
  visible: boolean;
  ax: number;
  ay: number;
  lx: number;
  ly: number;
  elbowX: number;
  elbowY: number;
  side: AnnotationSide;
  dotAlpha: number;
  lineProgress: number;
  textAlpha: number;
  descAlpha: number;
}
