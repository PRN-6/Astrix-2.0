import { duration, approach } from './flight';
import { stops } from '../hampi/tour';

export const entry = 8;
export const endTime = 18;
export const chapters = [
  {
    name: 'Earth',
    place: 'From orbit',
    description: 'Sunlight traces the horizon above the night side of Earth.',
    time: 0,
  },
  {
    name: 'India',
    place: 'South Asia',
    description: 'Follow the lights of the subcontinent south towards Karnataka.',
    time: 5.2,
  },
  ...stops.map((stop, i) => ({ ...stop, time: [duration, 12.3, 15.3, endTime][i]! })),
];

export function chapterAt(time: number) {
  // Hold the river title until the ground starts to show through.
  if (time < 3.65) return 0;
  if (time < 9.05) return 1;
  if (time < 11.1) return 2;
  if (time < 13.83) return 3;
  return time < 16.65 ? 4 : 5;
}

export function advance(time: number, target: number, dt: number) {
  // Bound the rate on a large wheel fling so even a jump to End crosses the clouds.
  const limit = dt * 7.5;
  return time + Math.min(limit, Math.max(-limit, approach(time, target, dt) - time));
}

function ease(t: number, a: number, b: number) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

// Move the point below the lens independently from the drone's bearing.
// A small horizontal offset at entry keeps lookAt stable at near-nadir pitches.
export function aerial(time: number, aspect: number) {
  const t = Math.min(endTime, Math.max(entry, time));
  const portrait = 1 - ease(aspect, 0.45, 1.25);
  const settle = ease(t, 8, 12.45);
  const east = ease(t, 12.45, 15.12);
  const palace = ease(t, 15.52, 17.85);
  const aimX = 9 * (1 - settle) + 88.45 * east + 75.55 * palace;
  const aimY = 6 + 13 * settle - 14 * east + 3 * palace;
  const aimZ = -3 - 19 * settle + 9 * east - 5 * palace;
  const bearing = -0.63 + 0.35 * (t - entry) - 1.8 * east - 0.54 * palace;
  const ridge = Math.sin(Math.PI * east);
  const crossing = Math.sin(Math.PI * palace);
  const y =
    (79 + 109 * (1 - settle) - 52 * east + 33 * palace + 29 * ridge + 32 * crossing) *
    (1 + 0.15 * portrait);
  const pitch =
    0.012 + 0.435 * settle + 0.1 * east - 0.025 * palace - 0.2 * ridge - 0.19 * crossing;
  const radius = (y - aimY) * Math.tan(pitch);
  return {
    x: aimX + radius * Math.sin(bearing),
    y,
    z: aimZ + radius * Math.cos(bearing),
    aimX,
    aimY,
    aimZ,
    fov: 45 + portrait * 13 + 4 * ridge,
  };
}
