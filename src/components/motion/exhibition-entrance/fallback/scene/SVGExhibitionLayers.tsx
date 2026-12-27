import { SCENE_DIMENSIONS } from '../../config/sceneConfig';
import { SVG_SCENE_CONFIG } from '../config/svgSceneConfig';
import {
  isoBoxFaces,
  isoPath,
  isoPolygon,
  projectIso,
} from '../utils/isometricProjection';

const P = SVG_SCENE_CONFIG.palette;
const HALF_W = SCENE_DIMENSIONS.platformWidth * 0.5;
const HALF_D = SCENE_DIMENSIONS.platformDepth * 0.5;
const FLOOR_Y = 0.58;

interface IsoBlockProps {
  cx: number;
  y: number;
  cz: number;
  w: number;
  h: number;
  d: number;
  top: string;
  left: string;
  right: string;
  stroke?: string;
  strokeWidth?: number;
}

function IsoBlock({
  cx,
  y,
  cz,
  w,
  h,
  d,
  top,
  left,
  right,
  stroke,
  strokeWidth = 0.6,
}: IsoBlockProps) {
  const f = isoBoxFaces(cx, y, cz, w, h, d);
  return (
    <g>
      <polygon points={f.top} fill={top} stroke={stroke} strokeWidth={stroke ? strokeWidth : 0} />
      <polygon points={f.left} fill={left} stroke={stroke} strokeWidth={stroke ? strokeWidth : 0} />
      <polygon points={f.right} fill={right} stroke={stroke} strokeWidth={stroke ? strokeWidth : 0} />
    </g>
  );
}

/**
 * Pure isometric SVG architectural booth matching AN-06 coordinates & palette.
 */
function SVGBooth({
  cx,
  cz,
  height,
  pedestalH,
  accentColor,
}: {
  cx: number;
  cz: number;
  height: number;
  pedestalH: number;
  accentColor: string;
}) {
  const bw = 2.4;
  const bd = 1.6;
  const wallT = 0.08;
  const pillarW = 0.09;
  const rearZ = cz - bd * 0.5;
  const frontZ = cz + bd * 0.5;

  return (
    <g>
      {/* Rear partition panel */}
      <IsoBlock
        cx={cx}
        y={FLOOR_Y}
        cz={rearZ + wallT * 0.5}
        w={bw}
        h={height}
        d={wallT}
        top={P.boothWallFront}
        left={P.boothWallLeft}
        right={P.boothWallRight}
      />
      {/* Left/right front structural pillars */}
      <IsoBlock
        cx={cx - bw * 0.5 + pillarW * 0.5}
        y={FLOOR_Y}
        cz={frontZ - pillarW * 0.5}
        w={pillarW}
        h={height}
        d={pillarW}
        top={P.boothBeamTop}
        left={P.darkLeft}
        right={P.darkRight}
      />
      <IsoBlock
        cx={cx + bw * 0.5 - pillarW * 0.5}
        y={FLOOR_Y}
        cz={frontZ - pillarW * 0.5}
        w={pillarW}
        h={height}
        d={pillarW}
        top={P.boothBeamTop}
        left={P.darkLeft}
        right={P.darkRight}
      />
      {/* Overhead structural beam */}
      <IsoBlock
        cx={cx}
        y={FLOOR_Y + height}
        cz={cz}
        w={bw}
        h={0.09}
        d={bd}
        top={P.boothBeamTop}
        left={P.boothBeam}
        right={P.darkRight}
      />
      {/* Single restrained architectural accent strip */}
      <IsoBlock
        cx={cx}
        y={FLOOR_Y + height + 0.09}
        cz={frontZ - 0.06}
        w={bw * 0.88}
        h={0.035}
        d={0.05}
        top={accentColor}
        left={accentColor}
        right={P.orangeDark}
      />
      {/* Interior exhibit pedestal */}
      <IsoBlock
        cx={cx}
        y={FLOOR_Y}
        cz={cz + 0.12}
        w={0.96}
        h={pedestalH}
        d={0.78}
        top={P.pedestalTop}
        left={P.pedestalLeft}
        right={P.pedestalRight}
      />
    </g>
  );
}

/**
 * Six recognizable miniature scientific exhibit silhouettes (zero labels,
 * zero external images, zero heavy filters).
 */
