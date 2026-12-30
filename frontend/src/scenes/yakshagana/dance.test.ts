import { describe, expect, it } from 'vitest';
import { Mesh, Texture, Vector3 } from 'three';
import { costume } from './costume';
import { choreography, rhythm, stepTime } from './dance';
import { ornaments } from './ornaments';

describe('Yakshagana footwork', () => {
  it('lifts the panel on the moving side and settles the hem on a continuous loop', () => {
    const rig = costume(new Texture(), { value: 0 });
    const animate = choreography(rig);
    animate(0);
    const start = rig.cloth.clone();
    expect(start.x).toBe(0);
    expect(start.y).toBe(1);
    animate(stepTime);
    expect(rig.cloth.x).toBe(1);
    expect(rig.cloth.y).toBe(0);
    animate((0.63 - 0.32) * stepTime);
    expect(rig.cloth.x + rig.cloth.y).toBeCloseTo(0);
    expect(Math.abs(rig.cloth.w)).toBeGreaterThan(0.01);
    animate(2 * stepTime);
    expect(rig.cloth.clone().sub(start).length()).toBeLessThan(0.0001);
  });
  it('preserves the face and crown through the burn in both directions', () => {
    const rig = costume(new Texture(), { value: 0 });
    const animate = choreography(rig);
    const neck = rig.head.position.clone();
    for (const match of [0, 0.25, 0.75, 1, 0.75, 0.25, 0]) {
      animate(stepTime * 0.6, match);
      expect(rig.head.position).toEqual(neck);
      expect(rig.head.scale.toArray()).toEqual([1, 1, 1]);
    }
    animate(0, 1);
    const start = rig.wristL.getWorldPosition(new Vector3());
    animate(0.5, 1);
    expect(rig.wristL.getWorldPosition(new Vector3()).distanceTo(start)).toBeGreaterThan(1);
  });
  it('plants both feet before revealing the second dancer at the waterline', () => {
    const rig = costume(new Texture(), { value: 0 });
    const animate = choreography(rig);
    const feet = rig.root.children.filter((child) => child.name === 'ankle');
    expect(feet).toHaveLength(2);
    for (const time of [0, stepTime]) {
      animate(time, 0.36);
      for (const foot of feet) {
        expect(foot.position.y).toBeCloseTo(44);
        expect(foot.position.z).toBeCloseTo(0);
      }
    }
  });
  it('keeps the toes visible beyond the instep and mirrors the arches', () => {
    const rig = costume(new Texture(), { value: 0 });
    choreography(rig)(0, 1);
    const feet = rig.root.children.filter((node) => node.name === 'ankle' && node instanceof Mesh);
    expect(feet).toHaveLength(2);
    for (const foot of feet) {
      if (!(foot instanceof Mesh)) throw new Error('Missing ankle mesh');
      const positions = foot.geometry.getAttribute('position');
      const nails = foot.geometry.getAttribute('nail');
      expect(nails.count).toBe(positions.count);
      const tips = new Set<number>();
      for (let i = 0; i < positions.count; i++) {
        if (nails.getX(i) < 0.8) continue;
        expect(positions.getZ(i)).toBeGreaterThan(45);
        expect(positions.getY(i) + foot.position.y).toBeGreaterThan(0);
        tips.add(Math.round(positions.getX(i) / 7.5));
      }
      expect(tips.size).toBe(5);
    }
  });
  it('attaches the trim to the animated joints in shared batches', () => {
    const clock = { value: 0 };
    const rig = costume(new Texture(), clock);
    const animate = choreography(rig);
    ornaments(rig, clock);
    const batches = rig.root.getObjectsByProperty('isInstancedMesh', true);
    expect(batches).toHaveLength(6);
    expect(batches.filter((batch) => batch.parent?.name === 'ankle')).toHaveLength(2);
    const cuff = batches.find((batch) => batch.parent === rig.wristR)!;
    animate(0);
    const start = cuff.getWorldPosition(new Vector3());
    animate(stepTime);
    expect(start.distanceTo(cuff.getWorldPosition(new Vector3()))).toBeGreaterThan(70);
  });
  it('alternates lifted knees, stamps and lighter taps on the water', () => {
    for (const index of [0, 1]) {
      const pose = (phase: number) => rhythm(stepTime * (index + phase - 0.32));
      expect(pose(0.42).side).toBe(index === 0 ? 1 : -1);
      expect(pose(0.42).lift).toBe(1);
      expect(pose(0.63).lift).toBeCloseTo(0);
      expect(pose(0.77).lift).toBeCloseTo(0.27);
      expect(pose(0.88).lift).toBeCloseTo(0);
    }
  });
  it('keeps an ankle planted while the arms sweep and loops without a jump', () => {
    const rig = costume(new Texture(), { value: 0 });
    const animate = choreography(rig);
    const hand = new Vector3();
    animate(0);
    const start = rig.wristL.getWorldPosition(new Vector3());
    let min = start.y,
      max = start.y;
    for (let i = 1; i <= 280; i++) {
      animate((2 * stepTime * i) / 280);
      for (const joint of [rig.root, rig.waist, rig.chest, rig.head, rig.skirt]) {
        expect(joint.rotation.y).toBe(0);
      }
      rig.wristL.getWorldPosition(hand);
      min = Math.min(min, hand.y);
      max = Math.max(max, hand.y);
      const feet = rig.root.children.filter((child) => child.name === 'ankle');
      expect(feet).toHaveLength(2);
      expect(Math.min(...feet.map((foot) => foot.position.y))).toBeCloseTo(44);
    }
    expect(max - min).toBeGreaterThan(120);
    expect(hand.distanceTo(start)).toBeLessThan(0.001);
  });
});
