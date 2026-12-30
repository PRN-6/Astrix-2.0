import {
  Bone,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Skeleton,
  SkinnedMesh,
  Uint16BufferAttribute,
  type ShaderMaterial,
} from 'three';

// Each row traces the two sides of a rounded cross section in the reference,
// its depth, the blend toward the next bone, and an optional texture inset at the first edge.
type Section = [number, number, number, number, number, number?, number?];
export function anatomy() {
  const root = new Group();
  const bones: Bone[] = [];
  function joint(parent: Group | Bone, x: number, y: number) {
    const bone = new Bone();
    const origin = parent instanceof Bone ? parent.userData.anchor : [326, 701];
    bone.position.set(x - origin[0], origin[1] - y, 0);
    bone.userData.anchor = [x, y];
    parent.add(bone);
    bones.push(bone);
    return bone;
  }
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [],
    links: number[] = [],
    weights: number[] = [];
  // Smooth the outline and the weights together. Each ring shares its vertices
  // with both neighbours, including across the elbows, wrists and ankles.
  function surface(
    chain: Bone[],
    rows: Section[],
    thickness = 0.82,
    relief?: (x: number, y: number) => number,
  ) {
    const ring = relief ? 52 : 22;
    const joints = chain.map((bone) => bones.indexOf(bone));
    const offset = positions.length / 3;
    const steps = relief ? 5 : 4;
    for (let i = 0; i <= (rows.length - 1) * steps; i++) {
      const k = Math.floor(i / steps),
        t = i / steps - k;
      const curve = (column: number) => {
        const point = (row: number) =>
          rows[Math.max(0, Math.min(rows.length - 1, row))]![column] ?? 0;
        const a = point(k - 1),
          b = point(k),
          c = point(k + 1),
          d = point(k + 2);
        return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
      };
      const x = curve(0),
        y = curve(1),
        dx = curve(2) - x,
        dy = curve(3) - y,
        z = curve(4),
        inset = Math.max(0, curve(6));
      const blend = Math.max(0, Math.min(joints.length - 1, curve(5)));
      const first = Math.floor(blend),
        w = blend - first;
      for (let j = 0; j < ring; j++) {
        // The fixed front camera and its reflection only see the near cap.
        // Keep the contour in the image plane and crowd vertices at its rim.
        const theta = Math.PI * (j / (ring - 1) - 0.5);
        const fraction = 0.5 + 0.5 * Math.sin(theta);
        const px = x + dx * fraction,
          py = y + dy * fraction;
        const front = Math.cos(theta);
        const detail = relief && front > 0 ? relief(px, py) * Math.min(1, front * 2) : 0;
        positions.push(
          px - 326,
          701 - py,
          z + 0.28 * thickness * Math.hypot(dx, dy) * front + detail,
        );
        uv.push(px / 712, 1 - (py + inset * (1 - fraction)) / 772);
        links.push(joints[first]!, joints[first + 1] ?? 0, 0, 0);
        weights.push(1 - w, w, 0, 0);
        if (i && j + 1 < ring) {
          const p = offset + i * ring + j,
            q = p + 1;
          indices.push(p - ring, p, q, q, q - ring, p - ring);
        }
      }
    }
  }
  function bind(material: ShaderMaterial) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    geometry.setAttribute('skinIndex', new Uint16BufferAttribute(links, 4));
    geometry.setAttribute('skinWeight', new Float32BufferAttribute(weights, 4));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh = new SkinnedMesh(geometry, material);
    root.add(mesh);
    root.updateMatrixWorld(true);
    mesh.bind(new Skeleton(bones));
    mesh.frustumCulled = false;
    return mesh;
  }
  return { root, joint, surface, bind };
}
