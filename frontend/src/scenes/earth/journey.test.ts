import { describe, expect, it } from 'vitest';
import { duration, flight } from './flight';
import { advance, aerial, chapterAt, chapters, entry, endTime } from './journey';

describe('Earth to Hampi', () => {
  it('locks onto Karnataka before the cloud cover becomes opaque', () => {
    const view = flight(entry, 1.6);
    expect((view.latitude * 180) / Math.PI).toBeCloseTo(15.335, 3);
    expect((view.longitude * 180) / Math.PI).toBeCloseTo(76.46, 3);
    expect(view.rotationWeight).toBe(0);
    expect(chapterAt(duration)).toBe(2);
  });
  it('can reach each chapter in either direction without skipping the cloud passage', () => {
    chapters.forEach((stop, i) => expect(chapterAt(stop.time)).toBe(i));
    for (const target of [endTime, 0]) {
      let time = endTime - target;
      let overlap = 0;
      for (let i = 0; i < 300 && time !== target; i++) {
        time = advance(time, target, 1 / 60);
        if (time > entry && time < duration) overlap++;
      }
      expect(time).toBeCloseTo(target);
      expect(overlap).toBeGreaterThan(12);
    }
  });
  it.each([0.46, 1, 1.78, 2.4])(
    'keeps the drone above the monuments and angled down at aspect %s',
    (aspect) => {
      let prev = aerial(entry, aspect);
      for (let i = 1; i <= (endTime - entry) * 60; i++) {
        const v = aerial(entry + i / 60, aspect);
        const offset = Math.hypot(v.x - v.aimX, v.z - v.aimZ);
        expect(offset).toBeGreaterThan(0);
        expect(Math.atan2(v.y - v.aimY, offset)).toBeGreaterThan(Math.PI / 3.1);
        expect(v.y).toBeGreaterThan(26);
        expect(Math.hypot(v.x - prev.x, v.y - prev.y, v.z - prev.z)).toBeLessThan(2);
        prev = v;
      }
      expect(prev.aimX).toBeCloseTo(164);
      expect(aerial(duration, aspect).y).toBeGreaterThan(aerial(12.3, aspect).y);
    },
  );
});
