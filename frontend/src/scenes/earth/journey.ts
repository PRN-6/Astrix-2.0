import { approach, duration } from './flight';

export const approachStart = 5.6;
export const entry = 8;
export const endTime = 15;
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
  {
    name: 'Yakshagana',
    place: 'Coastal Karnataka',
    description: 'A Yakshagana dancer stamps the water inside a circle of fire.',
    time: endTime,
  },
];

export function chapterAt(time: number) {
  return time < 3.65 ? 0 : time < 9.05 ? 1 : 2;
}

export function advance(time: number, target: number, dt: number) {
  // Bound the rate on a large wheel fling so even a jump to End crosses the clouds.
  const inside =
    ease(time, approachStart - 0.6, approachStart + 0.6) *
    (1 - ease(time, duration - 0.6, duration + 0.6));
  const limit = dt * (7.5 - 3.9 * inside);
  return time + Math.min(limit, Math.max(-limit, approach(time, target, dt) - time));
}

function ease(t: number, a: number, b: number) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

// Descend inside the clearing clouds. The closing shot keeps the crown,
// sweeping hands and waterline in the frame, including on narrow phones.
export function aerial(time: number, aspect: number) {
  const u = ease(time, entry, endTime);
  const height = 390 + 3350 * (1 - u) ** 2;
  const angle = -0.19 * (1 - u) + 0.095 * Math.sin(2 * Math.PI * u);
  const distance = 4200 + 840 * (1 - u);
  const portrait = 1 - ease(aspect, 0.52, 1.1);
  const frame = Math.max(1000, 750 / aspect);
  return {
    x: distance * Math.sin(angle),
    y: height,
    z: distance * Math.cos(angle),
    aimY: 210 + 119 * u - 33 * portrait,
    aspect,
    fov: (2 * Math.atan(frame / 8400) * 180) / Math.PI + 9 * (1 - u),
  };
}
