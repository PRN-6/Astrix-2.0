// Shallow relief relative to the head ellipsoid, in portrait pixels.
export function faceRelief(noseX: number, noseY: number, slope: number) {
  return (x: number, y: number) => {
    const u = x - noseX,
      v = y - noseY - slope * u;
    const ridge = (dx: number, dy: number, w: number, h: number) =>
      Math.exp(-(((u - dx) / w) ** 2 + ((v - dy) / h) ** 2));
    return (
      10 * ridge(0, -5, 6, 13) +
      4 * ridge(1, 0, 7, 5) +
      3.4 * ridge(-2, 11, 12, 5) +
      2.6 * ridge(-3, 23, 12, 7) +
      3.7 * ridge(-22, 0, 10, 10) +
      2.6 * ridge(13, 0, 9, 9) -
      2.9 * ridge(-16, -12, 10, 5) -
      2.7 * ridge(10, -12, 8, 5)
    );
  };
}
