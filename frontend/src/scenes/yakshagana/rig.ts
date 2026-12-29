import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  Shape,
  ShapeGeometry,
  Vector3,
  type ShaderMaterial,
} from 'three';
type Band = [number, number, number, number, number?];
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
  function body(bone: Group, bands: Band[], depth: number, z = 0, rear?: ShaderMaterial) {
    const positions: number[] = [],
      tex: number[] = [],
      indices: number[] = [],
      reverseIndices: number[] = [];
    const base: Vector3 = bone.userData.origin;
    const slices = 40;
    for (const [j, [x, y, r, b, d]] of bands.entries()) {
      for (let i = 0; i <= slices; i++) {
        const angle = (i * 2 * Math.PI) / slices;
        const a = 0.5 + 0.5 * Math.sin(angle);
        const radius = d ?? Math.hypot(r - x, b - y) * depth * 0.5;
        positions.push(
          x + (r - x) * a - base.x,
          base.y - y - (b - y) * a,
          z - base.z + radius * Math.cos(angle),
        );
        const s = a;
        tex.push((x + (r - x) * s) / width, 1 - (y + (b - y) * s) / height);
        if (j && i) {
          const k = j * (slices + 1) + i;
          const batch = rear && i > slices / 4 && i <= (3 * slices) / 4 ? reverseIndices : indices;
          batch.push(k - slices - 2, k - 1, k, k, k - slices - 1, k - slices - 2);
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
  function hand(bone: Group, points: number[]) {
    const path = new Shape();
    const base: Vector3 = bone.userData.origin;
    for (let j = 0; j < points.length; j += 2) {
      const x = points[j]! - base.x,
        y = base.y - points[j + 1]!;
      if (!j) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    const geo = new ShapeGeometry(path);
    const p = geo.getAttribute('position');
    const uv = geo.getAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      uv.setXY(i, (base.x + p.getX(i)) / width, 1 - (base.y - p.getY(i)) / height);
      p.setZ(i, Math.sin(p.getX(i) * 0.04) * 4);
    }
    geo.computeVertexNormals();
    bone.add(new Mesh(geo, material));
  }

  return { root, pivot, body, hand };
}
