import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { COMPUTING_LAYOUT } from './computingConfig';
import type { ComputingFrameState } from './computingTimeline';

interface NodeMeta {
  layer: number;
  index: number;
  position: THREE.Vector3;
}

interface EdgeMeta {
  fromLayer: number;
  toLayer: number;
  from: THREE.Vector3;
  to: THREE.Vector3;
  weight: number;
}

const EDGE_VERT = /* glsl */ `
  attribute float aEdgeT;
  attribute float aLayerIdx;
  varying float vEdgeT;
  varying float vLayerIdx;
  void main() {
    vEdgeT = aEdgeT;
    vLayerIdx = aLayerIdx;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const EDGE_FRAG = /* glsl */ `
  varying float vEdgeT;
  varying float vLayerIdx;
  uniform float uOpacity;
  uniform float uPulse;
  uniform vec3 uBaseColor;
  uniform vec3 uActiveColor;
  uniform vec3 uTipColor;

  void main() {
    // Global normalized progression from Input (0.0) to Output (1.0)
    float globalPos = (vLayerIdx + vEdgeT) / 3.0;
    float d = abs(globalPos - uPulse);
    float pulse = exp(-pow(d / 0.11, 2.0));
    vec3 col = mix(uBaseColor, uActiveColor, pulse * 0.85);
    col = mix(col, uTipColor, pow(pulse, 2.5) * 0.55);
    float alpha = (0.34 + pulse * 0.62) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

export interface NeuralNetworkProps {
  frameRef: { current: ComputingFrameState };
}

/**
 * Structured, architectural conceptual neural network (4 layers: 4 -> 6 -> 5 -> 3)
 * emerging directly above the computing hardware foundation.
 * Zero random floating spheres, zero neon purple, zero glowing brain clichés.
 */
export function NeuralNetwork({ frameRef }: NeuralNetworkProps) {
  const { neuralNetwork: nn, socket } = COMPUTING_LAYOUT;

  const groupRef = useRef<THREE.Group>(null);
  const riserGroupRef = useRef<THREE.Group>(null);
  const nodeMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([null, null, null, null]);
  const ringMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([null, null, null, null]);
  const planeMatRefs = useRef<Array<THREE.LineBasicMaterial | null>>([null, null, null, null]);
  const layerGroupRefs = useRef<Array<THREE.Group | null>>([null, null, null, null]);
  const riserMatRef = useRef<THREE.LineBasicMaterial | null>(null);
  const edgeMatRef = useRef<THREE.ShaderMaterial | null>(null);

  // Build deterministic node coordinates across 4 structured layers
  const { layers, edges, planeFrames, riserLines } = useMemo(() => {
    const builtLayers: NodeMeta[][] = [];
    nn.layerCounts.forEach((count, lIdx) => {
      const lx = nn.layerXs[lIdx];
      const nodes: NodeMeta[] = [];
      for (let i = 0; i < count; i++) {
        const row = i % 2 === 0 ? -0.14 : 0.14;
        const spread = count > 1 ? ((i / (count - 1)) - 0.5) * 0.72 : 0;
        const yOff = count <= 3 ? (i - (count - 1) / 2) * 0.24 : spread;
        nodes.push({
          layer: lIdx,
          index: i,
          position: new THREE.Vector3(lx, nn.centerY + yOff, nn.centerZ + row),
        });
      }
      builtLayers.push(nodes);
    });

    // Deterministic clean structural edges connecting adjacent layers (no cluttered hairball)
    const builtEdges: EdgeMeta[] = [];
    for (let l = 0; l < builtLayers.length - 1; l++) {
      const a = builtLayers[l];
      const b = builtLayers[l + 1];
      for (let i = 0; i < a.length; i++) {
        for (let j = 0; j < b.length; j++) {
          // Connect every node to nearest neighbors plus one skip for balanced architectural rhythm
          if ((i + j) % 2 === 0 || Math.abs(i / a.length - j / b.length) < 0.28) {
            builtEdges.push({
              fromLayer: l,
              toLayer: l + 1,
              from: a[i].position,
              to: b[j].position,
              weight: 0.7 + ((i * 7 + j * 13) % 5) * 0.08,
            });
          }
        }
      }
    }

    // Fine vertical guide plane outlines framing each conceptual layer
    const frames = nn.layerXs.map((lx) => {
      const hy = nn.planeHalfHeight;
      const hz = nn.planeHalfDepth * 0.56;
      const z0 = nn.centerZ - hz;
      const z1 = nn.centerZ + hz;
      const y0 = nn.centerY - hy;
      const y1 = nn.centerY + hy;
      const geom = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(lx, y0, z0),
        new THREE.Vector3(lx, y1, z0),
        new THREE.Vector3(lx, y1, z1),
        new THREE.Vector3(lx, y0, z1),
        new THREE.Vector3(lx, y0, z0),
      ]);
      return geom;
    });

    // Continuous 3-segment vertical technical filament risers (paired for lineSegments)
    const cpuTopY = 0.145;
    const risers = builtLayers[0].map((node, i) => {
      const sx = socket.center[0] + (i < 2 ? -0.22 : 0.22);
      const sz = socket.center[2] + (i % 2 === 0 ? -0.18 : 0.18);
      const p0 = new THREE.Vector3(sx, cpuTopY, sz);
      const p1 = new THREE.Vector3(sx, cpuTopY + 0.28, sz);
      const p2 = new THREE.Vector3(node.position.x, node.position.y - 0.18, node.position.z);
      const p3 = new THREE.Vector3(node.position.x, node.position.y, node.position.z);
      return new THREE.BufferGeometry().setFromPoints([p0, p1, p1, p2, p2, p3]);
    });

    return { layers: builtLayers, edges: builtEdges, planeFrames: frames, riserLines: risers };
  }, [nn, socket.center]);

  // Combined edge LineSegments geometry with normalized per-vertex pulse coordinates
  const edgeGeom = useMemo(() => {
    const positions = new Float32Array(edges.length * 2 * 3);
    const edgeT = new Float32Array(edges.length * 2);
    const layerIdx = new Float32Array(edges.length * 2);

    edges.forEach((e, i) => {
      const o = i * 6;
      positions[o] = e.from.x;
      positions[o + 1] = e.from.y;
      positions[o + 2] = e.from.z;
      positions[o + 3] = e.to.x;
      positions[o + 4] = e.to.y;
      positions[o + 5] = e.to.z;

      edgeT[i * 2] = 0;
      edgeT[i * 2 + 1] = 1;
      layerIdx[i * 2] = e.fromLayer;
      layerIdx[i * 2 + 1] = e.fromLayer;
    });

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('aEdgeT', new THREE.BufferAttribute(edgeT, 1));
    g.setAttribute('aLayerIdx', new THREE.BufferAttribute(layerIdx, 1));
    return g;
  }, [edges]);

  const edgeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: EDGE_VERT,
        fragmentShader: EDGE_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uOpacity: { value: 0 },
          uPulse: { value: -0.2 },
          uBaseColor: { value: new THREE.Color(ILLUSTRATION_PALETTE.technicalBlue) },
          uActiveColor: { value: new THREE.Color(ILLUSTRATION_PALETTE.orange) },
          uTipColor: { value: new THREE.Color(ILLUSTRATION_PALETTE.ivory) },
        },
      }),
    [],
  );

  // Per-layer materials so Input -> Hidden 1 -> Hidden 2 -> Output animate cleanly
  const layerMaterials = useMemo(
    () =>
      [0, 1, 2, 3].map(() => ({
        node: new THREE.MeshStandardMaterial({
          color: '#2A3A54',
          emissive: new THREE.Color(ILLUSTRATION_PALETTE.orange),
          emissiveIntensity: 0,
          metalness: 0.7,
          roughness: 0.28,
          transparent: true,
          opacity: 0,
        }),
        ring: new THREE.MeshStandardMaterial({
          color: ILLUSTRATION_PALETTE.aluminumLight,
          metalness: 0.9,
          roughness: 0.24,
          transparent: true,
          opacity: 0,
        }),
        frame: new THREE.LineBasicMaterial({
          color: ILLUSTRATION_PALETTE.technicalBlue,
          transparent: true,
          opacity: 0,
        }),
      })),
    [],
  );

  const riserMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: ILLUSTRATION_PALETTE.orangeSoft,
        transparent: true,
        opacity: 0,
      }),
    [],
  );

  const nodeGeom = useMemo(() => new THREE.OctahedronGeometry(0.056, 0), []);
  const ringGeom = useMemo(() => new THREE.TorusGeometry(0.078, 0.009, 8, 24), []);

  useEffect(() => {
    layerMaterials.forEach((m, i) => {
      nodeMatRefs.current[i] = m.node;
      ringMatRefs.current[i] = m.ring;
      planeMatRefs.current[i] = m.frame;
    });
    riserMatRef.current = riserMat;
    edgeMatRef.current = edgeMat;

    return () => {
      edgeMatRef.current = null;
      riserMatRef.current = null;
      edgeGeom.dispose();
      edgeMat.dispose();
      nodeGeom.dispose();
      ringGeom.dispose();
      planeFrames.forEach((g) => g.dispose());
      riserLines.forEach((g) => g.dispose());
      layerMaterials.forEach((m) => {
        m.node.dispose();
        m.ring.dispose();
        m.frame.dispose();
      });
      riserMat.dispose();
    };
  }, [edgeGeom, edgeMat, nodeGeom, ringGeom, planeFrames, riserLines, layerMaterials, riserMat]);

  useFrame(() => {
    const f = frameRef.current;
    const anyVisible =
      f.connectionOpacity > 0.002 ||
      f.riserProgress > 0.002 ||
      f.layerOpacity.some((v) => v > 0.002);

    if (groupRef.current) groupRef.current.visible = anyVisible;
    if (riserGroupRef.current) riserGroupRef.current.visible = f.riserProgress > 0.002;

    if (!anyVisible) return;

    if (edgeMatRef.current) {
      edgeMatRef.current.uniforms.uOpacity.value = f.connectionOpacity;
      edgeMatRef.current.uniforms.uPulse.value = f.connectionPulse;
    }

    if (riserMatRef.current) {
      riserMatRef.current.opacity = f.riserProgress * 0.56;
    }

    for (let i = 0; i < 4; i++) {
      const op = f.layerOpacity[i];
      const act = f.layerActivation[i];
      const nm = nodeMatRefs.current[i];
      const rm = ringMatRefs.current[i];
      const pm = planeMatRefs.current[i];
      const lg = layerGroupRefs.current[i];

      if (lg) {
        lg.position.y = (1 - op) * -0.09;
      }
      if (nm) {
        nm.opacity = op;
        // Subtle wave pulse emphasis peaking when travelling signal crosses layer i
        const layerNorm = i / 3;
        const pulseProx = Math.exp(-Math.pow((f.connectionPulse - layerNorm) / 0.16, 2));
        nm.emissiveIntensity = act * (0.28 + pulseProx * 0.72);
      }
      if (rm) {
        rm.opacity = op * 0.92;
      }
      if (pm) {
        pm.opacity = op * 0.34;
      }
    }
  });

  return (
    <group ref={groupRef} name="ConceptualNeuralNetwork" visible={false}>
      {/* Silicon-to-AI vertical filament risers */}
      <group ref={riserGroupRef} visible={false}>
        {riserLines.map((geom, i) => (
          <lineSegments key={`riser-${i}`} geometry={geom} material={riserMat} />
        ))}
      </group>

      {/* Weighted directed technical connection lines */}
      <lineSegments geometry={edgeGeom} material={edgeMat} renderOrder={3} />

      {/* Four structured architectural layer planes + machined nodes */}
      {layers.map((nodes, lIdx) => (
        <group
          key={`layer-${lIdx}`}
          ref={(el) => {
            layerGroupRefs.current[lIdx] = el;
          }}
        >
          <lineLoop
            geometry={planeFrames[lIdx]}
            material={layerMaterials[lIdx].frame}
          />
          {nodes.map((node) => (
            <group key={`n-${lIdx}-${node.index}`} position={node.position}>
              <mesh
                geometry={nodeGeom}
                material={layerMaterials[lIdx].node}
              />
              <mesh
                geometry={ringGeom}
                material={layerMaterials[lIdx].ring}
                rotation={[0, Math.PI / 2, 0]}
              />
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}
