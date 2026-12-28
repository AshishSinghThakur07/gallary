import * as THREE from 'three';

/**
 * Generates an extruded precision industrial spur gear lying in the YZ plane
 * (rotation axis strictly along local X axis) so Gear A & Gear B mesh cleanly
 * directly onto the crankshaft snout.
 */
export function buildSpurGearGeometry(
  teeth: number,
  moduleVal: number,
  thickness: number,
  hubHoleRadius = 0.052,
): THREE.ExtrudeGeometry {
  const pitchR = (teeth * moduleVal) / 2;
  const addendum = moduleVal * 0.88;
  const dedendum = moduleVal * 1.12;
  const outerR = pitchR + addendum;
  const rootR = Math.max(hubHoleRadius + 0.04, pitchR - dedendum);

  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const baseAngle = i * step;
    const a0 = baseAngle - step * 0.36;
    const a1 = baseAngle - step * 0.21;
    const a2 = baseAngle + step * 0.21;
    const a3 = baseAngle + step * 0.36;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * rootR, Math.sin(a3) * rootR);
  }
  shape.closePath();

  // Center shaft bore hole
  const bore = new THREE.Path();
  bore.absarc(0, 0, hubHoleRadius, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 1,
  });

  // Center extrusion along local Z, then rotate +PI/2 around Y so gear face lies in YZ plane (axle = +X)!
  // After rotateY(-PI/2): local shape +X (angle 0) maps to +Z? Better: rotateY(+PI/2) maps +X -> -Z, +Y -> +Y!
  // Let's map shape +X -> +Y (so tooth 0 points straight UP at +Y!) by rotateZ(PI/2) then rotateY(PI/2)!
  geom.translate(0, 0, -thickness * 0.5);
  geom.rotateZ(Math.PI / 2);
  geom.rotateY(Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}
