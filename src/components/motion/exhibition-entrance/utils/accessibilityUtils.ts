/**
 * Pure WCAG 2.2 luminance/contrast helpers and safe temporary `inert` manager.
 * Zero external dependencies and zero Three.js imports.
 */

interface RgbTuple {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

function parseHexColor(hex: string): RgbTuple {
  const clean = hex.replace('#', '').trim();
  const expanded =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  return {
    r: Number.parseInt(expanded.slice(0, 2), 16),
    g: Number.parseInt(expanded.slice(2, 4), 16),
    b: Number.parseInt(expanded.slice(4, 6), 16),
  };
}

function channelToLinear(channel: number): number {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** Computes WCAG 2.2 relative luminance (0 = black, 1 = white). */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = parseHexColor(hex);
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

/** Computes WCAG 2.2 contrast ratio between two opaque hex colors. */
export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/** Composites an RGBA foreground over an opaque hex background to opaque hex. */
export function blendOverHex(
  fgHex: string,
  alpha: number,
  bgHex: string,
): string {
  const fg = parseHexColor(fgHex);
  const bg = parseHexColor(bgHex);
  const a = Math.max(0, Math.min(1, alpha));
  const mix = (f: number, b: number) =>
    Math.round(f * a + b * (1 - a))
      .toString(16)
      .padStart(2, '0');
  return `#${mix(fg.r, bg.r)}${mix(fg.g, bg.g)}${mix(fg.b, bg.b)}`;
}

/**
 * Temporarily marks matching background landmarks `inert` while the blocking
 * entrance overlay is displayed so keyboard users cannot tab invisibly behind
 * it. Restores exact previous `inert` state on cleanup and NEVER modifies
 * elements that were already `inert`.
 */
export function applyTemporaryInert(
  selectors: readonly string[],
  excludeContainer?: HTMLElement | null,
): () => void {
  if (typeof document === 'undefined') return () => {};

  const modified: HTMLElement[] = [];

  for (const selector of selectors) {
    const nodes = document.querySelectorAll<HTMLElement>(selector);
    nodes.forEach((node) => {
      if (excludeContainer && excludeContainer.contains(node)) return;
      if (node.hasAttribute('inert')) return;
      node.setAttribute('inert', '');
      modified.push(node);
    });
  }

  return () => {
    for (const node of modified) {
      node.removeAttribute('inert');
    }
  };
}