function ExhibitSilhouette({
  kind,
  cx,
  cz,
  baseY,
}: {
  kind: 'robotics' | 'energy' | 'space' | 'electronics' | 'infra' | 'computing';
  cx: number;
  cz: number;
  baseY: number;
}) {
  switch (kind) {
    case 'robotics':
      return (
        <g>
          <IsoBlock cx={cx} y={baseY} cz={cz} w={0.44} h={0.14} d={0.44} top={P.darkTop} left={P.darkLeft} right={P.darkRight} />
          <IsoBlock cx={cx} y={baseY + 0.14} cz={cz} w={0.28} h={0.42} d={0.24} top={P.orangeTop} left={P.orangeMain} right={P.orangeDark} />
          <IsoBlock cx={cx + 0.18} y={baseY + 0.44} cz={cz + 0.04} w={0.32} h={0.1} d={0.1} top={P.metalTop} left={P.metalLeft} right={P.metalRight} />
          <IsoBlock cx={cx} y={baseY + 0.56} cz={cz} w={0.22} h={0.16} d={0.2} top={P.boothWallFront} left={P.boothWallLeft} right={P.boothWallRight} />
        </g>
      );

    case 'energy': {
      const hub = projectIso(cx - 0.14, baseY + 0.92, cz);
      return (
        <g>
          {/* Wind turbine tower + blades */}
          <IsoBlock cx={cx - 0.14} y={baseY} cz={cz} w={0.11} h={0.92} d={0.11} top={P.boothWallFront} left={P.boothWallLeft} right={P.boothWallRight} />
          <circle cx={hub.x} cy={hub.y} r={3.8} fill={P.orangeMain} />
          <line x1={hub.x} y1={hub.y} x2={hub.x} y2={hub.y - 20} stroke={P.deckTop} strokeWidth={2.4} strokeLinecap="round" />
          <line x1={hub.x} y1={hub.y} x2={hub.x + 17} y2={hub.y + 10} stroke={P.deckTop} strokeWidth={2.4} strokeLinecap="round" />
          <line x1={hub.x} y1={hub.y} x2={hub.x - 16} y2={hub.y + 11} stroke={P.deckTop} strokeWidth={2.4} strokeLinecap="round" />
          {/* Compact solar array */}
          <IsoBlock cx={cx + 0.24} y={baseY} cz={cz + 0.12} w={0.42} h={0.16} d={0.34} top={P.darkTop} left={P.darkLeft} right={P.darkRight} stroke={P.deckTop} strokeWidth={0.5} />
        </g>
      );
    }

    case 'space':
      return (
        <g>
          {/* Twin solar wings */}
          <IsoBlock cx={cx - 0.34} y={baseY + 0.42} cz={cz} w={0.36} h={0.05} d={0.22} top={P.darkTop} left={P.darkLeft} right={P.darkRight} stroke={P.deckTop} strokeWidth={0.4} />
          <IsoBlock cx={cx + 0.34} y={baseY + 0.42} cz={cz} w={0.36} h={0.05} d={0.22} top={P.darkTop} left={P.darkLeft} right={P.darkRight} stroke={P.deckTop} strokeWidth={0.4} />
          {/* Stand & satellite body */}
          <IsoBlock cx={cx} y={baseY} cz={cz} w={0.08} h={0.32} d={0.08} top={P.metalTop} left={P.metalLeft} right={P.metalRight} />
          <IsoBlock cx={cx} y={baseY + 0.32} cz={cz} w={0.3} h={0.3} d={0.28} top={P.metalTop} left={P.metalLeft} right={P.metalRight} />
          <IsoBlock cx={cx} y={baseY + 0.62} cz={cz} w={0.12} h={0.12} d={0.12} top={P.orangeTop} left={P.orangeMain} right={P.orangeDark} />
        </g>
      );

    case 'electronics': {
      const traceA = isoPath([
        [cx - 0.3, baseY + 0.09, cz],
        [cx + 0.3, baseY + 0.09, cz],
      ]);
      const traceB = isoPath([
        [cx, baseY + 0.09, cz - 0.24],
        [cx, baseY + 0.09, cz + 0.24],
      ]);
      return (
        <g>
          {/* PCB slab */}
          <IsoBlock cx={cx} y={baseY} cz={cz} w={0.72} h={0.08} d={0.58} top={P.darkTop} left={P.darkLeft} right={P.darkRight} />
          {/* Copper/ivory traces */}
          <path d={traceA} stroke={P.deckTop} strokeWidth={1.1} opacity={0.55} fill="none" />
          <path d={traceB} stroke={P.orangeMain} strokeWidth={1.1} opacity={0.75} fill="none" />
          {/* Socket frame awaiting carried CPU chip */}
          <IsoBlock cx={cx} y={baseY + 0.08} cz={cz} w={0.28} h={0.03} d={0.28} top={P.metalTop} left={P.metalLeft} right={P.metalRight} />
        </g>
      );
    }

    case 'infra':
      return (
        <g>
          {/* Bridge deck & twin piers */}
          <IsoBlock cx={cx - 0.28} y={baseY} cz={cz} w={0.1} h={0.58} d={0.16} top={P.boothWallFront} left={P.boothWallLeft} right={P.boothWallRight} />
          <IsoBlock cx={cx + 0.28} y={baseY} cz={cz} w={0.1} h={0.58} d={0.16} top={P.boothWallFront} left={P.boothWallLeft} right={P.boothWallRight} />
          <IsoBlock cx={cx} y={baseY + 0.22} cz={cz} w={0.82} h={0.08} d={0.24} top={P.orangeTop} left={P.orangeMain} right={P.orangeDark} />
          <IsoBlock cx={cx} y={baseY + 0.56} cz={cz} w={0.62} h={0.05} d={0.08} top={P.darkTop} left={P.darkLeft} right={P.darkRight} />
        </g>
      );

    case 'computing':
      return (
        <g>
          <IsoBlock cx={cx - 0.16} y={baseY} cz={cz} w={0.22} h={0.62} d={0.34} top={P.darkTop} left={P.darkLeft} right={P.darkRight} />
          <IsoBlock cx={cx + 0.18} y={baseY} cz={cz} w={0.22} h={0.48} d={0.34} top={P.darkTop} left={P.darkLeft} right={P.darkRight} />
          <IsoBlock cx={cx - 0.16} y={baseY + 0.48} cz={cz + 0.17} w={0.14} h={0.05} d={0.02} top={P.orangeMain} left={P.orangeMain} right={P.orangeMain} />
          <IsoBlock cx={cx + 0.18} y={baseY + 0.34} cz={cz + 0.17} w={0.14} h={0.05} d={0.02} top={P.deckTop} left={P.deckTop} right={P.deckTop} />
        </g>
      );
  }
}

