import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';
import type { Masonry } from './Masonry';

const tau = Math.PI * 2;
const sandstone = ['#f4dac4', '#d6bb9e', '#ffead8', '#c1aa96', '#eed7ce'];

function boulders(b: Masonry) {
  // Round a subdivided cube without losing the broad joint faces of granite.
  for (let i = 0; i < 6; i++) {
    const geo = new BoxGeometry(1, 1, 1, 5, 5, 5);
    const attr = geo.getAttribute('position');
    const v = new Vector3();
    for (let j = 0; j < attr.count; j++) {
      v.fromBufferAttribute(attr, j);
      const { x, y, z } = v;
      const noise =
        0.067 * Math.sin(x * 8 + y * 6 + i) * Math.sin(z * 7 - i) +
        0.03 * Math.cos(y * 12 + x * 5 + i);
      v.lerp(
        v
          .clone()
          .normalize()
          .multiplyScalar(0.57 + noise),
        0.54 + i * 0.071,
      );
      v.x += 0.13 * y * Math.sin(i);
      v.y += 0.08 * x * Math.cos(z * 9 + i);
      attr.setXYZ(j, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    b.shape('rock' + i, geo);
  }
}

function foliage(b: Masonry) {
  const r = () => b.random();
  const grass: number[] = [];
  for (let i = 0; i < 20; i++) {
    const x = r() - 0.5,
      z = r() - 0.5;
    grass.push(x - 0.04, 0, z, x + 0.04, 0, z, x + x * 0.75, 0.1 + r() * 0.93, z + z * 0.63);
  }
  const geometry = (p: number[]) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    return g;
  };
  b.shape('grass', geometry(grass));
  const frond: number[] = [];
  const branch = (v: number) => new Vector3(v, 0.44 * Math.sin(Math.PI * v * 0.9) - 0.36 * v, 0);
  for (let j = 0; j < 24; j++) {
    const u = j / 24;
    const a = branch(u),
      c = branch(u + 0.047);
    frond.push(
      ...a.toArray(),
      ...c.toArray(),
      a.x,
      a.y - 0.018,
      a.z,
      ...c.toArray(),
      c.x,
      c.y - 0.018,
      c.z,
      a.x,
      a.y - 0.018,
      a.z,
    );
    for (const s of [-1, 1]) {
      const f = Math.sqrt(Math.sin(Math.PI * (u + 1 / 48)));
      frond.push(
        ...a.toArray(),
        ...c.toArray(),
        a.x + 0.125 * f,
        a.y - (0.05 + 0.15 * r()) * f,
        s * (0.12 + 0.06 * r()) * f,
      );
    }
  }
  b.shape('frond', geometry(frond));
}

function palm(b: Masonry, x: number, y: number, z: number, h: number) {
  const r = () => b.random();
  const yaw = r() * tau,
    lean = r() * 0.22;
  b.put('shaft', [x, y + h * 0.5, z], [h * 0.034, h * 1.04, h * 0.034], '#8b6946', 'earth', [
    0,
    yaw,
    lean,
  ]);
  const cx = x - Math.cos(yaw) * lean * h * 0.5,
    cz = z + Math.sin(yaw) * lean * h * 0.5;
  for (let j = 0; j < 15; j++) {
    const f = h * (0.31 + r() * 0.16);
    b.put(
      'frond',
      [cx, y + h, cz],
      [f, f, f],
      j % 3 === 0 ? '#486225' : j % 3 === 1 ? '#798833' : '#314b22',
      'leaf',
      [0, j * 2.4 + yaw, 0.84 - j * 0.087],
    );
  }
}

export function valley(b: Masonry) {
  const r = () => b.random();
  boulders(b);
  foliage(b);
  const rock = (x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0.28) => {
    b.put(
      'rock' + Math.floor(r() * 6),
      [x, y, z],
      [w, h, d],
      sandstone[Math.floor(r() * 5)]!,
      'cliff',
      [(r() - 0.5) * tilt, r() * tau, (r() - 0.5) * tilt],
    );
  };
  b.block(72, 0, -77, 456, 3, 186, '#dfc292', 'earth');
  // Stagger ridges at different depths to leave a saddle behind the gateway.
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 40; i++) {
      const x = -275 + i * 17;
      const h = 18 + 14 * j + Math.sin(i * 0.75 + j) * 12 + r() * 23;
      const z = -136 - j * 76 + r() * 17;
      rock(x, h * 0.16, z, 59, h * 1.35, 62, 0.74);
    }
  const hill = (x: number, z: number, height: number, width: number) => {
    for (let i = 0; i < 11; i++) {
      const u = (i - 5) / 5,
        h = height * (1 - u * u * 0.89) * (0.74 + r() * 0.4);
      const cx = x + u * width,
        cz = z + r() * 10;
      rock(cx, h * 0.33, cz, width * 0.76, h * 0.82, 33);
      for (let j = 0; j < 5; j++) {
        const w = width * (0.19 + r() * 0.22);
        rock(cx + (r() - 0.5) * 10, h * 0.78 + j * 1.48, cz - r() * 12, w, 5 + r() * 8, w, 0.94);
        rock(cx + (r() - 0.5) * 14, 3 + h * j * 0.12, cz + 15 - j * 2, w, 5 + r() * 8, w, 0.95);
      }
    }
  };
  hill(-72, -44, 24, 35);
  hill(-108, 10, 17, 22);
  hill(58, -63, 30, 34);
  hill(119, -89, 23, 29);
  hill(207, -51, 32, 26);
  // Broad riverside stair flights with discontinuous rock banks.
  for (let j = 0; j < 12; j++)
    b.block(70, -0.5, 22 - j * 0.54, 307, 0.74 + j * 0.25, 0.55, '#e9c997', 'wall');
  for (let j = 0; j < 117; j++) {
    const x = -65 + r() * 300,
      z = 18 + r() * 9;
    if (Math.abs(x) < 17) continue;
    rock(x, 0.25, z, 2 + r() * 7, 1 + r() * 5, 3 + r() * 6, 0.59);
  }
  for (const [cx, cz, scale] of [
    [-15, 48, 1.2],
    [42, 52, 0.9],
    [47, 30, 0.74],
    [-49, 36, 0.8],
    [75, 74, 1.5],
    [-2, 71, 0.64],
    [36, 79, 0.6],
  ] as const) {
    for (let j = 0; j < 13; j++) {
      const w = scale * (2 + r() * 10);
      rock(
        cx + (r() - 0.5) * 17,
        -0.4 + r() * scale * 1.3,
        cz + (r() - 0.5) * 10,
        w,
        w * (0.38 + r() * 0.34),
        w * 0.71,
        0.66,
      );
    }
  }
  for (let i = 0; i < 2450; i++) {
    const x = r() * 275 - 59,
      z = 16 - r() * 83;
    if (z > -50 && (Math.abs(x) < 20 || Math.abs(x - 90) < 26 || Math.abs(x - 164) < 26)) continue;
    const s = 0.6 + r() * 2.6;
    if (i % 5 === 0) rock(x, 3, z, s * 1.6, s, s * 1.75);
    else
      b.put('grass', [x, 2.82, z], [s, s * 0.66, s], i % 3 === 0 ? '#5a6324' : '#868239', 'leaf');
    if (i % 18 === 0) palm(b, x, 2.84, z, 5 + r() * 13);
  }
  // Use low river grass between the stairs and the large bank stones.
  for (let i = 0; i < 460; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * (10 + r() * 42);
    const z = 12 + r() * 10;
    const y = z < 16 ? 2.95 : Math.max(0.1, 3 - (z - 16) * 0.46);
    b.put(
      'grass',
      [x, y, z],
      [0.37 + r() * 0.67, 0.45 + r() * 1.24, 0.64],
      i % 3 ? '#798035' : '#b2a058',
      'leaf',
    );
  }
  for (const [x, z, h] of [
    [-20, 13, 15],
    [-24, 12, 12],
    [24, 9, 15],
    [32, 14, 12],
    [-15, -14, 13],
    [40, -10, 18],
    [60, 12, 14],
    [114, 13, 17],
    [142, 10, 12],
    [184, 4, 16],
  ] as const)
    palm(b, x, 2.86, z, h);
}
