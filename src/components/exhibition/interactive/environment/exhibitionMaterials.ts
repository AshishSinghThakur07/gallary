import * as THREE from 'three';
import { EXHIBITION_PALETTE } from '../config/exhibitionSceneConfig';

export interface ExhibitionMaterialLibrary {
  readonly ivoryPanel: THREE.MeshStandardMaterial;
  readonly ivoryWall: THREE.MeshStandardMaterial;
  readonly counterLaminate: THREE.MeshStandardMaterial;
  readonly navyFrame: THREE.MeshStandardMaterial;
  readonly industrialNavy: THREE.MeshStandardMaterial;
  readonly charcoal: THREE.MeshStandardMaterial;
  readonly signatureOrange: THREE.MeshStandardMaterial;
  readonly brushedAluminium: THREE.MeshStandardMaterial;
  readonly stainlessSteel: THREE.MeshStandardMaterial;
  readonly walkwayFloor: THREE.MeshStandardMaterial;
  readonly concrete: THREE.MeshStandardMaterial;
  readonly labWhite: THREE.MeshStandardMaterial;
  readonly pcbEmerald: THREE.MeshStandardMaterial;
  readonly timber: THREE.MeshStandardMaterial;
  readonly darkGlass: THREE.MeshPhysicalMaterial;
  readonly dispose: () => void;
}

/**
 * Shared calibrated PBR material library owned by a single `<ExhibitionScene />`
 * mount (completely decoupled from preloader materials and disposed cleanly on unmount).
 *
 * All white/ivory surfaces are deliberately pulled below pure #FFFFFF with
 * matte roughness (0.78–0.86) so key lighting retains crisp edge detail.
 */
export function createExhibitionMaterialLibrary(): ExhibitionMaterialLibrary {
  const ivoryPanel = new THREE.MeshStandardMaterial({
    color: EXHIBITION_PALETTE.warmIvory,
    roughness: 0.82,
    metalness: 0.03,
  });

  const ivoryWall = new THREE.MeshStandardMaterial({
    color: '#EAE5D9',
    roughness: 0.88,
    metalness: 0.02,
  });

  const counterLaminate = new THREE.MeshStandardMaterial({
    color: EXHIBITION_PALETTE.ivorySubtle,
    roughness: 0.78,
    metalness: 0.03,
  });

  const navyFrame = new THREE.MeshStandardMaterial({
    color: EXHIBITION_PALETTE.navyPlate,
    roughness: 0.52,
    metalness: 0.36,
  });

  const industrialNavy = new THREE.MeshStandardMaterial({
    color: EXHIBITION_PALETTE.industrialNavy,
    roughness: 0.48,
    metalness: 0.44,
  });

  const charcoal = new THREE.MeshStandardMaterial({
    color: EXHIBITION_PALETTE.charcoal,
    roughness: 0.42,
    metalness: 0.58,
  });

  const signatureOrange = new THREE.MeshStandardMaterial({
    color: EXHIBITION_PALETTE.signatureOrange,
    roughness: 0.38,
    metalness: 0.14,
  });

  const brushedAluminium = new THREE.MeshStandardMaterial({
    color: EXHIBITION_PALETTE.brushedAluminium,
    roughness: 0.28,
    metalness: 0.86,
  });

  const stainlessSteel = new THREE.MeshStandardMaterial({
    color: EXHIBITION_PALETTE.stainlessSteel,
    roughness: 0.2,
    metalness: 0.94,
  });
