import * as THREE from 'three';

/**
 * Deterministic lightweight procedural PBR map generator (VR-01, VR-02, VR-03).
 *
 * Pre-bakes tiny tileable 128x128 CanvasTextures ONCE and caches them globally
 * so all seven engineering illustration scenes share zero-overhead tangent-space
 * normal maps and calibrated roughness maps (interpreted strictly as NoColorSpace data).
 */
export type ProceduralPatternKind = 'brushed' | 'cast' | 'micro';

export interface ProceduralTexturePair {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const TEX_SIZE = 128;
const _cache = new Map<string, ProceduralTexturePair>();

/** Deterministic seeded hash in [0, 1] (zero Math.random flicker / swimming). */
function hash2(x: number, y: number, seed: number): number {
  let n = Math.imul(x & 127, 374761393) + Math.imul(y & 127, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/** Smooth tileable value noise wrapping cleanly on 128x128 boundaries. */
function tileableNoise(u: number, v: number, freqX: number, freqY: number, seed: number): number {
  const fx = u * freqX;
  const fy = v * freqY;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = fx - ix;
  const ty = fy - iy;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);

  const x0 = ((ix % freqX) + freqX) % freqX;
  const x1 = (x0 + 1) % freqX;
  const y0 = ((iy % freqY) + freqY) % freqY;
  const y1 = (y0 + 1) % freqY;

  const n00 = hash2(x0, y0, seed);
  const n10 = hash2(x1, y0, seed);
  const n01 = hash2(x0, y1, seed);
  const n11 = hash2(x1, y1, seed);

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function buildHeightField(kind: ProceduralPatternKind, seed: number): Float32Array {
  const field = new Float32Array(TEX_SIZE * TEX_SIZE);
  for (let y = 0; y < TEX_SIZE; y++) {
    const v = y / TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const u = x / TEX_SIZE;
      let h: number;
      if (kind === 'brushed') {
        // Directional brushed grain: high frequency across Y, long streaks along X
        h =
          tileableNoise(u, v, 4, 64, seed) * 0.62 +
          tileableNoise(u, v, 8, 96, seed + 17) * 0.28 +
          tileableNoise(u, v, 2, 16, seed + 41) * 0.1;
      } else if (kind === 'cast') {
        // Multi-octave isotropic cast-metal / graphite grain
        h =
          tileableNoise(u, v, 8, 8, seed) * 0.48 +
          tileableNoise(u, v, 20, 20, seed + 23) * 0.32 +
          tileableNoise(u, v, 40, 40, seed + 59) * 0.2;
      } else {
        // Restrained fine micro-finish for precision collars, copper & coatings
        h =
          tileableNoise(u, v, 16, 16, seed) * 0.55 +
          tileableNoise(u, v, 32, 32, seed + 31) * 0.3 +
          tileableNoise(u, v, 64, 64, seed + 73) * 0.15;
      }
      field[y * TEX_SIZE + x] = h;
    }
  }
  return field;
}

function configureTileableDataTexture(canvas: HTMLCanvasElement, repeatX: number, repeatY: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.NoColorSpace; // Strictly non-color PBR data map
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Return cached tileable tangent-space normalMap + calibrated roughnessMap.
 * Do NOT dispose these globally cached textures inside per-scene material cleanup.
 */
export function getSharedProceduralMaps(
  kind: ProceduralPatternKind,
  roughMin: number,
  roughMax: number,
  bumpStrength = 1.6,
  repeatX = 2,
  repeatY = 2,
): ProceduralTexturePair | null {
  if (typeof document === 'undefined') return null;

  const key = `${kind}:${roughMin.toFixed(2)}-${roughMax.toFixed(2)}:${bumpStrength.toFixed(2)}:${repeatX}x${repeatY}`;
  const cached = _cache.get(key);
  if (cached) return cached;

  const seed = kind === 'brushed' ? 101 : kind === 'cast' ? 202 : 303;
  const height = buildHeightField(kind, seed);

  // 1. Tangent-space normal map via wrapped finite-difference gradient
  const nCanvas = document.createElement('canvas');
  nCanvas.width = TEX_SIZE;
  nCanvas.height = TEX_SIZE;
  const nCtx = nCanvas.getContext('2d');

  // 2. Calibrated grayscale roughness map in [roughMin..roughMax]
  const rCanvas = document.createElement('canvas');
  rCanvas.width = TEX_SIZE;
  rCanvas.height = TEX_SIZE;
  const rCtx = rCanvas.getContext('2d');

  if (!nCtx || !rCtx) return null;

  const nImg = nCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const rImg = rCtx.createImageData(TEX_SIZE, TEX_SIZE);
  const span = Math.max(0.01, roughMax - roughMin);

  for (let y = 0; y < TEX_SIZE; y++) {
    const ym = (y - 1 + TEX_SIZE) % TEX_SIZE;
    const yp = (y + 1) % TEX_SIZE;
    for (let x = 0; x < TEX_SIZE; x++) {
      const xm = (x - 1 + TEX_SIZE) % TEX_SIZE;
      const xp = (x + 1) % TEX_SIZE;

      const hL = height[y * TEX_SIZE + xm];
      const hR = height[y * TEX_SIZE + xp];
      const hD = height[ym * TEX_SIZE + x];
      const hU = height[yp * TEX_SIZE + x];

      let nx = (hL - hR) * bumpStrength;
      let ny = (hD - hU) * bumpStrength;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * TEX_SIZE + x) * 4;
      nImg.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      nImg.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nImg.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      nImg.data[idx + 3] = 255;

      const rv = Math.max(0, Math.min(1, roughMin + height[y * TEX_SIZE + x] * span));
      const rb = Math.round(rv * 255);
      rImg.data[idx] = rb;
      rImg.data[idx + 1] = rb;
      rImg.data[idx + 2] = rb;
      rImg.data[idx + 3] = 255;
    }
  }

  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const pair: ProceduralTexturePair = {
    normalMap: configureTileableDataTexture(nCanvas, repeatX, repeatY),
    roughnessMap: configureTileableDataTexture(rCanvas, repeatX, repeatY),
  };
  _cache.set(key, pair);
  return pair;
}
