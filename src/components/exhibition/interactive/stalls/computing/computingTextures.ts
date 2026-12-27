import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../../config/exhibitionSceneConfig';

const DISPLAY_FONT = EXHIBITION_SCENE_CONFIG.fontFamilies.display;
const BODY_FONT = EXHIBITION_SCENE_CONFIG.fontFamilies.body;

/** Draws crisp multilayer motherboard PCB copper traces, pads, and socket silkscreen. */
export function drawMotherboardTexture(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  ctx.fillStyle = '#15342B';
  ctx.fillRect(0, 0, w, h);

  // Subtle fiberglass weave grid
  ctx.strokeStyle = 'rgba(255,255,255,0.025)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Fine routed copper traces connecting socket to RAM & PCIe zones
  ctx.strokeStyle = 'rgba(182, 160, 108, 0.36)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 10; i += 1) {
    const y = h * 0.25 + i * (h * 0.052);
    ctx.beginPath();
    ctx.moveTo(w * 0.56, y);
    ctx.lineTo(w * 0.68, y);
    ctx.lineTo(w * 0.72, y + (i - 4.5) * 4);
    ctx.lineTo(w * 0.84, y + (i - 4.5) * 4);
    ctx.stroke();
  }

  for (let i = 0; i < 8; i += 1) {
    const x = w * 0.28 + i * (w * 0.04);
    ctx.beginPath();
    ctx.moveTo(x, h * 0.66);
    ctx.lineTo(x, h * 0.8);
    ctx.stroke();
  }

  // White silkscreen CPU socket outline
  ctx.strokeStyle = 'rgba(240,236,226,0.52)';
  ctx.lineWidth = 3;
  ctx.strokeRect(w * 0.29, h * 0.23, w * 0.26, h * 0.42);

  // Alignment triangle corner
  ctx.fillStyle = EXHIBITION_PALETTE.signatureOrange;
  ctx.beginPath();
  ctx.moveTo(w * 0.3, h * 0.245);
  ctx.lineTo(w * 0.33, h * 0.245);
  ctx.lineTo(w * 0.3, h * 0.295);
  ctx.closePath();
  ctx.fill();

  // Mounting hole rings
  const holes = [
    [0.05, 0.08],
    [0.95, 0.08],
    [0.05, 0.92],
    [0.95, 0.92],
  ];
  holes.forEach(([hx, hy]) => {
    ctx.beginPath();
    ctx.arc(w * hx, h * hy, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#0D1F19';
    ctx.fill();
    ctx.strokeStyle = '#C9B078';
    ctx.lineWidth = 4;
    ctx.stroke();
  });

  // Silkscreen reference text
  ctx.font = `700 ${Math.round(h * 0.045)}px ${BODY_FONT}`;
  ctx.fillStyle = 'rgba(240,236,226,0.65)';
  ctx.fillText('RRGI-BOARD REV 2.6', w * 0.06, h * 0.14);
  ctx.fillText('LGA SOCKET', w * 0.32, h * 0.71);
}

/** Draws crisp conceptual AI / Computing workflow panel (`INPUT -> PROCESSING -> OUTPUT`). */
export function drawWorkstationScreen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  ctx.fillStyle = '#111C30';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(240,236,226,0.16)';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  ctx.font = `700 ${Math.round(h * 0.09)}px ${BODY_FONT}`;
  ctx.fillStyle = EXHIBITION_PALETTE.signatureOrange;
  ctx.textAlign = 'left';
  ctx.fillText('CONCEPTUAL COMPUTING WORKFLOW', 36, 56);

  ctx.font = `600 ${Math.round(h * 0.065)}px ${BODY_FONT}`;
  ctx.fillStyle = 'rgba(240,236,226,0.58)';
  ctx.fillText('Illustrative Representation — Not Live Telemetry', 36, h - 36);

  const stages = [
    { label: 'INPUT', sub: 'Data', x: 40 },
    { label: 'PROCESSING', sub: 'Model', x: w * 0.365 },
    { label: 'OUTPUT', sub: 'Result', x: w * 0.69 },
  ];
  const bw = w * 0.24;
  const bh = h * 0.36;
  const by = h * 0.33;

  stages.forEach((st, idx) => {
    ctx.fillStyle = idx === 1 ? '#1F3659' : '#182842';
    ctx.fillRect(st.x, by, bw, bh);
    ctx.strokeStyle = idx === 1 ? '#4D7EA8' : 'rgba(240,236,226,0.34)';
    ctx.lineWidth = 3;
    ctx.strokeRect(st.x, by, bw, bh);

    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.round(h * 0.09)}px ${DISPLAY_FONT}`;
    ctx.fillStyle = EXHIBITION_PALETTE.warmIvory;
    ctx.fillText(st.label, st.x + bw / 2, by + bh * 0.45);
    ctx.font = `600 ${Math.round(h * 0.068)}px ${BODY_FONT}`;
    ctx.fillStyle = 'rgba(240,236,226,0.68)';
    ctx.fillText(st.sub, st.x + bw / 2, by + bh * 0.72);

    if (idx < 2) {
      const ax1 = st.x + bw + 8;
      const ax2 = stages[idx + 1].x - 8;
      const ay = by + bh / 2;
      ctx.strokeStyle = EXHIBITION_PALETTE.signatureOrange;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ax1, ay);
      ctx.lineTo(ax2, ay);
      ctx.stroke();
    }
  });
}
