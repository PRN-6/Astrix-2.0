import { describe, expect, it } from 'vitest';
import { Texture, Vector3 } from 'three';
import { costume } from './costume';
import { choreography, rhythm, stepTime } from './dance';

describe('Yakshagana footwork', () => {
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
