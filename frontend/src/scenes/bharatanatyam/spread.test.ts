import { describe, expect, it } from 'vitest';
import { ignitionTime, spreadMap } from './spread';

describe('costume fire', () => {
  it('ignites across the skirt and sash instead of sweeping rows in order', () => {
    const left = ignitionTime(-150, 148);
    const middle = ignitionTime(-24, 148);
    expect(left).toBeLessThan(0.21);
    expect(ignitionTime(37, 305)).toBeLessThan(middle);
    expect(ignitionTime(65, 148)).toBeLessThan(middle);
    expect(middle - left).toBeGreaterThan(0.2);
    expect(ignitionTime(37, 355)).toBeLessThan(ignitionTime(37, 255));
  });

  it('lets separate sleeve and crown fires converge on the last pose', () => {
    const face = ignitionTime(-37, 521);
    expect(ignitionTime(-216, 457)).toBeLessThan(0.55);
    expect(ignitionTime(222, 406)).toBeLessThan(0.55);
    expect(ignitionTime(-37, 750)).toBeLessThan(ignitionTime(-37, 620));
    expect(ignitionTime(-37, 620)).toBeLessThan(face);
    expect(face).toBeGreaterThan(0.8);
    expect(face).toBeLessThan(0.9);
  });

  it('bakes the same field at the stage coordinates for both scroll directions', () => {
    const texture = spreadMap();
    const { data, width } = texture.image;
    if (!data) throw new Error('Missing ignition times');
    for (const [x, y] of [
      [-150, 150],
      [38, 306],
      [-38, 522],
      [222, 406],
    ] as const) {
      const index = ((y + 78) / 4) * width + (x + 382) / 4;
      expect(data[index]! / 255).toBeCloseTo(ignitionTime(x, y), 2);
    }
    texture.dispose();
  });
});
