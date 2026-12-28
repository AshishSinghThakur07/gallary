import * as THREE from 'three';

export interface ElectronicsTextures {
  txPcbMap: THREE.CanvasTexture;
  rxPcbMap: THREE.CanvasTexture;
  mcuTopMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable for electronics PBR texture');
  return [c, ctx];
}

function finishTex(canvas: HTMLCanvasElement, anisotropy: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = anisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates clean, unbranded muted-emerald (#28483E) matte solder-mask PCB
 * textures with architectural silkscreen zones, solder pads, and mounting rings.
 */
export function createElectronicsTextures(
  scale: 0.5 | 1 = 1,
  anisotropy: 4 | 8 | 16 = 8,
): ElectronicsTextures {
  const sz = (n: number) => Math.max(128, Math.round(n * scale));

  // 1. Primary TX Development Board PCB
  const [txC, txCtx] = makeCanvas(sz(1024), sz(768));
  const tw = txC.width;
  const th = txC.height;
  txCtx.fillStyle = '#2E5649';
  txCtx.fillRect(0, 0, tw, th);

  // Subtle FR-4 diagonal fiberglass weave
  txCtx.fillStyle = 'rgba(255,255,255,0.018)';
  for (let y = 0; y < th; y += 4) txCtx.fillRect(0, y, tw, 1);

  // Subtle darker copper ground pour outline
  txCtx.strokeStyle = 'rgba(247,244,236,0.18)';
  txCtx.lineWidth = Math.max(1, scale * 1.6);
  txCtx.strokeRect(tw * 0.028, th * 0.036, tw * 0.944, th * 0.928);

  // Silkscreen bounding boxes for MCU, RF shield, regulator, crystal
  txCtx.strokeStyle = 'rgba(247,244,236,0.34)';
  txCtx.strokeRect(tw * 0.34, th * 0.37, tw * 0.22, th * 0.29); // MCU
  txCtx.strokeRect(tw * 0.67, th * 0.23, tw * 0.23, th * 0.3); // RF module
  txCtx.strokeRect(tw * 0.07, th * 0.4, tw * 0.09, th * 0.23); // Input conn
  txCtx.strokeRect(tw * 0.38, th * 0.72, tw * 0.14, th * 0.11); // Crystal

  // Copper solder pad matrix around MCU footprint
  txCtx.fillStyle = '#B77B48';
  for (let i = 0; i < 12; i++) {
    const px = tw * (0.35 + i * 0.018);
    txCtx.fillRect(px, th * 0.352, tw * 0.008, th * 0.02);
    txCtx.fillRect(px, th * 0.658, tw * 0.008, th * 0.02);
    const py = th * (0.382 + i * 0.023);
    txCtx.fillRect(tw * 0.324, py, tw * 0.018, th * 0.01);
    txCtx.fillRect(tw * 0.558, py, tw * 0.018, th * 0.01);
  }

  // Via array along right RF shield perimeter
  for (let i = 0; i < 8; i++) {
    const vy = th * (0.25 + i * 0.038);
    txCtx.beginPath();
    txCtx.arc(tw * 0.654, vy, 3.2 * scale, 0, Math.PI * 2);
    txCtx.fill();
  }

  // Clean restrained silkscreen markings
  txCtx.fillStyle = 'rgba(247,244,236,0.44)';
  txCtx.font = `600 ${Math.round(12 * scale)}px "Space Grotesk", system-ui, sans-serif`;
  txCtx.fillText('RRGI · TX-NODE REV 04', tw * 0.05, th * 0.92);
  txCtx.fillText('MCU', tw * 0.435, th * 0.34);
  txCtx.fillText('RF LINK', tw * 0.74, th * 0.21);
  txCtx.fillText('XTAL', tw * 0.43, th * 0.86);

  // 2. Compact Secondary RX Receiver Board
  const [rxC, rxCtx] = makeCanvas(sz(512), sz(512));
  const rw = rxC.width;
  rxCtx.fillStyle = '#2E5649';
  rxCtx.fillRect(0, 0, rw, rw);
  rxCtx.strokeStyle = 'rgba(247,244,236,0.28)';
  rxCtx.lineWidth = Math.max(1, scale * 1.6);
  rxCtx.strokeRect(rw * 0.05, rw * 0.05, rw * 0.9, rw * 0.9);
  rxCtx.strokeRect(rw * 0.38, rw * 0.36, rw * 0.28, rw * 0.28);
  rxCtx.fillStyle = '#B77B48';
  rxCtx.fillRect(rw * 0.22, rw * 0.46, rw * 0.16, rw * 0.025);
  rxCtx.fillStyle = 'rgba(247,244,236,0.45)';
  rxCtx.font = `600 ${Math.round(14 * scale)}px "Space Grotesk", system-ui, sans-serif`;
  rxCtx.fillText('RX-NODE', rw * 0.1, rw * 0.88);

  // 3. Unbranded Matte Graphite Microcontroller Top Engraving
  const [mC, mCtx] = makeCanvas(sz(256), sz(256));
  const mw = mC.width;
  mCtx.fillStyle = '#232A34';
  mCtx.fillRect(0, 0, mw, mw);
  mCtx.strokeStyle = 'rgba(247,244,236,0.16)';
  mCtx.lineWidth = Math.max(1, scale * 1.5);
  mCtx.strokeRect(mw * 0.08, mw * 0.08, mw * 0.84, mw * 0.84);
  // Pin-1 dimple circle
  mCtx.fillStyle = 'rgba(247,244,236,0.34)';
  mCtx.beginPath();
  mCtx.arc(mw * 0.18, mw * 0.82, mw * 0.04, 0, Math.PI * 2);
  mCtx.fill();
  mCtx.fillStyle = 'rgba(247,244,236,0.68)';
  mCtx.textAlign = 'center';
  mCtx.font = `700 ${Math.round(24 * scale)}px "Space Grotesk", system-ui, sans-serif`;
  mCtx.fillText('MCU-32', mw * 0.5, mw * 0.48);
  mCtx.fillStyle = 'rgba(247,244,236,0.42)';
  mCtx.font = `500 ${Math.round(12 * scale)}px "Manrope", system-ui, sans-serif`;
  mCtx.fillText('EMBEDDED CORE', mw * 0.5, mw * 0.59);

  const txPcbMap = finishTex(txC, anisotropy);
  const rxPcbMap = finishTex(rxC, anisotropy);
  const mcuTopMap = finishTex(mC, anisotropy);

  return {
    txPcbMap,
    rxPcbMap,
    mcuTopMap,
    dispose: () => {
      txPcbMap.dispose();
      rxPcbMap.dispose();
      mcuTopMap.dispose();
    },
  };
}
