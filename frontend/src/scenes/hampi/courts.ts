import { ExtrudeGeometry, Shape } from 'three';
import type { Masonry } from './Masonry';
import { gateway, pavilion, pillar } from './temples';

const light = '#fff1d6',
  stone = '#ddc8aa',
  shade = '#9b7959';

function rosette(b: Masonry, x: number, y: number, z: number, r: number) {
  b.put('rim', [x, y, z], [r * 2, r * 2, r * 1.5], light);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    b.put(
      'ball',
      [x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52, z],
      [r * 0.76, r * 0.31, r * 0.56],
      stone,
      'stone',
      [0, 0, a],
    );
  }
  b.put('ball', [x, y, z], [r * 0.52, r * 0.52, r * 0.65], light);
}

function wheel(b: Masonry, x: number, z: number, side: number) {
  const y = 4.52;
  b.put('disk', [x, y, z], [2.81, 2.81, 0.64], stone);
  for (const r of [2.88, 2.48, 1.97, 1.02, 0.58]) {
    b.put('rim', [x, y, z + 0.33 * side], [r, r, r], light);
  }
  b.put('disk', [x, y, z + 0.41 * side], [0.66, 0.66, 0.46], light);
  rosette(b, x, y, z + 0.65 * side, 0.29);
  for (let i = 0; i < 24; i++) {
    const angle = (i * Math.PI) / 12;
    b.put(
      'box',
      [x + 0.71 * Math.cos(angle), y + 0.71 * Math.sin(angle), z + side * 0.35],
      [0.6, 0.099, 0.16],
      stone,
      'stone',
      [0, 0, angle],
    );
    b.put(
      'ball',
      [x + 1.12 * Math.cos(angle), y + 1.12 * Math.sin(angle), z + side * 0.34],
      [0.14, 0.14, 0.16],
      light,
    );
  }
}

function elephant(b: Masonry, z: number) {
  const ball = (x: number, y: number, w: number, h: number, d: number) =>
    b.put('ball', [x, y, z], [w, h, d], stone);
  ball(84.6, 4.56, 2.74, 1.84, 1.55);
  ball(83.41, 4.81, 1.55, 1.63, 1.53);
  for (const side of [-1, 1]) {
    b.put('ball', [83.84, 4.71, z + side * 0.63], [0.96, 1.33, 0.54], light);
    for (const x of [83.97, 85.34])
      b.put('shaft', [x, 3.87, z + side * 0.44], [0.58, 1.56, 0.58], stone);
    b.put('shaft', [82.75, 4.26, z + side * 0.38], [0.15, 1.1, 0.15], light, 'stone', [0, 0, 1.22]);
  }
  for (let j = 0; j < 8; j++)
    ball(
      82.88 - Math.sin(j * 0.4) * 0.37,
      4.62 - 0.195 * j,
      0.64 - j * 0.035,
      0.65,
      0.68 - j * 0.032,
    );
}

