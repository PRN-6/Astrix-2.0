export const size = 256;
export const mapWidth = 1024;

// A fixed orthographic camera lets every frame reuse the same sphere projection.
export function globeProjection() {
  const tilt = Math.PI / 9,
    cos = Math.cos(tilt),
    sin = Math.sin(tilt);
  const lookup = new Int32Array(size * size).fill(-1);
  for (let row = 0; row < size; row++) {
    const y = 1 - ((row + 0.5) * 2) / size;
    for (let col = 0; col < size; col++) {
      const x = ((col + 0.5) * 2) / size - 1;
      const radial = 1 - x * x - y * y;
      if (radial < 0) continue;
      const z = Math.sqrt(radial);
      // Look toward India from just north of the equator.
      const lon = Math.atan2(x, cos * z - sin * y);
      const lat = Math.asin(cos * y + sin * z);
      const u = Math.floor((0.5 + 66 / 360 + lon / (2 * Math.PI)) * mapWidth);
      const v = Math.floor(((0.5 - lat / Math.PI) * mapWidth) / 2);
      lookup[row * size + col] = v * mapWidth + (u % mapWidth);
    }
  }
  return lookup;
}
