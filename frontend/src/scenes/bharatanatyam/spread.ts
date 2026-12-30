import { DataTexture, LinearFilter, RedFormat } from 'three';

// Stage coordinates, ignition time (fraction of the change), spread speed.
// Stagger the two sides of the skirt, the sash, shoulders and cuffs so the
// patches join at different times, even along the same fold.
const sparks = [
  [-173, 148, 0.13, 422],
  [37, 305, 0.245, 363],
  [65, 89, 0.33, 356],
  [-48, 42, 0.43, 372],
  [-109, 427, 0.39, 365],
  [222, 406, 0.436, 487],
  [-188, 457, 0.465, 410],
] as const;

export function ignitionTime(x: number, y: number) {
  let first = 1;
  for (const [sx, sy, start, speed] of sparks) {
    // Fire travels faster up the fabric than down towards the water.
    const dy = (y - sy) * (y > sy ? 0.82 : 1.12);
    first = Math.min(first, start + Math.sqrt((x - sx) ** 2 + dy * dy) / speed);
  }
  // Burn the tall crown in from its outer rim, keeping its base attached.
  const radius = Math.sqrt(((x + 37) * 1.1) ** 2 + (y - 521) ** 2);
  const crown = 0.88 - radius / 600 + Math.max(0, 512 - y) / 185;
  const spread = Math.min(first, crown, 0.87);
  // Let the shoulders light the base and the outer edge meet in the center.
  const center = 0.852 - radius / 490 - Math.max(0, radius - 95) / 340;
  return Math.max(center, spread + (crown - spread) * Math.min(1, Math.max(0, (y - 535) / 83)));
}

// Bake once for both dancers and their reflections. Sampling this field at
// displaced positions lets the shader curl the flames without resimulating
// the fire or accumulating history when the scroll direction changes.
export function spreadMap() {
  const width = 192,
    height = 240;
  const pixels = new Uint8Array(width * height);
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const x = (i + 0.5) * 4 - 384;
      const y = (j + 0.5) * 4 - 80;
      pixels[j * width + i] = Math.round(255 * Math.max(0, ignitionTime(x, y)));
    }
  }
  const map = new DataTexture(pixels, width, height, RedFormat);
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}