function chariot(b: Masonry) {
  const slab = (y: number, w: number, h: number, d: number, c = stone) =>
    b.block(90, y, -13, w, h, d, c);
  slab(3.2, 5.94, 1.63, 4.6, shade);
  slab(4.82, 6.97, 0.38, 5.14);
  slab(5.2, 6.63, 0.72, 4.76);
  slab(5.92, 7.1, 0.26, 5.17, light);
  slab(6.18, 6.82, 0.33, 4.92);
  slab(6.51, 6.27, 2.9, 4.43);
  for (const side of [-1, 1]) {
    for (const x of [87.93, 92.07]) wheel(b, x, -13 + side * 2.55, side);
    for (let j = -2; j <= 2; j++) {
      const x = 90 + j * 1.34;
      pillar(b, x, 6.49, -13 + side * 2.28, 2.95, 0.36, true);
      if (j === 2) continue;
      const z = -13 + side * 2.24;
      b.block(x + 0.66, 6.81, z, 0.87, 1.89, 0.11, shade);
      for (const q of [-1, 1]) {
        b.block(x + 0.66 + q * 0.37, 6.72, z + 0.13 * side, 0.084, 2.08, 0.15, light);
        b.put(
          'box',
          [x + 0.66 + q * 0.19, 8.91, z + 0.13 * side],
          [0.56, 0.12, 0.2],
          light,
          'stone',
          [0, 0, -q * 0.66],
        );
      }
      rosette(b, x + 0.66, 8.21, z + 0.12 * side, 0.37);
      rosette(b, x + 0.66, 7.28, z + 0.12 * side, 0.31);
    }
    for (let j = -1; j <= 1; j++) {
      pillar(b, 90 + side * 3.13, 6.48, -13 + j * 1.68, 2.95, 0.43, true);
      b.put('rim', [90 + side * 3.19, 7.93, -13 + j * 1.68], [1.39, 1.4, 0.55], stone, 'stone', [
        0,
        Math.PI / 2,
        0,
      ]);
    }
    for (let i = -7; i <= 7; i++)
      b.put('ball', [90 + i * 0.44, 5.6, -13 + side * 2.41], [0.38, 0.42, 0.25], light);
    elephant(b, -13 + side * 1.34);
  }
  for (let k = 0; k < 4; k++) {
    const w = 7.55 - k * 0.43;
    slab(9.4 + k * 0.39, w, 0.17, w - 1.57, light);
    slab(9.57 + k * 0.39, w - 0.25, 0.22, w - 1.87);
    for (let i = -9; i <= 9; i++) {
      const x = 90 + (i * (w - 0.47)) / 18;
      b.block(x, 9.56 + k * 0.39, -13 + (w - 1.78) / 2, 0.18, 0.24, 0.24);
      b.put('ball', [x, 9.68 + k * 0.39, -13 + (w - 1.56) / 2], [0.19, 0.21, 0.21], light);
    }
  }
  // Concentric stone relief on the roof, visible from the overhead arc.
  for (let ring = 0; ring < 2; ring++) {
    const petals = ring ? 16 : 9;
    for (let j = 0; j < petals; j++) {
      const a = (2 * Math.PI * j) / petals,
        r = ring ? 1.22 : 0.56;
      b.put(
        'ball',
        [90 + Math.sin(a) * r, 10.99, -13 + Math.cos(a) * r],
        [ring ? 0.45 : 0.32, ring ? 0.26 : 0.43, ring ? 0.87 : 0.59],
        ring ? stone : light,
        'stone',
        [0, a, 0],
      );
    }
  }
  b.put('shaft', [90, 11.09, -13], [0.52, 0.32, 0.52], light);
  b.put('rim', [90, 10.98, -13], [3.98, 3.98, 1.5], stone, 'stone', [Math.PI / 2, 0, 0]);
  for (let j = 0; j < 6; j++) b.block(86.4 - j * 0.48, 3, -13, 0.48, 3.46 - j * 0.53, 1.35);
}

export function vittala(b: Masonry) {
  b.block(90, 2.93, -17, 59, 0.17, 56, light, 'floor');
  pavilion(b, 91, -36, 7, 4, 5.6);
  pavilion(b, 69, -16, 3, 6, 4.74);
  gateway(b, 113, 3, -26, true);
  for (const x of [62, 118]) {
    b.block(x, 3, -18, 1.5, 3.32, 55, stone, 'wall');
    b.block(x, 6.32, -18, 1.94, 0.29, 55, light);
  }
  chariot(b);
}

function arch(b: Masonry) {
  // A stepped cusp forms the soffit. Extruding the spandrel preserves the openings.
  const s = new Shape();
  s.moveTo(-2.52, 0);
  for (let j = 0; j < 9; j++) {
    const a = ((j + 1) * Math.PI) / 9,
      mid = a - Math.PI / 18;
    s.quadraticCurveTo(
      -Math.cos(mid) * 2.85,
      3.02 * Math.sin(mid),
      -Math.cos(a) * 2.52,
      2.65 * Math.sin(a),
    );
  }
  s.lineTo(2.52, 3.15);
  s.lineTo(-2.52, 3.15);
  s.closePath();
  b.shape(
    'arch',
    new ExtrudeGeometry(s, {
      depth: 0.7,
      curveSegments: 5,
      bevelSize: 0.05,
      bevelThickness: 0.05,
      bevelSegments: 1,
    }),
  );
}

