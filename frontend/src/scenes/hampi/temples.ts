import type { Masonry } from './Masonry';

const pale = '#fffef6',
  mid = '#d3c9bb',
  dark = '#8e7158';

export function pillar(
  b: Masonry,
  x: number,
  y: number,
  z: number,
  h: number,
  w: number,
  ornate = false,
) {
  const part = (v: number, t: number, s: number, c = mid) =>
    b.block(x, y + v * h, z, w * s, t * h, w * s, c);
  part(0, 0.08, 1.52);
  part(0.08, 0.045, 1.28, pale);
  part(0.125, 0.22, 1.03);
  part(0.345, 0.035, 1.18);
  b.put('shaft', [x, y + h * 0.579, z], [w * 0.98, h * 0.4, w * 0.98], pale);
  part(0.76, 0.045, 1.13);
  part(0.8, 0.08, 1.04);
  part(0.88, 0.07, 1.38);
  part(0.95, 0.05, 1.75, pale);
  if (ornate) {
    for (const sign of [-1, 1]) {
      b.put(
        'box',
        [x + sign * w * 0.71, y + h * 0.89, z],
        [w * 0.55, h * 0.22, w * 0.73],
        mid,
        'stone',
        [0, 0, -sign * 0.63],
      );
      b.put(
        'shaft',
        [x + sign * w * 0.48, y + h * 0.56, z + w * 0.5],
        [w * 0.26, h * 0.47, w * 0.26],
        pale,
      );
      b.put('ball', [x, y + h * 0.23, z + sign * w * 0.53], [w * 0.52, w * 0.52, w * 0.2], pale);
    }
  }
}

function crown(b: Masonry, x: number, y: number, z: number, w: number, h: number, d: number) {
  b.block(x, y, z, w, 0.22 * h, d, pale);
  b.put('shaft', [x, y + h * 0.27, z], [d, w, d], mid, 'stone', [0, 0, Math.PI / 2]);
  for (const side of [-1, 1]) {
    b.put('disk', [x + side * w * 0.5, y + h * 0.27, z], [d, d, 0.33], pale, 'stone', [
      0,
      Math.PI / 2,
      0,
    ]);
    b.put(
      'rim',
      [x + side * (w * 0.5 + 0.17), y + h * 0.27, z],
      [d * 0.81, d * 0.81, d * 0.81],
      mid,
      'stone',
      [0, Math.PI / 2, 0],
    );
  }
  for (let i = -4; i <= 4; i++) {
    const px = x + (i * w) / 9,
      top = y + h * 0.27 + d * 0.48;
    b.put('ball', [px, top + 0.33, z], [0.63, 0.76, 0.63], '#d5a359');
    b.put('shaft', [px, top + 0.77, z], [0.19, 0.76, 0.19], '#edbb68');
  }
}

// The main gateway has a stepped stone base and nine narrowing, projecting storeys.
export function gateway(b: Masonry, x: number, y: number, z: number, small = false) {
  const s = small ? 0.51 : 1;
  const tiers = small ? 6 : 9;
  const block = (a: number, v: number, c: number, w: number, h: number, d: number, tint = pale) =>
    b.block(x + a * s, y + v * s, z + c * s, w * s, h * s, d * s, tint);
  for (const sign of [-1, 1]) {
    b.block(x + sign * 6.8 * s, y, z, 8.2 * s, 8.3 * s, 12 * s, pale, 'wall');
    for (let i = 0; i < 4; i++)
      block(6.8 * sign, i * 0.37, 0, 9 - i * 0.22, 0.36, 13.1 - i * 0.3, mid);
    for (let i = -1; i <= 1; i++)
      for (const side of [-1, 1])
        pillar(b, x + (6.8 * sign + i * 3) * s, y + s, z + side * 6 * s, 7.4 * s, 0.92 * s);
    block(sign * 2.67, 0, 0, 0.47, 8, 12.5, mid);
  }
  block(0, 7.9, 0, 22, 1.2, 12.2);
  block(0, 8.9, 0, 23.5, 0.7, 13.6);
  block(0, 9.6, 0, 21, 0.47, 11, mid);
  for (let k = 0; k < tiers; k++) {
    const v = 10 + k * 3.08,
      w = 20.5 - k * 1.18,
      d = 10.2 - k * 0.68;
    block(0, v, 0, w, 2.82, d);
    block(0, v + 0.08, 0, w + 0.62, 0.28, d + 0.57, mid);
    block(0, v + 2.35, 0, w + 0.77, 0.31, d + 0.78);
    block(0, v + 2.66, 0, w + 1.42, 0.26, d + 1.36);
    block(0, v + 2.92, 0, w + 0.32, 0.17, d + 0.42, dark);
    for (const side of [-1, 1]) {
      const face = side * (d * 0.5 + 0.22);
      block(0, v + 0.32, face, 0.79, 1.68, 0.14, '#38291f');
      for (let i = -5; i <= 5; i++) {
        if (!i) continue;
        const px = (i * w) / 11,
          pitch = w / 11;
        block(px, v + 0.31, face, pitch * 0.86, 1.92, 0.53, i % 2 ? mid : pale);
        if (!small && i % 2 === 0) {
          const oz = z + face + side * 0.52;
          b.put('rim', [x + px, y + v + 1.51, oz], [0.88, 1.04, 0.86], pale);
          b.put('ball', [x + px, y + v + 2.57, oz], [pitch * 0.88, 0.89, 0.72], mid);
          b.put('ball', [x + px, y + v + 3.06, oz], [0.29, 0.55, 0.34], pale);
        }
        block(px, v + 1.95, face, pitch * 0.99, 0.37, 0.91);
        block(px, v + 0.35, face, pitch, 0.25, 0.83);
        b.put(
          'ball',
          [x + px * s, y + (v + 2.25) * s, z + face * s],
          [pitch * 0.85 * s, 0.94 * s, 0.84 * s],
          pale,
        );
        b.put(
          'shaft',
          [x + px * s, y + (v + 1.16) * s, z + (face + side * 0.37) * s],
          [0.52 * s, 1.32 * s, 0.47 * s],
          pale,
        );
        if (!small) {
          b.put('ball', [x + px, y + v + 1.6, z + face + side * 0.47], [0.46, 0.56, 0.43], mid);
          block(px, v + 2.94, face, 0.27, 0.45, 0.24);
        }
      }
      for (let j = -2; j <= 2; j++) {
        block(side * (w * 0.5 + 0.15), v + 0.32, (j * d) / 5, 0.62, 1.91, d / 6);
        block(side * (w * 0.5 + 0.15), v + 1.98, (j * d) / 5, 0.97, 0.39, d / 5);
      }
    }
  }
  crown(
    b,
    x,
    y + (10 + tiers * 3.08) * s,
    z,
    (22 - tiers * 1.18) * s,
    2 * s,
    (11 - tiers * 0.68) * s,
  );
}

