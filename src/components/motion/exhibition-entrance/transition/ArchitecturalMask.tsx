import { forwardRef, useImperativeHandle, useRef } from 'react';
import { cn } from '@/lib/cn';
import { TRANSITION_CONFIG } from '../config/transitionConfig';
import type { ArchitecturalMaskRefs } from '../types/transition.types';

export interface ArchitecturalMaskProps {
  className?: string;
}

/**
 * Pure GPU-composited sliding architectural gateway panels for AN-13.
 *
 * Uses strictly ONE masking technique: two full-height Deep Navy panels
 * (`xPercent` only) meeting along a razor-thin 1px Signature Orange datum seam.
 * Sized relative to its host (`inset-0` / `w-1/2`) so it covers 100% of any
 * desktop, tablet, or narrow mobile viewport without gaps or edge bleed.
 */
export const ArchitecturalMask = forwardRef<ArchitecturalMaskRefs, ArchitecturalMaskProps>(
  function ArchitecturalMask({ className }, ref) {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const leftRef = useRef<HTMLDivElement | null>(null);
    const rightRef = useRef<HTMLDivElement | null>(null);
    const seamRef = useRef<HTMLSpanElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        get root() {
          return rootRef.current;
        },
        get leftPanel() {
          return leftRef.current;
        },
        get rightPanel() {
          return rightRef.current;
        },
        get centerSeam() {
          return seamRef.current;
        },
      }),
      [],
    );

    return (
      <div
        ref={rootRef}
        aria-hidden="true"
        role="presentation"
        data-transition-mask={TRANSITION_CONFIG.maskTechnique}
        className={cn(
          'pointer-events-none select-none absolute inset-0 overflow-hidden',
          className,
        )}
        style={{ zIndex: TRANSITION_CONFIG.layers.mask }}
      >
        {/* Left sliding gateway panel (slight +1px overlap prevents subpixel seam gap) */}
        <div
          ref={leftRef}
          className="absolute inset-y-0 left-0 w-[calc(50%+1px)] will-change-transform"
          style={{
            backgroundColor: TRANSITION_CONFIG.colors.panelSurface,
            transform: 'translate3d(-100%, 0, 0)',
          }}
        />

        {/* Right sliding gateway panel */}
        <div
          ref={rightRef}
          className="absolute inset-y-0 right-0 w-[calc(50%+1px)] will-change-transform"
          style={{
            backgroundColor: TRANSITION_CONFIG.colors.panelSurface,
            transform: 'translate3d(100%, 0, 0)',
          }}
        />

        {/* Single razor-thin Signature Orange architectural datum line */}
        <span
          ref={seamRef}
          className="block absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1.5px] opacity-0 will-change-transform"
          style={{
            backgroundColor: TRANSITION_CONFIG.colors.seamAccent,
          }}
        />
      </div>
    );
  },
);
