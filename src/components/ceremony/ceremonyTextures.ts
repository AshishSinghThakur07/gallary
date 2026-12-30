import * as THREE from 'three';

/**
 * Deterministic procedural PBR texture generator for the Ceremonial Engine.
 * Produces seamless marble veins, brushed champagne gold, obsidian marble,
 * burgundy velvet weave, and parchment paper — zero external image downloads
 * so offline seminar-hall projection renders reliably every time.
 */

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function configureTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, isColor = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface CeremonyTextureSet {
  ivoryMarbleMap: THREE.CanvasTexture;
  ivoryMarbleBump: THREE.CanvasTexture;
  ivoryMarbleRough: THREE.CanvasTexture;
  floorTileMap: THREE.CanvasTexture;
  floorTileRough: THREE.CanvasTexture;
  obsidianMarbleMap: THREE.CanvasTexture;
  goldBrushedBump: THREE.CanvasTexture;
  goldBrushedRough: THREE.CanvasTexture;
  velvetWeaveMap: THREE.CanvasTexture;
  velvetBump: THREE.CanvasTexture;
  dispose: () => void;
}

export function createCeremonyTextures(): CeremonyTextureSet {
  // 1. Warm Ivory Marble (walls, pillars, arches, pedestal)
  const [mCanvas, mCtx] = makeCanvas(512, 512);
  const [mbCanvas, mbCtx] = makeCanvas(512, 512);
  const [mrCanvas, mrCtx] = makeCanvas(512, 512);
  const rand = seededRand(42);

  mCtx.fillStyle = '#F6F2E9';
  mCtx.fillRect(0, 0, 512, 512);
  mbCtx.fillStyle = '#808080';
  mbCtx.fillRect(0, 0, 512, 512);
  mrCtx.fillStyle = '#6A6A6A';
  mrCtx.fillRect(0, 0, 512, 512);

  // Subtle mineral wash patches
  for (let i = 0; i < 42; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 36 + rand() * 88;
    const g = mCtx.createRadialGradient(x, y, 0, x, y, r);
    const warm = rand() > 0.5 ? 'rgba(232,224,209,0.22)' : 'rgba(255,253,248,0.26)';
    g.addColorStop(0, warm);
    g.addColorStop(1, 'rgba(246,242,233,0)');
    mCtx.fillStyle = g;
    mCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Soft diagonal marble mineral veins
  for (let v = 0; v < 22; v++) {
    let x = rand() * 512;
    let y = rand() * 512;
    mCtx.beginPath();
    mbCtx.beginPath();
    mrCtx.beginPath();
    mCtx.moveTo(x, y);
    mbCtx.moveTo(x, y);
    mrCtx.moveTo(x, y);
    const segs = 14 + Math.floor(rand() * 14);
    for (let s = 0; s < segs; s++) {
      x += 18 + rand() * 24;
      y += (rand() - 0.35) * 32;
      mCtx.lineTo(x, y);
      mbCtx.lineTo(x, y);
      mrCtx.lineTo(x, y);
    }
    const alpha = 0.08 + rand() * 0.14;
    mCtx.strokeStyle = v % 3 === 0 ? `rgba(196,178,142,${alpha})` : `rgba(176,168,154,${alpha})`;
    mCtx.lineWidth = 0.7 + rand() * 1.9;
    mCtx.stroke();

    mbCtx.strokeStyle = 'rgba(105,105,105,0.22)';
    mbCtx.lineWidth = 1.1;
    mbCtx.stroke();

    mrCtx.strokeStyle = 'rgba(135,135,135,0.25)';
    mrCtx.lineWidth = 1.2;
    mrCtx.stroke();
  }

  // 2. Large Architectural Marble Floor Tiles with thin champagne-gold inlays
  const [fCanvas, fCtx] = makeCanvas(512, 512);
  const [frCanvas, frCtx] = makeCanvas(512, 512);
  fCtx.drawImage(mCanvas, 0, 0);
  fCtx.fillStyle = 'rgba(232,225,212,0.34)';
  fCtx.fillRect(0, 0, 512, 512);
  fCtx.strokeStyle = 'rgba(214,179,106,0.52)';
  fCtx.lineWidth = 2.4;
  fCtx.strokeRect(2, 2, 252, 252);
  fCtx.strokeRect(258, 2, 252, 252);
  fCtx.strokeRect(2, 258, 252, 252);
  fCtx.strokeRect(258, 258, 252, 252);

  frCtx.fillStyle = '#383838'; // controlled gloss (NOT mirror!)
  frCtx.fillRect(0, 0, 512, 512);
  frCtx.drawImage(mrCanvas, 0, 0);
  frCtx.strokeStyle = '#909090';
  frCtx.lineWidth = 3;
  frCtx.strokeRect(2, 2, 252, 252);
  frCtx.strokeRect(258, 2, 252, 252);
  frCtx.strokeRect(2, 258, 252, 252);
  frCtx.strokeRect(258, 258, 252, 252);

  // 3. Obsidian Black Marble (trophy base & pedestal accent band)
  const [oCanvas, oCtx] = makeCanvas(256, 256);
  oCtx.fillStyle = '#181819';
  oCtx.fillRect(0, 0, 256, 256);
  for (let v = 0; v < 14; v++) {
    let x = rand() * 256;
    let y = rand() * 256;
    oCtx.beginPath();
    oCtx.moveTo(x, y);
    for (let s = 0; s < 10; s++) {
      x += 18 + rand() * 22;
      y += (rand() - 0.5) * 26;
      oCtx.lineTo(x, y);
    }
    oCtx.strokeStyle = v % 3 === 0 ? 'rgba(214,179,106,0.22)' : 'rgba(220,220,225,0.1)';
    oCtx.lineWidth = 0.6 + rand() * 1.1;
    oCtx.stroke();
  }

  // 4. Directional Brushed Champagne Gold (anisotropic micro-scratches)
  const [gbCanvas, gbCtx] = makeCanvas(256, 256);
  const [grCanvas, grCtx] = makeCanvas(256, 256);
  gbCtx.fillStyle = '#808080';
  gbCtx.fillRect(0, 0, 256, 256);
  grCtx.fillStyle = '#383838'; // ~0.22 roughness base
  grCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 112 + Math.floor(rand() * 32);
    gbCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    gbCtx.fillRect(0, y, 256, 1);
    const rShade = 42 + Math.floor(rand() * 26);
    grCtx.fillStyle = `rgb(${rShade},${rShade},${rShade})`;
    grCtx.fillRect(0, y, 256, 1);
  }

  // 5. Royal Burgundy Velvet Fabric Weave
  const [vCanvas, vCtx] = makeCanvas(256, 256);
  const [vbCanvas, vbCtx] = makeCanvas(256, 256);
  vCtx.fillStyle = '#650F20';
  vCtx.fillRect(0, 0, 256, 256);
  vbCtx.fillStyle = '#7E7E7E';
  vbCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const n = rand();
      if (n > 0.52) {
        vCtx.fillStyle = n > 0.8 ? 'rgba(130,28,46,0.28)' : 'rgba(54,8,16,0.25)';
        vCtx.fillRect(x, y, 2, 2);
        const b = n > 0.8 ? 148 : 108;
        vbCtx.fillStyle = `rgb(${b},${b},${b})`;
        vbCtx.fillRect(x, y, 2, 2);
      }
    }
  }

  const ivoryMarbleMap = configureTexture(mCanvas, 2, 2, true);
  const ivoryMarbleBump = configureTexture(mbCanvas, 2, 2, false);
  const ivoryMarbleRough = configureTexture(mrCanvas, 2, 2, false);
  const floorTileMap = configureTexture(fCanvas, 5, 5, true);
  const floorTileRough = configureTexture(frCanvas, 5, 5, false);
  const obsidianMarbleMap = configureTexture(oCanvas, 1, 1, true);
  const goldBrushedBump = configureTexture(gbCanvas, 2, 2, false);
  const goldBrushedRough = configureTexture(grCanvas, 2, 2, false);
  const velvetWeaveMap = configureTexture(vCanvas, 3, 4, true);
  const velvetBump = configureTexture(vbCanvas, 3, 4, false);

  return {
    ivoryMarbleMap,
    ivoryMarbleBump,
    ivoryMarbleRough,
    floorTileMap,
    floorTileRough,
    obsidianMarbleMap,
    goldBrushedBump,
    goldBrushedRough,
    velvetWeaveMap,
    velvetBump,
    dispose: () => {
      [
        ivoryMarbleMap,
        ivoryMarbleBump,
        ivoryMarbleRough,
        floorTileMap,
        floorTileRough,
        obsidianMarbleMap,
        goldBrushedBump,
        goldBrushedRough,
        velvetWeaveMap,
        velvetBump,
      ].forEach((t) => t.dispose());
    },
  };
}
