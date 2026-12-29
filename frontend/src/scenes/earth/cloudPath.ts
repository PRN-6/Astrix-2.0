import { duration } from './flight';
import { approachStart, entry } from './journey';

function smooth(a: number, b: number, t: number) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}

// Depth is in cloud-bank units. Cross the dense core before switching
// backgrounds, then leave the last broken layer just above the performance.
export function cloudPath(time: number) {
  const u = Math.max(0, Math.min(1, (time - approachStart) / (duration - approachStart)));
  return {
    depth: -1.45 + 4.05 * u + 0.13 * Math.sin(Math.PI * u) + 0.13 * Math.sin(2 * Math.PI * u),
    coverage: smooth(approachStart, 6.75, time) * (1 - smooth(9.55, duration, time)),
    warmth: smooth(entry - 0.02, 9.7, time),
    mist: smooth(7.35, entry, time) * (1 - smooth(entry, 8.88, time)),
  };
}
