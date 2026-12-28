import { CinematicCamera } from '../CinematicCamera';
import { ExhibitionStall } from '../ExhibitionStall';
import { INTERNAL_SCENE_TOKENS } from '../exhibitionVisualTokens';
import { ScrollSceneController } from '../ScrollSceneController';
import { StudioRig } from '../StudioRig';

const STALL_SPACING = 3.6;

export interface CategoryStallsStageProps {
  activeIndex: number;
}

function SixStallsWorld({ activeIndex }: CategoryStallsStageProps) {
  const { materials, palette } = INTERNAL_SCENE_TOKENS;
  const centerX = (activeIndex - 2.5) * STALL_SPACING;

  return (
    <group name="CategoryStallsWorld">
      <StudioRig background={palette.deepNavy} contactShadowScale={28} />
      <CinematicCamera
        targetPosition={[centerX + 1.35, 2.35, 4.4]}
        targetLookAt={[centerX, 1.15, -0.1]}
        targetFov={39}
        damp={3.6}
      />

      {/* Shared exhibition hall floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[58, 28]} />
        <meshStandardMaterial color={palette.deepNavy} roughness={0.95} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0.01, 2.05]} receiveShadow>
        <boxGeometry args={[24, 0.02, 1.8]} />
        <meshStandardMaterial {...materials.navyFrame} />
      </mesh>

      {/* 01 Science — Optics & Solar Bench */}
      <ExhibitionStall kind="SUBJECT" id="cat-sci" code="01" title="SCIENCE" position={[-2.5 * STALL_SPACING, 0, 0]}>
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[1.35, 0.68, 0.72]} />
          <meshStandardMaterial {...materials.ivory} />
        </mesh>
        <mesh position={[-0.25, 0.85, 0]} rotation={[0.42, 0.2, 0]} castShadow>
          <boxGeometry args={[0.7, 0.04, 0.48]} />
          <meshStandardMaterial {...materials.navyFrame} />
        </mesh>
        <mesh position={[0.38, 0.86, 0.05]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.34, 18]} />
          <meshStandardMaterial {...materials.brushedMetal} />
        </mesh>
      </ExhibitionStall>

      {/* 02 Technology — Autonomous Rover Bay */}
      <ExhibitionStall kind="SUBJECT" id="cat-tech" code="02" title="TECHNOLOGY" position={[-1.5 * STALL_SPACING, 0, 0]}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[1.55, 0.48, 0.86]} />
          <meshStandardMaterial {...materials.navyFrame} />
        </mesh>
        {/* Rover body */}
        <mesh position={[0, 0.62, 0]} castShadow>
          <boxGeometry args={[0.78, 0.18, 0.56]} />
          <meshStandardMaterial {...materials.orange} />
        </mesh>
        {[-0.26, 0.26].map((wx) =>
          [-0.31, 0.31].map((wz) => (
            <mesh key={`${wx}-${wz}`} position={[wx, 0.56, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.11, 0.08, 16]} />
              <meshStandardMaterial {...materials.charcoal} />
            </mesh>
          )),
        )}
      </ExhibitionStall>

      {/* 03 Mathematics — Timber Pavilion Massing Model */}
      <ExhibitionStall kind="SUBJECT" id="cat-math" code="03" title="MATHEMATICS" position={[-0.5 * STALL_SPACING, 0, 0]}>
        <mesh position={[0, 0.32, 0]} castShadow>
          <boxGeometry args={[1.38, 0.64, 0.88]} />
          <meshStandardMaterial {...materials.ivory} />
        </mesh>
        <mesh position={[0, 0.66, 0]} receiveShadow>
          <boxGeometry args={[1.1, 0.05, 0.72]} />
          <meshStandardMaterial {...materials.timber} />
        </mesh>
        {[-0.36, 0, 0.36].map((tx) => (
          <mesh key={tx} position={[tx, 0.96, 0]} castShadow>
            <boxGeometry args={[0.18, 0.54, 0.52]} />
            <meshStandardMaterial {...materials.timber} />
          </mesh>
        ))}
        <mesh position={[0, 1.24, 0]} castShadow>
          <boxGeometry args={[1.05, 0.06, 0.56]} />
          <meshStandardMaterial {...materials.ivoryWall} />
        </mesh>
      </ExhibitionStall>

      {/* 04 Creative Arts — Gallery Monolith & Frame */}
      <ExhibitionStall
        kind="SUBJECT"
        id="cat-arts"
        code="04"
        title="CREATIVE ARTS"
        position={[0.5 * STALL_SPACING, 0, 0]}
        accentColor={palette.editorialRed}
      >
        <mesh position={[-0.38, 0.48, 0]} castShadow>
          <boxGeometry args={[0.58, 0.96, 0.58]} />
          <meshStandardMaterial {...materials.ivory} />
        </mesh>
        <mesh position={[-0.38, 1.18, 0]} rotation={[0.1, 0.5, 0.12]} castShadow>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color={palette.editorialRed} roughness={0.44} metalness={0.08} />
        </mesh>
        <mesh position={[0.42, 0.72, -0.35]} castShadow>
          <boxGeometry args={[0.76, 1.05, 0.08]} />
          <meshStandardMaterial {...materials.charcoal} />
        </mesh>
        <mesh position={[0.42, 0.72, -0.3]}>
          <boxGeometry args={[0.64, 0.92, 0.02]} />
          <meshStandardMaterial {...materials.ivoryWall} />
        </mesh>
      </ExhibitionStall>

      {/* 05 Environment — Closed-Loop Hydroponic Table */}
      <ExhibitionStall kind="SUBJECT" id="cat-env" code="05" title="ENVIRONMENT" position={[1.5 * STALL_SPACING, 0, 0]}>
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[1.45, 0.68, 0.78]} />
          <meshStandardMaterial {...materials.timber} />
        </mesh>
        {[-0.36, 0, 0.36].map((vx) => (
          <group key={vx} position={[vx, 0.88, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.14, 0.14, 0.42, 16]} />
              <meshPhysicalMaterial
                color="#E8F0ED"
                roughness={0.14}
                metalness={0.02}
                transparent
                opacity={0.72}
              />
            </mesh>
            <mesh position={[0, -0.06, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 0.14, 14]} />
              <meshStandardMaterial {...materials.emerald} />
            </mesh>
          </group>
        ))}
      </ExhibitionStall>

      {/* 06 Culture & Heritage — Courtyard & Ceramic Plinths */}
      <ExhibitionStall kind="SUBJECT" id="cat-her" code="06" title="CULTURE & HERITAGE" position={[2.5 * STALL_SPACING, 0, 0]}>
        <mesh position={[-0.34, 0.34, 0]} castShadow>
          <boxGeometry args={[0.76, 0.68, 0.72]} />
          <meshStandardMaterial {...materials.ivory} />
        </mesh>
        <mesh position={[-0.34, 0.82, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.18, 0.3, 18]} />
          <meshStandardMaterial color="#B55B3D" roughness={0.68} metalness={0.04} />
        </mesh>
        <mesh position={[0.42, 0.28, 0.05]} castShadow>
          <boxGeometry args={[0.66, 0.56, 0.66]} />
          <meshStandardMaterial {...materials.timber} />
        </mesh>
        <mesh position={[0.42, 0.68, 0.05]} castShadow>
          <boxGeometry args={[0.52, 0.24, 0.52]} />
          <meshStandardMaterial {...materials.ivoryWall} />
        </mesh>
      </ExhibitionStall>
    </group>
  );
}

export function CategoryStallsStage({ activeIndex }: CategoryStallsStageProps) {
  return (
    <ScrollSceneController
      cameraPosition={[(activeIndex - 2.5) * STALL_SPACING + 1.35, 2.35, 4.4]}
      cameraFov={39}
      fallbackTitle="Project subjects"
      fallbackVariant="stall"
      ariaLabel="Interactive display of the six online project subjects"
    >
      <SixStallsWorld activeIndex={activeIndex} />
    </ScrollSceneController>
  );
}

export default CategoryStallsStage;
