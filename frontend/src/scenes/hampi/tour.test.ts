import { describe, expect, it } from 'vitest';
import { lastStop, stopAt, tourPosition, viewpoint } from './tour';
describe('Hampi tour', () => {
  it('handles overscroll, reverse and collapsed layouts', () => {
    expect([-30, 0, 300, 600, 900, 1000, 600, 0].map((v) => tourPosition(v, 900))).toEqual([
      0,
      0,
      1 / 3,
      2 / 3,
      1,
      1,
      2 / 3,
      0,
    ]);
    expect(tourPosition(120, 0)).toBe(0);
    expect(stopAt(0.4)).toBe(0);
    expect(stopAt(1.4)).toBe(1);
  });
  it.each([0.46, 1, 1.78, 2.4])(
    'keeps the camera above ground with a continuous path at aspect %s',
    (aspect) => {
      let prev = viewpoint(0, aspect);
      for (let step = 1; step <= lastStop * 100; step++) {
        const v = viewpoint(step / 100, aspect);
        expect(v.y).toBeGreaterThan(3);
        expect(v.z).toBeGreaterThan(v.aimZ);
        expect(Math.hypot(v.x - prev.x, v.y - prev.y, v.z - prev.z)).toBeLessThan(2);
        prev = v;
      }
      expect(prev.aimX).toBe(0);
    },
  );
});