export function royal(b: Masonry) {
  arch(b);
  const x = 164,
    z = -18;
  b.block(x, 2.94, z, 19, 1.27, 19, stone, 'wall');
  b.block(x, 4.21, z, 19.42, 0.33, 19.42, light);
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const a = x + 5.6 * i,
        c = z + 5.6 * j,
        apex = i === 0 && j === 0 ? 6 : 4;
      b.block(a, 10.4, c, 5.64, 3.8, 5.64, light);
      b.block(a, 10.21, c, 7, 0.53, 7, stone);
      b.block(a, 10.73, c, 6.29, 0.17, 6.29, light);
      if (j === 1) {
        for (let p = -2; p <= 2; p++)
          b.put(
            'box',
            [a + p * 1.15, 10.04, c + 3.05],
            [0.28, 1.1, 0.41],
            stone,
            'stone',
            [0.88, 0, 0],
          );
      }
      b.block(a, 14.2, c, 6.4, 0.48, 6.4, light);
      for (let k = 0; k < apex; k++) {
        const size = 5.37 * (1 - k / apex);
        for (let p = -1; p <= 1; p++)
          b.put(
            'rim',
            [a + p * size * 0.33, 14.99 + k * 0.8, c + size * 0.5],
            [0.56, 0.55, 0.49],
            light,
          );
        b.block(a, 14.68 + k * 0.8, c, size, 0.64, size, stone);
        b.block(a, 15.32 + k * 0.8, c, size + 0.22, 0.16, size + 0.22, light);
      }
      b.put('ball', [a, 14.92 + apex * 0.8, c], [0.7, 1.12, 0.7], light);
      for (const sign of [-1, 1]) {
        if (j === sign) {
          for (const f of [-1, 1]) {
            const edge = c + sign * 2.94;
            for (const side of [-1, 1])
              b.block(a + f * 1.19 + side * 0.62, 11.06, edge, 0.17, 2.22, 0.24, stone);
            b.block(a + f * 1.19, 11.04, edge, 1.62, 0.17, 0.44, stone);
            b.put('arch', [a + f * 1.19, 12.49, edge], [0.22, 0.24, 0.22], stone);
            for (let j = -1; j <= 1; j++)
              b.block(a + f * 1.19 + j * 0.255, 11.08, edge, 0.077, 1.46, 0.12, stone);
            b.block(a + f * 1.19, 11.2, c + sign * 2.83, 1.06, 2, 0.1, '#3d291c');
            b.block(a + f * 1.19, 13.2, c + sign * 2.91, 1.51, 0.29, 0.62);
          }
        }
        if (i === sign) b.block(a + sign * 2.83, 11.3, c, 0.11, 2, 1.35, '#362318');
      }
    }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const a = x + (i - 1.5) * 5.6,
        c = z + (j - 1.5) * 5.6;
      pillar(b, a, 4.54, c, 3.18, 1.11);
      if (i < 3) b.put('arch', [a + 2.8, 7.35, c - 0.35], [1.12, 1, 1], light);
      if (j < 3)
        b.put('arch', [a - 0.35, 7.35, c + 2.8], [1.12, 1, 1], light, 'stone', [0, Math.PI / 2, 0]);
    }
  for (let j = 0; j < 7; j++) b.block(x, 3 + j * 0.21, z + 12.94 - j * 0.52, 6, 0.25, 0.54);
  // A separate row of domed stable bays beyond the pavilion.
  for (let j = 0; j < 11; j++) {
    const a = 127 + j * 6.4;
    b.block(a, 3, -49, 6.39, 7, 6, midStone, 'wall');
    b.block(a, 10, -49, 6.68, 0.46, 6.68);
    b.put('ball', [a, 10.1, -49], [5.98, j === 5 ? 10 : 6.19 + (j % 2), 5.98], stone);
    b.block(a, 3, -45.96, 4.21, 5, 0.19, '#30271c');
    b.put('arch', [a, 5.31, -45.88], [0.9, 0.88, 0.48], stone);
  }
}
const midStone = '#e0c4a3';
