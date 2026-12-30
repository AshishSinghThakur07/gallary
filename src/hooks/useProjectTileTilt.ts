import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import { TILE_MOTION } from '@/lib/motion';

function isFineHoverDevice(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

// Critically-damped spring constants for medium-weight physical cards/tiles
// (zeta = 30 / (2 * sqrt(240 * 1.0)) ~= 0.968 -> smooth settle, zero bounce)
const SPRING_MASS = 1.0;
const SPRING_STIFFNESS = 240;
const SPRING_DAMPING = 30;
const MAX_DT_SEC = 0.033;

interface SpringChannel {
  x: number;
  v: number;
  target: number;
}

function stepSpring(ch: SpringChannel, dt: number): boolean {
  const force = -SPRING_STIFFNESS * (ch.x - ch.target) - SPRING_DAMPING * ch.v;
  const accel = force / SPRING_MASS;
  ch.v += accel * dt;
  ch.x += ch.v * dt;
  if (Math.abs(ch.x - ch.target) < 0.008 && Math.abs(ch.v) < 0.02) {
    ch.x = ch.target;
    ch.v = 0;
    return true;
  }
  return false;
}

export interface ProjectTileTiltHandlers {
  onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
  onPointerCancel: () => void;
  onBlur: () => void;
}

/**
 * Zero-React-rerender, velocity-preserving damped-spring 3D tilt for project
 * tiles. Strictly disabled on touch-only and reduced-motion devices.
 *
 * Updates CSS custom properties directly on `surfaceRef`:
 *   --tile-rx / --tile-ry / --tile-rz (max +/-3deg X, +/-4deg Y, +/-0.45deg Z)
 *   --tile-img-x / --tile-img-y (max +/-3px opposite parallax inside clip)
 *   --tile-sx / --tile-sy (subtle directional contact shadow shift)
 */
export function useProjectTileTilt(
  surfaceRef: RefObject<HTMLElement | null>,
): ProjectTileTiltHandlers {
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number>(0);
  const tickRef = useRef<(ts: number) => void>(() => {});
  const activeRef = useRef(false);

  const springsRef = useRef<Record<'rx' | 'ry' | 'rz' | 'ix' | 'iy' | 'sx' | 'sy', SpringChannel>>({
    rx: { x: 0, v: 0, target: 0 },
    ry: { x: 0, v: 0, target: 0 },
    rz: { x: 0, v: 0, target: 0 },
    ix: { x: 0, v: 0, target: 0 },
    iy: { x: 0, v: 0, target: 0 },
    sx: { x: 0, v: 0, target: 0 },
    sy: { x: 6, v: 0, target: 6 },
  });

  const applyVars = useCallback(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const s = springsRef.current;
    el.style.setProperty('--tile-rx', `${s.rx.x.toFixed(3)}deg`);
    el.style.setProperty('--tile-ry', `${s.ry.x.toFixed(3)}deg`);
    el.style.setProperty('--tile-rz', `${s.rz.x.toFixed(3)}deg`);
    el.style.setProperty('--tile-img-x', `${s.ix.x.toFixed(2)}px`);
    el.style.setProperty('--tile-img-y', `${s.iy.x.toFixed(2)}px`);
    el.style.setProperty('--tile-sx', `${s.sx.x.toFixed(2)}px`);
    el.style.setProperty('--tile-sy', `${s.sy.x.toFixed(2)}px`);
  }, [surfaceRef]);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTsRef.current = 0;
  }, []);

  useEffect(() => {
    tickRef.current = (ts: number) => {
      const dt = lastTsRef.current
        ? Math.min(MAX_DT_SEC, (ts - lastTsRef.current) / 1000)
        : 0.016;
      lastTsRef.current = ts;

      const s = springsRef.current;
      const dRx = stepSpring(s.rx, dt);
      const dRy = stepSpring(s.ry, dt);
      const dRz = stepSpring(s.rz, dt);
      const dIx = stepSpring(s.ix, dt);
      const dIy = stepSpring(s.iy, dt);
      const dSx = stepSpring(s.sx, dt);
      const dSy = stepSpring(s.sy, dt);
      const done = dRx && dRy && dRz && dIx && dIy && dSx && dSy;

      applyVars();

      if (done) {
        if (!activeRef.current) {
          surfaceRef.current?.removeAttribute('data-tilting');
        }
        rafRef.current = null;
        lastTsRef.current = 0;
        return;
      }

      rafRef.current = window.requestAnimationFrame((nextTs) => tickRef.current(nextTs));
    };
  }, [applyVars, surfaceRef]);

  const ensureRunning = useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame((nextTs) => tickRef.current(nextTs));
    }
  }, []);

  const reset = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    const s = springsRef.current;
    s.rx.target = 0;
    s.ry.target = 0;
    s.rz.target = 0;
    s.ix.target = 0;
    s.iy.target = 0;
    s.sx.target = 0;
    s.sy.target = 6;
    if (surfaceRef.current) {
      ensureRunning();
    }
  }, [ensureRunning, surfaceRef]);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (e.pointerType === 'touch' || !isFineHoverDevice()) return;
      const el = surfaceRef.current;
      if (!el) return;
      const r = (el.parentElement ?? el).getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;

      const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));

      activeRef.current = true;
      el.setAttribute('data-tilting', 'true');
      const s = springsRef.current;
      s.rx.target = -ny * TILE_MOTION.maxTiltXDeg;
      s.ry.target = nx * TILE_MOTION.maxTiltYDeg;
      s.rz.target = nx * ny * 0.4;
      s.ix.target = -nx * TILE_MOTION.imageShiftPx;
      s.iy.target = -ny * TILE_MOTION.imageShiftPx;
      s.sx.target = -nx * 5;
      s.sy.target = 6 + ny * 3;
      ensureRunning();
    },
    [ensureRunning, surfaceRef],
  );

  useEffect(() => {
    const onHide = () => {
      if (document.hidden) reset();
    };
    window.addEventListener('resize', reset, { passive: true });
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('resize', reset);
      document.removeEventListener('visibilitychange', onHide);
      stopRaf();
    };
  }, [reset, stopRaf]);

  return {
    onPointerMove,
    onPointerLeave: reset,
    onPointerCancel: reset,
    onBlur: reset,
  };
}

