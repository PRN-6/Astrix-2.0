import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  CatmullRomCurve3,
  Vector3,
  type ShaderMaterial,
} from 'three';
type Band = [number, number, number, number];
// Build elliptical sections around photo landmarks. Each joint keeps its
// own local frame so parent rotations carry the entire chain with them.
export function createRig(
  material: ShaderMaterial,
  width: number,
  height: number,
  center: number,
  floor: number,
) {
  const root = new Group();
  const origin = new Vector3(center, floor, 0);
  function pivot(parent: Group, x: number, y: number, z = 0) {
    const bone = new Group();
    const point = new Vector3(x, y, z);
    bone.position.copy(point).sub(parent.userData.origin ?? origin);
    bone.position.y *= -1;
    bone.userData.origin = point;
    parent.add(bone);
    return bone;
  }
  function body(
    bone: Group,
    bands: Band[],
    depth: number,
    z = 0,
    rear?: ShaderMaterial,
    relief?: (x: number, y: number) => number,
  ) {
    const positions: number[] = [],
      tex: number[] = [],
      indices: number[] = [],
      reverseIndices: number[] = [];
    const base: Vector3 = bone.userData.origin;
    // Fit each side separately, preserving the landmarks for texture sampling.
    const left = new CatmullRomCurve3(bands.map(([x, y]) => new Vector3(x, y, 0)));
    const right = new CatmullRomCurve3(bands.map(([, , x, y]) => new Vector3(x, y, 0)));
    const slices = relief ? 88 : 40;
    const rows = (bands.length - 1) * (relief ? 10 : 4);
    for (let j = 0; j <= rows; j++) {
      const a = left.getPoint(j / rows),
        b = right.getPoint(j / rows);
      const radius = Math.max(0.1, a.distanceTo(b) * depth * 0.5);
      for (let i = 0; i < slices; i++) {
        const angle = (i * 2 * Math.PI) / slices;
        const u = 0.5 + 0.5 * Math.sin(angle);
        const px = a.x + (b.x - a.x) * u,
          py = a.y + (b.y - a.y) * u;
        const front = Math.cos(angle);
        const detail = relief && front > 0 ? relief(px, py) * Math.min(1, front * 2) : 0;
        positions.push(px - base.x, base.y - py, z - base.z + radius * front + detail);
        tex.push(px / width, 1 - py / height);
        if (j) {
          const k = j * slices + i,
            l = j * slices + ((i + 1) % slices);
          const batch = rear && i >= slices / 4 && i < (3 * slices) / 4 ? reverseIndices : indices;
          batch.push(k - slices, k, l, l, l - slices, k - slices);
        }
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(tex, 2));
    geometry.setIndex(indices.concat(reverseIndices));
    if (rear) {
      // Reverse panels use a separate woven material to avoid projecting
      // front-facing facial features and jewellery onto the back of the rig.
      geometry.addGroup(0, indices.length, 0);
      geometry.addGroup(indices.length, reverseIndices.length, 1);
    }
    geometry.computeVertexNormals();
    bone.add(new Mesh(geometry, rear ? [material, rear] : material));
  }
  return { root, pivot, body };
}
