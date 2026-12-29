import { describe, expect, it } from 'vitest';
import { duration, flight } from './flight';
import { cloudPath } from './cloudPath';
import { approachStart, advance, aerial, chapterAt, chapters, entry, endTime } from './journey';

describe('Earth to Yakshagana', () => {
  it('traverses the cloud bank continuously and clears it before the drone arcs', () => {
    const first = cloudPath(approachStart);
    expect(first.coverage).toBe(0);
    expect(first.depth).toBeLessThan(0);
    let prev = first;
    for (let frame = 1; frame <= 264; frame++) {
      const p = cloudPath(approachStart + frame / 60);
      expect(p.depth).toBeGreaterThan(prev.depth);
      expect(p.depth - prev.depth).toBeLessThan(0.025);
      expect(Math.abs(p.mist - prev.mist)).toBeLessThan(0.05);
      expect(p.warmth).toBeGreaterThanOrEqual(prev.warmth);
      prev = p;
    }
    expect(cloudPath(entry)).toMatchObject({ coverage: 1, mist: 1 });
    expect(cloudPath(duration)).toMatchObject({ coverage: 0, mist: 0, warmth: 1 });
    expect(cloudPath(duration).depth).toBeCloseTo(2.6);
  });
  it('locks onto Karnataka before the cloud cover becomes opaque', () => {
    const view = flight(entry, 1.6);
    expect((view.latitude * 180) / Math.PI).toBeCloseTo(12.87, 3);
    expect((view.longitude * 180) / Math.PI).toBeCloseTo(74.88, 3);
    expect(view.rotationWeight).toBe(0);
    expect(chapterAt(duration)).toBe(2);
  });
  it('can reach each chapter in either direction without skipping the cloud passage', () => {
    expect(chapters.map((c) => c.name)).toEqual(['Earth', 'India', 'Yakshagana']);
    chapters.forEach((stop, i) => expect(chapterAt(stop.time)).toBe(i));
    for (const target of [endTime, 0]) {
      let time = endTime - target;
      let overlap = 0;
      for (let i = 0; i < 300 && time !== target; i++) {
        time = advance(time, target, 1 / 60);
        if (time > entry && time < duration) overlap++;
      }
      expect(time).toBeCloseTo(target);
      expect(overlap).toBeGreaterThan(23);
    }
  });
  it.each([0.46, 1, 1.78, 2.4])(
    'descends to the performance without clipping the crown or hands at aspect %s',
    (aspect) => {
      let prev = aerial(entry, aspect);
      for (let i = 1; i <= (endTime - entry) * 60; i++) {
        const v = aerial(entry + i / 60, aspect);
        expect(v.y).toBeLessThanOrEqual(prev.y);
        expect(Math.hypot(v.x - prev.x, v.y - prev.y, v.z - prev.z)).toBeLessThan(25);
        const depth = Math.hypot(v.x, v.z);
        const halfHeight = Math.tan((v.fov * Math.PI) / 360) * depth;
        expect(halfHeight * aspect).toBeGreaterThan(338);
        expect(v.aimY + halfHeight).toBeGreaterThan(780);
        expect(v.aimY - halfHeight).toBeLessThan(0);
        prev = v;
      }
      expect(prev.x).toBeCloseTo(0);
      expect(prev.y).toBeCloseTo(390);
      expect(prev.z).toBeCloseTo(4200);
      expect(aerial(duration, aspect).y).toBeGreaterThan(aerial(12.3, aspect).y);
    },
  );
});