/**
 * Depth-ordered SVG Exhibition Assembly layers (zero Three.js, zero blur filters).
 * Drawn strictly in painter's order matching [+X, +Y, +Z] isometric depth.
 */
export function SVGExhibitionLayers() {
  // Architectural grid lines
  const gridPaths: string[] = [];
  for (let gx = -8; gx <= 8; gx += 2) {
    gridPaths.push(isoPath([[gx, 0, -6], [gx, 0, 6]]));
  }
  for (let gz = -6; gz <= 6; gz += 2) {
    gridPaths.push(isoPath([[-8, 0, gz], [8, 0, gz]]));
  }

  // Primary blueprint draw paths (animated via strokeDashoffset)
  const perimeterPath = isoPath(
    [
      [-HALF_W, 0.01, -HALF_D],
      [HALF_W, 0.01, -HALF_D],
      [HALF_W, 0.01, HALF_D],
      [-HALF_W, 0.01, HALF_D],
    ],
    true,
  );
  const walkwayLineA = isoPath([[-1.4, 0.01, -HALF_D + 0.2], [-1.4, 0.01, HALF_D - 0.2]]);
  const walkwayLineB = isoPath([[1.4, 0.01, -HALF_D + 0.2], [1.4, 0.01, HALF_D - 0.2]]);
  const boothFootprintA = isoPath([[-4.8, 0.01, -3.2], [-2.4, 0.01, -3.2], [-2.4, 0.01, -1.6], [-4.8, 0.01, -1.6]], true);
  const boothFootprintB = isoPath([[-1.2, 0.01, -3.2], [1.2, 0.01, -3.2], [1.2, 0.01, -1.6], [-1.2, 0.01, -1.6]], true);
  const boothFootprintC = isoPath([[2.4, 0.01, -3.2], [4.8, 0.01, -3.2], [4.8, 0.01, -1.6], [2.4, 0.01, -1.6]], true);
  const blueprintDrawPaths = [
    perimeterPath,
    walkwayLineA,
    walkwayLineB,
    boothFootprintA,
    boothFootprintB,
    boothFootprintC,
  ];
  const drawHeadOrigin = projectIso(-HALF_W, 0.01, -HALF_D);

  // Robotic arm pivot screen coords (beside Booth D in open aisle)
  const armBase = projectIso(-2.15, FLOOR_Y, 1.05);
  const pickupPt = projectIso(-1.45, FLOOR_Y + 0.34, 0.85);
  const cpuTarget = projectIso(-3.6, FLOOR_Y + 0.67, 2.52);

  // Platform polygon helpers
  const walkwayPoly = isoPolygon([
    [-1.4, FLOOR_Y + 0.01, -HALF_D + 0.35],
    [1.4, FLOOR_Y + 0.01, -HALF_D + 0.35],
    [1.4, FLOOR_Y + 0.01, HALF_D],
    [-1.4, FLOOR_Y + 0.01, HALF_D],
  ]);

  return (
    <g data-svg-camera-root>
      {/* 1. Drafting Grid & Blueprint */}
      <g data-svg-blueprint>
        {gridPaths.map((d, i) => (
          <path key={i} d={d} stroke={P.blueprintGrid} strokeWidth={0.8} fill="none" />
        ))}
        {blueprintDrawPaths.map((d, i) => (
          <path
            key={i}
            data-svg-bp-path
            d={d}
            stroke={i === 0 ? P.blueprintAccent : P.blueprintLine}
            strokeWidth={i === 0 ? 1.8 : 1.1}
            fill="none"
          />
        ))}
        <circle
          data-svg-draw-dot
          cx={drawHeadOrigin.x}
          cy={drawHeadOrigin.y}
          r={4}
          fill={P.blueprintAccent}
          opacity={0}
        />
      </g>

      {/* 2. Architectural Platform (Plinth -> Ivory Deck -> Central Walkway) */}
      <g data-svg-platform>
        <g data-svg-plinth>
          <IsoBlock
            cx={0}
            y={0}
            cz={0}
            w={SCENE_DIMENSIONS.platformWidth}
            h={0.34}
            d={SCENE_DIMENSIONS.platformDepth}
            top={P.plinthTop}
            left={P.plinthLeft}
            right={P.plinthRight}
          />
        </g>
        <g data-svg-deck>
          <IsoBlock
            cx={0}
            y={0.34}
            cz={0}
            w={SCENE_DIMENSIONS.platformWidth - 0.16}
            h={0.24}
            d={SCENE_DIMENSIONS.platformDepth - 0.16}
            top={P.deckTop}
            left={P.deckLeft}
            right={P.deckRight}
          />
        </g>
        <g data-svg-walkway>
          <polygon points={walkwayPoly} fill={P.walkwayTop} />
          {/* Restrained front threshold orange accent */}
          <IsoBlock
            cx={0}
            y={FLOOR_Y}
            cz={HALF_D - 0.14}
            w={2.8}
            h={0.04}
            d={0.14}
            top={P.orangeTop}
            left={P.orangeMain}
            right={P.orangeDark}
          />
        </g>
      </g>

      {/* 3. Rear Row Booths (A, B, C) & Exhibits */}
      <g data-svg-booth="0">
        <SVGBooth cx={-3.6} cz={-2.4} height={1.82} pedestalH={0.56} accentColor={P.orangeMain} />
      </g>
      <g data-svg-exhibit="0">
        <ExhibitSilhouette kind="robotics" cx={-3.6} cz={-2.28} baseY={FLOOR_Y + 0.56} />
      </g>

      <g data-svg-booth="1">
        <SVGBooth cx={0} cz={-2.4} height={1.96} pedestalH={0.62} accentColor={P.orangeMain} />
      </g>
      <g data-svg-exhibit="1">
        <ExhibitSilhouette kind="energy" cx={0} cz={-2.28} baseY={FLOOR_Y + 0.62} />
      </g>

      <g data-svg-booth="2">
        <SVGBooth cx={3.6} cz={-2.4} height={1.82} pedestalH={0.56} accentColor={P.orangeMain} />
      </g>
      <g data-svg-exhibit="2">
        <ExhibitSilhouette kind="space" cx={3.6} cz={-2.28} baseY={FLOOR_Y + 0.56} />
      </g>

      {/* 4. Pickup Station for Robotic Arm */}
      <g data-svg-pickup-station>
        <IsoBlock
          cx={-1.45}
          y={FLOOR_Y}
          cz={0.85}
          w={0.52}
          h={0.32}
          d={0.44}
          top={P.darkTop}
          left={P.darkLeft}
          right={P.darkRight}
        />
      </g>

      {/* 5. Front Row Booths (D, E, F) — lower height for clear rear readability */}
      <g data-svg-booth="3">
        <SVGBooth cx={-3.6} cz={2.4} height={1.2} pedestalH={0.52} accentColor={P.redAccent} />
      </g>
      <g data-svg-exhibit="3">
        <ExhibitSilhouette kind="electronics" cx={-3.6} cz={2.52} baseY={FLOOR_Y + 0.52} />
      </g>

      <g data-svg-booth="4">
        <SVGBooth cx={0} cz={2.4} height={1.24} pedestalH={0.54} accentColor={P.orangeMain} />
      </g>
      <g data-svg-exhibit="4">
        <ExhibitSilhouette kind="infra" cx={0} cz={2.52} baseY={FLOOR_Y + 0.54} />
      </g>

      <g data-svg-booth="5">
        <SVGBooth cx={3.6} cz={2.4} height={1.2} pedestalH={0.52} accentColor={P.orangeMain} />
      </g>
      <g data-svg-exhibit="5">
        <ExhibitSilhouette kind="computing" cx={3.6} cz={2.52} baseY={FLOOR_Y + 0.52} />
      </g>

      {/* 6. Entrance Gateway framing front central walkway */}
      <g data-svg-gateway>
        <IsoBlock cx={-1.58} y={FLOOR_Y} cz={HALF_D + 0.14} w={0.18} h={2.05} d={0.2} top={P.darkTop} left={P.darkLeft} right={P.darkRight} />
        <IsoBlock cx={1.58} y={FLOOR_Y} cz={HALF_D + 0.14} w={0.18} h={2.05} d={0.2} top={P.darkTop} left={P.darkLeft} right={P.darkRight} />
        <IsoBlock cx={0} y={FLOOR_Y + 2.05} cz={HALF_D + 0.14} w={3.34} h={0.18} d={0.24} top={P.boothBeamTop} left={P.boothBeam} right={P.darkRight} />
        <IsoBlock cx={0} y={FLOOR_Y + 2.23} cz={HALF_D + 0.14} w={2.6} h={0.05} d={0.08} top={P.orangeTop} left={P.orangeMain} right={P.orangeDark} />
      </g>

      {/* 7. Signature Orange Articulated Robotic Arm */}
      <g data-svg-layer="robotics">
        <circle cx={armBase.x} cy={armBase.y} r={11} fill={P.darkLeft} stroke={P.metalTop} strokeWidth={1.5} />
        <g data-svg-robot-arm transform={`translate(${armBase.x}, ${armBase.y})`}>
          {/* Upper arm segment */}
          <rect x={-5} y={-44} width={10} height={44} rx={2} fill={P.orangeMain} />
          <circle cx={0} cy={0} r={5} fill={P.darkTop} />
          {/* Nested forearm pivot at top of upper arm */}
          <g data-svg-robot-forearm transform="translate(0, -44)">
            <rect x={-4} y={-38} width={8} height={38} rx={2} fill={P.deckTop} />
            <circle cx={0} cy={0} r={4.5} fill={P.darkTop} />
            {/* Wrist + compact gripper */}
            <rect x={-7} y={-43} width={14} height={6} rx={1} fill={P.darkLeft} />
            <rect x={-8} y={-50} width={3} height={8} fill={P.orangeMain} />
            <rect x={5} y={-50} width={3} height={8} fill={P.orangeMain} />
          </g>
        </g>

        {/* Single carried processor chip (deterministic pickup -> target path) */}
        <g
          data-svg-carried-cpu
          data-pickup-x={pickupPt.x}
          data-pickup-y={pickupPt.y}
          data-target-x={cpuTarget.x}
          data-target-y={cpuTarget.y}
          transform={`translate(${pickupPt.x}, ${pickupPt.y})`}
        >
          <rect x={-8} y={-4} width={16} height={8} fill={P.orangeMain} stroke={P.darkRight} strokeWidth={0.8} />
          <rect x={-4} y={-2} width={8} height={4} fill={P.deckTop} />
        </g>
      </g>

      {/* 8. Lightweight Lighting Activation Accents (no blur filters!) */}
      <g data-svg-lighting opacity={0}>
        <polygon points={walkwayPoly} fill={P.ivoryGlow} />
        <IsoBlock cx={0} y={FLOOR_Y + 2.02} cz={HALF_D + 0.16} w={2.4} h={0.04} d={0.04} top={P.orangeGlow} left={P.orangeMain} right={P.orangeDark} />
        {[-3.6, 0, 3.6].map((bx, i) => {
          const glowPt = projectIso(bx, FLOOR_Y + 1.55, -2.0);
          return <circle key={i} cx={glowPt.x} cy={glowPt.y} r={5} fill={P.orangeMain} opacity={0.85} />;
        })}
      </g>
    </g>
  );
}
