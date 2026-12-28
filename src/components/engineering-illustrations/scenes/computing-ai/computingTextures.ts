import * as THREE from 'three';

export interface ComputingTextures {
  pcbMap: THREE.CanvasTexture;
  substrateMap: THREE.CanvasTexture;
  dieColorMap: THREE.CanvasTexture;
  dieRoughnessMap: THREE.CanvasTexture;
  dieEmissiveMap: THREE.CanvasTexture;
  ihsColorMap: THREE.CanvasTexture;
  ihsRoughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable for procedural PBR texture');
  return [c, ctx];
}

function finishTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  colorSpace: THREE.ColorSpace = THREE.SRGBColorSpace,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = anisotropy;
  tex.colorSpace = colorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates clean, unbranded procedural PBR textures for the Computing & AI
 * hardware illustration (zero external image downloads, zero brand marks).
 */
export function createComputingTextures(
  scale: 0.5 | 1 = 1,
  anisotropy: 4 | 8 | 16 = 8,
): ComputingTextures {
  const sz = (n: number) => Math.max(128, Math.round(n * scale));

  // 1. Motherboard PCB matte graphite-navy soldermask with copper micro-buses & silkscreen
  const [pcbCanvas, pcbCtx] = makeCanvas(sz(1024), sz(768));
  const pw = pcbCanvas.width;
  const ph = pcbCanvas.height;
  pcbCtx.fillStyle = '#243450';
  pcbCtx.fillRect(0, 0, pw, ph);

  // Subtle woven FR-4 fiberglass grain
  pcbCtx.fillStyle = 'rgba(255,255,255,0.015)';
  for (let y = 0; y < ph; y += 4) {
    pcbCtx.fillRect(0, y, pw, 1);
  }
  pcbCtx.fillStyle = 'rgba(0,0,0,0.04)';
  for (let x = 0; x < pw; x += 6) {
    pcbCtx.fillRect(x, 0, 1, ph);
  }

  // Fine copper silkscreen ground-plane trace grids
  pcbCtx.strokeStyle = 'rgba(183,123,72,0.22)';
  pcbCtx.lineWidth = Math.max(1, scale * 1.4);
  for (let i = 0; i < 16; i++) {
    const y = ph * 0.25 + i * (ph * 0.032);
    pcbCtx.beginPath();
    pcbCtx.moveTo(pw * 0.52, y);
    pcbCtx.lineTo(pw * 0.68, y);
    pcbCtx.lineTo(pw * 0.72, y + (i % 2 === 0 ? -8 : 8) * scale);
    pcbCtx.stroke();
  }

  // Subtle white-ivory architectural silkscreen outlines & mounting fiducials
  pcbCtx.strokeStyle = 'rgba(247,244,236,0.16)';
  pcbCtx.lineWidth = Math.max(1, scale * 1.6);
  pcbCtx.strokeRect(pw * 0.025, ph * 0.032, pw * 0.95, ph * 0.936);

  // Socket perimeter silkscreen frame
  pcbCtx.strokeStyle = 'rgba(247,244,236,0.26)';
  pcbCtx.strokeRect(pw * 0.265, ph * 0.285, pw * 0.355, ph * 0.465);

  // Fine diagonal copper trace field beneath PCIe lane
  pcbCtx.strokeStyle = 'rgba(183,123,72,0.26)';
  for (let i = 0; i < 10; i++) {
    const sx = pw * 0.14 + i * pw * 0.035;
    pcbCtx.beginPath();
    pcbCtx.moveTo(sx, ph * 0.8);
    pcbCtx.lineTo(sx + pw * 0.02, ph * 0.74);
    pcbCtx.lineTo(sx + pw * 0.08, ph * 0.74);
    pcbCtx.stroke();
  }

  // Small muted silkscreen technical zone label
  pcbCtx.fillStyle = 'rgba(247,244,236,0.28)';
  pcbCtx.font = `600 ${Math.round(11 * scale)}px "Space Grotesk", system-ui, sans-serif`;
  pcbCtx.fillText('RRGI · SYSTEM BOARD · REV 01', pw * 0.66, ph * 0.93);
  pcbCtx.fillText('DIMM CH-A / CH-B', pw * 0.69, ph * 0.22);

  // 2. Processor Organic Substrate (dark navy-slate carrier with fine gold micro-traces)
  const [subCanvas, subCtx] = makeCanvas(sz(512), sz(512));
  const sw = subCanvas.width;
  subCtx.fillStyle = '#273E57';
  subCtx.fillRect(0, 0, sw, sw);
  subCtx.strokeStyle = 'rgba(183,123,72,0.34)';
  subCtx.lineWidth = Math.max(1, scale * 1.4);
  for (let i = 0; i < 20; i++) {
    const p = sw * (0.08 + i * 0.044);
    subCtx.beginPath();
    subCtx.moveTo(p, sw * 0.04);
    subCtx.lineTo(p, sw * 0.18);
    subCtx.stroke();
    subCtx.beginPath();
    subCtx.moveTo(p, sw * 0.82);
    subCtx.lineTo(p, sw * 0.96);
    subCtx.stroke();
    subCtx.beginPath();
    subCtx.moveTo(sw * 0.04, p);
    subCtx.lineTo(sw * 0.18, p);
    subCtx.stroke();
    subCtx.beginPath();
    subCtx.moveTo(sw * 0.82, p);
    subCtx.lineTo(sw * 0.96, p);
    subCtx.stroke();
  }
  // Pin-1 alignment triangle (copper)
  subCtx.fillStyle = '#D0945E';
  subCtx.beginPath();
  subCtx.moveTo(sw * 0.05, sw * 0.95);
  subCtx.lineTo(sw * 0.13, sw * 0.95);
  subCtx.lineTo(sw * 0.05, sw * 0.87);
  subCtx.closePath();
  subCtx.fill();

  // 3. Semiconductor Die — conceptual multi-tile microarchitecture (color, roughness, emissive)
  const [dieColC, dieColCtx] = makeCanvas(sz(512), sz(512));
  const [dieRghC, dieRghCtx] = makeCanvas(sz(512), sz(512));
  const [dieEmiC, dieEmiCtx] = makeCanvas(sz(512), sz(512));
  const dw = dieColC.width;

  dieColCtx.fillStyle = '#28384F';
  dieColCtx.fillRect(0, 0, dw, dw);
  dieRghCtx.fillStyle = '#555555';
  dieRghCtx.fillRect(0, 0, dw, dw);
  dieEmiCtx.fillStyle = '#000000';
  dieEmiCtx.fillRect(0, 0, dw, dw);

  // Outer copper interposer border frame
  dieColCtx.strokeStyle = '#B77B48';
  dieColCtx.lineWidth = dw * 0.025;
  dieColCtx.strokeRect(dw * 0.03, dw * 0.03, dw * 0.94, dw * 0.94);

  // 2x4 organized conceptual compute core tiles
  const coreCols = 4;
  const coreRows = 2;
  const padX = dw * 0.09;
  const padY = dw * 0.12;
  const gap = dw * 0.028;
  const cw = (dw - padX * 2 - gap * (coreCols - 1)) / coreCols;
  const ch = (dw * 0.44 - gap) / coreRows;

  for (let r = 0; r < coreRows; r++) {
    for (let c = 0; c < coreCols; c++) {
      const x = padX + c * (cw + gap);
      const y = padY + r * (ch + gap);
      dieColCtx.fillStyle = '#3F587C';
      dieColCtx.fillRect(x, y, cw, ch);
      dieColCtx.strokeStyle = '#6B85AA';
      dieColCtx.lineWidth = Math.max(1, scale * 1.2);
      dieColCtx.strokeRect(x, y, cw, ch);

      // Internal micro-array stripes
      dieColCtx.fillStyle = '#25354D';
      for (let s = 1; s < 5; s++) {
        dieColCtx.fillRect(x + cw * 0.08, y + (ch / 5) * s, cw * 0.84, ch * 0.08);
      }

      // Glossy silicon region in roughness map
      dieRghCtx.fillStyle = '#2B2B2B';
      dieRghCtx.fillRect(x, y, cw, ch);

      // Subtle orange core boundary mask in emissive map
      dieEmiCtx.strokeStyle = '#FF8500';
      dieEmiCtx.lineWidth = Math.max(1.5, scale * 2.2);
      dieEmiCtx.strokeRect(x + 2, y + 2, cw - 4, ch - 4);
    }
  }

  // Central L3 cache / interconnect crossbar bus
  dieColCtx.fillStyle = '#B77B48';
  dieColCtx.fillRect(padX, dw * 0.6, dw - padX * 2, dw * 0.055);
  dieEmiCtx.fillStyle = '#FFB15C';
  dieEmiCtx.fillRect(padX, dw * 0.618, dw - padX * 2, dw * 0.018);

  // Lower matrix / AI accelerator SRAM banks
  const accCols = 6;
  const aw = (dw - padX * 2 - gap * 0.7 * (accCols - 1)) / accCols;
  for (let i = 0; i < accCols; i++) {
    const x = padX + i * (aw + gap * 0.7);
    dieColCtx.fillStyle = '#3E5575';
    dieColCtx.fillRect(x, dw * 0.7, aw, dw * 0.17);
    dieColCtx.fillStyle = '#223146';
    dieColCtx.fillRect(x + aw * 0.14, dw * 0.725, aw * 0.72, dw * 0.12);
    dieRghCtx.fillStyle = '#363636';
    dieRghCtx.fillRect(x, dw * 0.7, aw, dw * 0.17);
  }

  // 4. Brushed Aluminum Integrated Heat Spreader (IHS) with subtle laser-etched typography
  const [ihsColC, ihsColCtx] = makeCanvas(sz(512), sz(512));
  const [ihsRghC, ihsRghCtx] = makeCanvas(sz(512), sz(512));
  const iw = ihsColC.width;

  ihsColCtx.fillStyle = '#BEC6D0';
  ihsColCtx.fillRect(0, 0, iw, iw);
  ihsRghCtx.fillStyle = '#525252';
  ihsRghCtx.fillRect(0, 0, iw, iw);

  // Directional horizontal brushed aluminum micro-grain
  for (let y = 0; y < iw; y += 2) {
    const v = ((y * 37) % 19) - 9;
    ihsColCtx.fillStyle = v > 0 ? 'rgba(255,255,255,0.045)' : 'rgba(16,27,53,0.04)';
    ihsColCtx.fillRect(0, y, iw, 1);
    const rv = 76 + ((y * 13) % 24);
    ihsRghCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    ihsRghCtx.fillRect(0, y, iw, 1);
  }

  // Machined inset border hairline
  ihsColCtx.strokeStyle = 'rgba(16,27,53,0.22)';
  ihsColCtx.lineWidth = Math.max(1, scale * 1.5);
  ihsColCtx.strokeRect(iw * 0.08, iw * 0.08, iw * 0.84, iw * 0.84);

  // Corner pin-1 orientation triangle
  ihsColCtx.fillStyle = 'rgba(16,27,53,0.48)';
  ihsColCtx.beginPath();
  ihsColCtx.moveTo(iw * 0.12, iw * 0.88);
  ihsColCtx.lineTo(iw * 0.18, iw * 0.88);
  ihsColCtx.lineTo(iw * 0.12, iw * 0.82);
  ihsColCtx.closePath();
  ihsColCtx.fill();

  // Minimal restrained laser-etched unbranded institutional specification
  ihsColCtx.fillStyle = 'rgba(24,34,52,0.72)';
  ihsColCtx.textAlign = 'center';
  ihsColCtx.font = `700 ${Math.round(30 * scale)}px "Space Grotesk", system-ui, sans-serif`;
  ihsColCtx.fillText('RRGI', iw * 0.5, iw * 0.44);
  ihsColCtx.fillStyle = 'rgba(24,34,52,0.52)';
  ihsColCtx.font = `600 ${Math.round(16 * scale)}px "Manrope", system-ui, sans-serif`;
  ihsColCtx.fillText('COMPUTE CORE · ARCH-01', iw * 0.5, iw * 0.525);
  ihsColCtx.fillStyle = 'rgba(24,34,52,0.38)';
  ihsColCtx.font = `500 ${Math.round(12 * scale)}px "Manrope", system-ui, sans-serif`;
  ihsColCtx.fillText('CONCEPTUAL SILICON UNIT', iw * 0.5, iw * 0.585);

  const pcbMap = finishTexture(pcbCanvas, anisotropy);
  const substrateMap = finishTexture(subCanvas, anisotropy);
  const dieColorMap = finishTexture(dieColC, anisotropy);
  const dieRoughnessMap = finishTexture(dieRghC, anisotropy, THREE.NoColorSpace);
  const dieEmissiveMap = finishTexture(dieEmiC, anisotropy);
  const ihsColorMap = finishTexture(ihsColC, anisotropy);
  const ihsRoughnessMap = finishTexture(ihsRghC, anisotropy, THREE.NoColorSpace);

  return {
    pcbMap,
    substrateMap,
    dieColorMap,
    dieRoughnessMap,
    dieEmissiveMap,
    ihsColorMap,
    ihsRoughnessMap,
    dispose: () => {
      pcbMap.dispose();
      substrateMap.dispose();
      dieColorMap.dispose();
      dieRoughnessMap.dispose();
      dieEmissiveMap.dispose();
      ihsColorMap.dispose();
      ihsRoughnessMap.dispose();
    },
  };
}
