import { describe, expect, it } from 'vitest';
import { duration, flight } from './flight';
import { cloudPath } from './cloudPath';
import {
  approachStart,
  advance,
  aerial,
  chapterAt,
  chapters,
  entry,
  endTime,
  firstStage,
  followPath,
} from './journey';

describe('Earth to Yakshagana and Bharatanatyam', () => {
  it('damps a mid-flight reversal, limits long stalls and honors direct seeking', () => {
    const follow = followPath();
    let time = 0;
    for (let i = 0; i < 60; i++) time = follow(endTime, 1 / 60);
    const reverse = follow(0, 1 / 60);
    expect(reverse).toBeGreaterThan(time);
    expect(reverse - time).toBeLessThan(0.1);
    let back = reverse;
    for (let i = 0; i < 10; i++) back = follow(0, 1 / 60);
    expect(back).toBeLessThan(reverse);
    expect(Math.abs(follow(0, 2) - back)).toBeLessThanOrEqual(0.375);
    expect(follow(13, 0, true)).toBe(13);
    expect(follow(13, 1 / 60)).toBe(13);
  });
  it('follows the same path on 30, 60 and 120 Hz displays', () => {
    const sample = (fps: number) => {
      const follow = followPath();
      let time = 0;
      for (let i = 0; i < fps * 2; i++) time = follow(endTime, 1 / fps);
      return time;
    };
    expect(sample(30)).toBeCloseTo(sample(60), 6);
    expect(sample(120)).toBeCloseTo(sample(60), 6);
  });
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
    expect(chapters.map((c) => c.name)).toEqual(['Earth', 'India', 'Yakshagana', 'Bharatanatyam']);
    chapters.forEach((stop, i) => expect(chapterAt(stop.time)).toBe(i));
    for (const target of [endTime, 0]) {
      let time = endTime - target;
      let overlap = 0;
      for (let i = 0; i < 600 && time !== target; i++) {
        time = advance(time, target, 1 / 60);
        if (time > entry && time < duration) overlap++;
      }
      expect(time).toBeCloseTo(target);
      expect(overlap).toBeGreaterThan(23);
    }
  });
  it.each([0.46, 1, 1.78, 2.4])(
    'holds the shot and transfers the silhouette between matched poses at aspect %s',
    (aspect) => {
      const start = aerial(firstStage, aspect);
      let prev = start;
      expect(start.blaze).toBe(0);
      expect(start.change).toBe(0);
      expect(start.match).toBe(0);
      for (let i = 1; i <= (endTime - firstStage) * 60; i++) {
        const v = aerial(firstStage + i / 60, aspect);
        for (const key of ['x', 'y', 'z', 'aimX', 'aimY', 'fov'] as const)
          expect(v[key]).toBe(start[key]);
        expect(v.change).toBeCloseTo(i / ((endTime - firstStage) * 60), 6);
        if (v.change >= 0.29 && v.change <= 0.81) expect(v.match).toBe(1);
        if (v.change >= 0.09 && v.change <= 0.91) expect(v.blaze).toBe(1);
        expect(Math.abs(v.blaze - prev.blaze)).toBeLessThan(0.05);
        expect(v.reveal).toBeGreaterThanOrEqual(prev.reveal);
        prev = v;
      }
      expect(prev.change).toBe(1);
      expect(prev.match).toBe(0);
      expect(prev.blaze).toBe(0);
    },
  );
  it.each([0.46, 1, 1.78, 2.4])(
    'descends to the performance without clipping the crown or hands at aspect %s',
    (aspect) => {
      let prev = aerial(entry, aspect);
      for (let i = 1; i <= (firstStage - entry) * 60; i++) {
        const v = aerial(entry + i / 60, aspect);
        expect(v.x).toBe(v.aimX);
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
