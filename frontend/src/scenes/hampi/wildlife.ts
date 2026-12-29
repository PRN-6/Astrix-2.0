import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  type Scene,
} from 'three';

// Keep the flock in a single dynamic buffer. Each wing folds at two joints.
export function swifts(scene: Scene) {
  const count = 14;
  const geometry = new BufferGeometry();
  const points = new Float32BufferAttribute(new Float32Array(count * 18 * 3), 3);
  geometry.setAttribute('position', points);
  const flock = new Mesh(geometry, new MeshBasicMaterial({ color: 0x332824, side: DoubleSide }));
  flock.frustumCulled = false;
  scene.add(flock);
  return (t: number) => {
    for (let i = 0; i < count; i++) {
      const phase = t * 0.081 + i * 0.059;
      const x = -30 + Math.sin(phase) * 18 + Math.sin(i * 57) * 8;
      const y = 28 + Math.cos(i * 47) * 3 + Math.sin(t * 0.43 + i) * 1.23;
      const z = 5 + Math.cos(phase) * 14 + Math.sin(i * 3) * 8;
      const span = 0.39 + 0.13 * Math.cos(23 * i);
      const lift = 0.15 * Math.sin(6.25 * t + i * 3.4) + 0.11;
      let k = i * 18;
      for (const s of [-1, 1]) {
        const a = span * s;
        points.setXYZ(k++, x, y, z - 0.23);
        points.setXYZ(k++, x + a, y + lift, z);
        points.setXYZ(k++, x, y, z + 0.19);
        points.setXYZ(k++, x, y, z + 0.19);
        points.setXYZ(k++, x + a, y + lift, z);
        points.setXYZ(k++, x + a, y + lift - 0.03, z + 0.17);
        points.setXYZ(k++, x + a, y + lift, z);
        points.setXYZ(k++, x + a * 1.82, y + lift * 1.64 - 0.15, z + 0.19);
        points.setXYZ(k++, x + a, y + lift - 0.03, z + 0.17);
      }
    }
    points.needsUpdate = true;
  };
}
