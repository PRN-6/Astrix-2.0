export const duration = 10;
export const earthRadius = 6371;

export function scrollTime(offset: number, range: number) {
  return range > 0 ? duration * Math.min(1, Math.max(0, offset / range)) : 0;
}

export function approach(time: number, target: number, delta: number) {
  if (Math.abs(time - target) < 0.0001) return target;
  return time + (target - time) * -Math.expm1(-8 * Math.min(delta, 0.08));
}

function smooth(start: number, end: number, value: number) {
  const u = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return u * u * (3 - 2 * u);
}

export const destination = { latitude: 15.335, longitude: 76.46, altitude: 160 };
const rad = Math.PI / 180;

// Keep spinning during a pause. As the camera closes in, give back the
// remaining angle along the shortest arc, regardless of the number of laps.
export function spinAngle(angle: number, previousWeight: number, weight: number, dt: number) {
  if (weight === 0) return 0;
  const remaining = weight < previousWeight ? weight / previousWeight : 1;
  const next = angle * remaining + 0.62 * rad * dt * weight;
  return Math.atan2(Math.sin(next), Math.cos(next));
}

export function flight(time: number, aspect: number) {
  const t = time / duration;
  const orbit = smooth(0, 0.46, t);
  const tilt = smooth(0.08, 0.45, t);
  const aim = smooth(0.46, 0.71, t);
  const wide = smooth(0.48, 1.65, aspect);
  // Widen the lens to frame the subcontinent, then push in on the Tungabhadra valley.
  const altitude = 7800 * Math.pow(destination.altitude / 7800, Math.pow(t, 2.55));
  const distance = 1 + altitude / earthRadius;
  const startFocal = (0.81 + 0.45 * wide) * Math.sqrt((1 + 7800 / earthRadius) ** 2 - 1);
  const focal = startFocal * (1 - tilt) + (0.69 + 0.51 * wide) * tilt + 0.17 * aim;
  const radius = focal / Math.sqrt(distance ** 2 - 1);
  const horizon = 0.36 * (1 - tilt) + (0.5 - radius) * tilt;
  return {
    altitude,
    distance,
    radius,
    horizon,
    latitude: 0.29 * (1 - orbit) + rad * (20 * orbit + (destination.latitude - 20) * aim),
    longitude: 0.21 * (1 - orbit) + rad * (78 * orbit + (destination.longitude - 78) * aim),
    roll: -0.22 * (1 - orbit) + 0.16 * smooth(0.55, 1, t),
    sunAngle: -0.31 * Math.min(1, aspect / 1.4) - 0.81 * tilt,
    sunrise: 0.004 + 0.39 * tilt,
    rotationWeight: 1 - orbit,
  };
}
