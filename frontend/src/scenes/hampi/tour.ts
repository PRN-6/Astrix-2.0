export const stops = [
  {
    name: 'Hampi',
    place: 'Tungabhadra River',
    description:
      'Look across the moonlit Tungabhadra toward the lamps on the steps of Virupaksha Temple.',
  },
  {
    name: 'Virupaksha',
    place: 'Temple Gateway',
    description: 'Pass between stone colonnades toward the nine tiers of the entrance tower.',
  },
];

export const lastStop = stops.length - 1;
export function stopAt(position: number) {
  return Math.min(lastStop, Math.max(0, Math.round(position)));
}
export function tourPosition(y: number, range: number) {
  return range > 0 ? Math.min(1, Math.max(0, y / range)) * lastStop : 0;
}
export function viewpoint(position: number, aspect: number) {
  const phone = Math.max(0, Math.min(1, (1.28 - aspect) / 0.83));
  const views = [
    [32, 7.6, 90, -7 + phone * 6, 13.5, -18, 40 + phone * 12],
    [3, 6.1, 16, 0, 20.2, -21, 64 + phone * 9],
  ];
  const peaks = [[11, 14, 50, -4, 12, -23, 49]];
  const i = Math.max(0, Math.min(lastStop - 1, Math.floor(position)));
  const t = Math.max(0, Math.min(1, position - i));
  const u = t * t * (3 - 2 * t);
  const v = (key: number) =>
    views[i]![key]! * (1 - u) ** 2 +
    2 * u * (1 - u) * peaks[i]![key]! +
    u * u * views[i + 1]![key]!;
  return { x: v(0), y: v(1), z: v(2), aimX: v(3), aimY: v(4), aimZ: v(5), fov: v(6) };
}
