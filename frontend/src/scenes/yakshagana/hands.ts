import {
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  type Group,
  type ShaderMaterial,
  type Vector3,
} from 'three';

// Position in the portrait, depth and half-width. Fingers curve out of the
// palm and taper at the last joint. The folded fingers sit behind the palm.
type Joint = [number, number, number, number];
const open: Joint[][] = [
  [
    [635, 440, -2, 8],
    [625, 441, 0, 10],
    [610, 439, 1, 12],
    [598, 435, 2, 10],
    [589, 431, 2, 7],
    [586, 429, 1, 1],
  ],
  [
    [604, 433, 1, 5],
    [594, 424, 3, 4],
    [587, 413, 4, 3.3],
    [585, 409, 4, 2.9],
    [584, 407, 4, 0.4],
  ],
  [
    [598, 432, 2, 5],
    [586, 423, 3, 4],
    [577, 413, 4, 3.2],
    [574, 410, 5, 2.5],
    [572, 409, 5, 0.4],
  ],
  [
    [594, 435, 1, 5],
    [582, 430, 1, 4],
    [570, 421, 1, 3.45],
    [567, 420, 1, 2.6],
    [565, 420, 1, 0.4],
  ],
  [
    [597, 436, -1, 4],
    [585, 432, -3, 3.5],
    [575, 424, -4, 2.6],
    [572, 423, -4, 0.5],
  ],
  [
    [618, 439, 5, 6],
    [607, 444, 6, 4.7],
    [596, 441, 7, 3.7],
    [589, 438, 8, 0.5],
  ],
];
const raised: Joint[][] = [
  [
    [1044, 246, -2, 8],
    [1053, 241, 0, 12],
    [1061, 236, 1, 13],
    [1065, 226, 1, 9],
    [1064, 218, 1, 5],
    [1064, 216, 1, 1],
  ],
  [
    [1063, 230, 2, 5],
    [1063, 216, 2, 4.4],
    [1061, 202, 3, 4.2],
    [1060, 192, 3, 2.7],
    [1059, 190, 3, 0.5],
  ],
  [
    [1066, 231, -1, 4],
    [1069, 217, -1, 3.9],
    [1071, 207, -2, 2.9],
    [1072, 204, -2, 0.6],
  ],
  [
    [1059, 231, -3, 5],
    [1061, 221, -5, 4],
    [1064, 214, -6, 3],
    [1065, 211, -5, 0.5],
  ],
  [
    [1057, 234, -4, 4],
    [1059, 226, -6, 3.7],
    [1061, 219, -7, 2.8],
    [1063, 216, -7, 0.5],
  ],
  [
    [1057, 241, 5, 7],
    [1066, 245, 6, 6],
    [1075, 252, 6, 5.3],
    [1082, 259, 5, 3.6],
    [1084, 261, 5, 0.5],
  ],
];
export function hand(wrist: Group, material: ShaderMaterial, right: boolean) {
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const origin: Vector3 = wrist.userData.origin;
  const slices = 20;
  for (const path of right ? raised : open) {
    const start = positions.length / 3;
    for (const [j, [x, y, z, r]] of path.entries()) {
      const a = path[Math.max(j - 1, 0)]!,
        b = path[Math.min(j + 1, path.length - 1)]!;
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let i = 0; i < slices; i++) {
        const t = (i * 2 * Math.PI) / slices;
        const px = x - r * Math.sin(t) * Math.sin(angle),
          py = y + r * Math.sin(t) * Math.cos(angle);
        positions.push(px - origin.x, origin.y - py, z + r * Math.cos(t) * (j < 2 ? 0.72 : 0.89));
        uv.push(px / 1672, 1 - py / 941);
        if (j) {
          const k = start + j * slices + i,
            l = start + j * slices + ((i + 1) % slices);
          indices.push(k - slices, k, l, l, l - slices, k - slices);
        }
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, material);
  mesh.name = 'palm';
  wrist.add(mesh);
}
