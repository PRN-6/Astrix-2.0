import { describe, expect, it } from 'vitest';
import { approach, destination, duration, flight, scrollTime, spinAngle } from './flight';

describe('orbital camera', () => {
  it('keeps rotating after a long idle and holds still with reduced motion', () => {
    const angle = spinAngle(0, 1, 1, 3600);
    const step = spinAngle(angle, 1, 1, 1);
    expect(step - angle).toBeCloseTo((0.62 * Math.PI) / 180, 8);
    expect(spinAngle(angle, 1, 1, 0)).toBeCloseTo(angle, 8);
    expect(spinAngle(spinAngle(angle, 1, 1, 0.5), 1, 1, 0.5)).toBeCloseTo(step, 8);
  });
  it('takes the shortest turn back to India and leaves the descent locked', () => {
    const angle = spinAngle(0, 1, 1, 550);
    expect(angle).toBeLessThan(0);
    expect(spinAngle(angle, 1, 0.5, 0)).toBeCloseTo(angle / 2);
    for (const t of [4.6, 5.2, 7, 8, 10]) {
      expect(spinAngle(angle, 0.5, flight(t, 1.6).rotationWeight, 1 / 60)).toBe(0);
    }
  });
  it('scrubs in either direction, including overscroll and zero scroll range', () => {
    expect([-15, 0, 250, 500, 510, 100, 0].map((y) => scrollTime(y, 500))).toEqual([
      0, 0, 5, 10, 10, 2, 0,
    ]);
    expect(scrollTime(1, 0)).toBe(0);
  });
  it('approaches without overshooting and is consistent between frame rates', () => {
    expect(approach(10, 0, 1)).toBeGreaterThan(0);
    expect(approach(0, 10, 1)).toBeLessThan(10);
    expect(approach(approach(0, 10, 1 / 60), 10, 1 / 60)).toBeCloseTo(approach(0, 10, 1 / 30));
    expect(approach(0.00001, 0, 1 / 30)).toBe(0);
  });
  it.each([0.46, 1, 1.78, 2.4])('descends smoothly at aspect ratio %s', (aspect) => {
    let previous = flight(0, aspect);
    expect(previous.altitude).toBe(7800);
    for (let frame = 1; frame <= duration * 60; frame++) {
      const current = flight(frame / 60, aspect);
      expect(current.altitude).toBeLessThan(previous.altitude);
      expect(current.distance).toBeGreaterThan(1);
      expect(current.radius).toBeGreaterThan(0);
      expect(Math.abs(current.longitude - previous.longitude)).toBeLessThan(0.01);
      previous = current;
    }
    expect(previous.altitude).toBeCloseTo(160);
    expect((previous.latitude * 180) / Math.PI).toBeCloseTo(destination.latitude);
    expect((previous.longitude * 180) / Math.PI).toBeCloseTo(destination.longitude);
  });
  it('frames India before locking the optical axis onto Karnataka through the clouds', () => {
    const india = flight(4.6, 1.6);
    expect((india.latitude * 180) / Math.PI).toBeCloseTo(20);
    expect((india.longitude * 180) / Math.PI).toBeCloseTo(78);
    for (const t of [4.6, 6, 7.5, 8, 9, 10]) {
      const view = flight(t, 1.6);
      expect(view.rotationWeight).toBe(0);
      expect(view.horizon + view.radius).toBeCloseTo(0.5);
      if (t >= 7.5) expect(view.longitude).toBeCloseTo(flight(10, 1.6).longitude);
    }
  });
});