export function pavilion(b: Masonry, x: number, z: number, w: number, d: number, h: number) {
  const width = w * 3.6,
    depth = d * 3.6;
  b.block(x, 2.8, z, width + 0.8, 1.22, depth + 0.8, mid, 'wall');
  b.block(x, 4, z, width + 1, 0.33, depth + 1, pale);
  for (let a = 0; a < w; a++)
    for (let c = 0; c < d; c++)
      pillar(b, x + (a - (w - 1) / 2) * 3.6, 4.33, z + (c - (d - 1) / 2) * 3.6, h, 0.86, true);
  b.block(x, 4.33 + h, z, width, 0.55, depth);
  b.block(x, 4.88 + h, z, width + 0.66, 0.33, depth + 0.66, pale);
  b.block(x, 5.21 + h, z, width - 0.3, 0.33, depth - 0.3, mid);
  // Individual roof courses are exposed as the drone passes over the hall.
  for (let i = 0; i < w; i++) {
    for (let j = 0; j < d * 2; j++) {
      b.block(
        x + (i - (w - 1) / 2) * 3.6,
        5.54 + h,
        z + (j - d + 0.5) * 1.8,
        3.55,
        0.14,
        1.75,
        mid,
      );
    }
  }
  for (const side of [-1, 1]) {
    b.block(x + side * (width / 2 - 0.22), 5.66 + h, z, 0.44, 0.3, depth, pale);
    b.block(x, 5.66 + h, z + side * (depth / 2 - 0.22), width - 0.88, 0.3, 0.44, pale);
  }
  for (let j = 0; j < 6; j++)
    b.block(x, 3 + j * 0.211, z + depth / 2 + 2.22 - j * 0.35, 5, 0.24, 0.41);
}

export function bazaar(b: Masonry) {
  gateway(b, 0, 3, -22);
  gateway(b, -25, 3, -40, true);
  pavilion(b, -2, -42, 4, 3, 5.1);
  pavilion(b, 25, -21, 5, 4, 5);
  pavilion(b, -29, -9, 5, 3, 4.6);
  b.block(0, 2.9, -2, 18, 0.14, 38, pale, 'floor');
  for (const side of [-1, 1]) {
    b.block(15 * side, 3, -2, 7, 1, 30, pale, 'wall');
    b.block(15 * side, 4, -2, 7.2, 0.28, 30, mid);
    for (let j = 0; j < 10; j++) {
      const z = 11.5 - 3 * j;
      for (const x of [12.35, 17.7]) pillar(b, x * side, 4.28, z, 4.2, 0.71, true);
      b.block(15 * side, 8.48, z, 6.9, 0.48, 2.99, mid);
      b.block(15 * side, 8.96, z, 7.64, 0.32, 2.99, pale);
    }
    b.block(side * 29, 3, -31, 43, 4.3, 1.4, mid, 'wall');
    b.block(side * 29, 7.3, -31, 43, 0.41, 2.1);
  }
}