/**
 * Shared scroll-reveal coordinator for project tiles (`opacity 0->1`,
 * `translateY(24px)->0`, `scale(0.985)->1`, `680ms`, `80ms` stagger).
 * Above-the-fold and scrolled-past tiles show immediately; each animates once.
 */
export function useProjectTileReveals(
  containerRef: RefObject<HTMLElement | null>,
  depKey: string | number = '',
): void {
  useEffect(() => {
    const root = containerRef.current;
    if (!root || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const tiles = Array.from(root.querySelectorAll<HTMLElement>('[data-tile-reveal]'));
    if (tiles.length === 0) return;

    const vh = window.innerHeight || 900;
    const pending = new Set<HTMLElement>();
    const revealTile = (el: HTMLElement, delayMs: number, obs?: IntersectionObserver) => {
      el.style.setProperty('--tile-delay', `${delayMs}ms`);
      el.setAttribute('data-tile-reveal', 'visible');
      pending.delete(el);
      obs?.unobserve(el);
    };

    tiles.forEach((tile, idx) => {
      const r = tile.getBoundingClientRect();
      if (r.top < vh * 0.96) {
        revealTile(tile, 0);
      } else {
        tile.setAttribute('data-tile-reveal', 'pending');
        tile.style.setProperty('--tile-delay', `${Math.min(idx, 5) * TILE_MOTION.staggerMs}ms`);
        pending.add(tile);
      }
    });

    if (pending.size === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        let wave = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          revealTile(entry.target as HTMLElement, Math.min(wave, 5) * TILE_MOTION.staggerMs, io);
          wave += 1;
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -4% 0px' },
    );

    for (const el of pending) io.observe(el);

    let rafId = 0;
    const sweepAbove = () => {
      rafId = 0;
      const curVh = window.innerHeight || 900;
      let wave = 0;
      for (const el of Array.from(pending)) {
        if (el.getBoundingClientRect().top < curVh * 0.96) {
          revealTile(el, Math.min(wave, 5) * TILE_MOTION.staggerMs, io);
          wave += 1;
        }
      }
      if (pending.size === 0) {
        window.removeEventListener('scroll', onScroll);
      }
    };
    const onScroll = () => {
      if (!rafId && pending.size > 0) {
        rafId = window.requestAnimationFrame(sweepAbove);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, [containerRef, depKey]);
}
