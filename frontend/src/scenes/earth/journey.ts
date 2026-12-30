import { approach, duration } from './flight';

export const approachStart = 5.6;
export const entry = 8;
export const firstStage = 15;
export const endTime = 21;
const changeover = (firstStage + endTime) / 2;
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
    time: firstStage,
  },
  {
    name: 'Bharatanatyam',
    place: 'Tamil Nadu',
    description:
      'A Bharatanatyam dancer in red and gold silk emerges from the flames in the same circle of water.',
    time: endTime,
  },
];

export function chapterAt(time: number) {
  return time < 3.65 ? 0 : time < 9.05 ? 1 : time < changeover ? 2 : 3;
}

export function advance(time: number, target: number, dt: number) {
  // Bound the rate on a large wheel fling so even a jump to End crosses the clouds.
  const inside =
    ease(time, approachStart - 0.6, approachStart + 0.6) *
    (1 - ease(time, duration - 0.6, duration + 0.6));
  const limit = dt * (7.5 - 3.9 * inside - 5.15 * ease(time, firstStage - 0.65, firstStage + 0.35));
  return time + Math.min(limit, Math.max(-limit, approach(time, target, dt) - time));
}

// Keep the rate-limited path separate from the lens. A reversal then
// decelerates the camera before it travels in the opposite direction.
export function followPath() {
  let path = 0;
  let lens = 0;
  return (goal: number, dt: number, direct = false) => {
    if (direct) {
      path = lens = goal;
      return lens;
    }
    const steps = Math.ceil(Math.min(dt, 0.05) * 120);
    const step = steps ? Math.min(dt, 0.05) / steps : 0;
    for (let i = 0; i < steps; i++) {
      path = advance(path, goal, step);
      lens += (path - lens) * -Math.expm1(-19 * step);
    }
    if (path === goal && Math.abs(lens - goal) < 0.0001) lens = goal;
    return lens;
  };
}

function ease(t: number, a: number, b: number) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

// Descend inside the clearing clouds. The closing shot keeps the crown,
// sweeping hands and waterline in the frame, including on narrow phones.
export function aerial(time: number, aspect: number) {
  const u = ease(time, entry, firstStage);
  const progress = (time - firstStage) / (endTime - firstStage);
  const reveal = ease(progress, 0, 1);
  // Settle the stance as the first skirt patches catch. Resume the next
  // step after the separate fires meet on the crown.
  const match = ease(progress, 0, 0.29) * (1 - ease(progress, 0.815, 1));
  const change = Math.max(0, Math.min(1, progress));
  const blaze = ease(change, 0, 0.09) * (1 - ease(change, 0.91, 1));
  const portrait = 1 - ease(aspect, 0.52, 1.1);
  const frame = Math.max(1000, 810 / aspect);
  return {
    x: 0,
    y: 390 + 3350 * (1 - u) ** 2,
    z: 4200 + 840 * (1 - u),
    aimX: 0,
    aimY: 210 + 119 * u - 33 * portrait,
    reveal,
    blaze,
    match,
    change,
    aspect,
    fov: (2 * Math.atan(frame / 8400) * 180) / Math.PI + 9 * (1 - u),
  };
}
