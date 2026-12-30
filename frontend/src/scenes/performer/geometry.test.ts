import { Mesh, Texture, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { costume } from '../yakshagana/costume';
import { choreography, stepTime } from '../yakshagana/dance';
import { faceRelief } from './face';

it.each([
  [825, 261, -0.105],
  [350, 112, 0.27],
])('models the nose and eye sockets at portrait x=%i', (x, y, slope) => {
  const depth = faceRelief(x, y, slope);
  expect(depth(x, y)).toBeGreaterThan(10);
  expect(depth(x - 16, y - 12 - 16 * slope)).toBeLessThan(0);
  expect(depth(x + 60, y + 60)).toBeCloseTo(0);
});

it('keeps the palms rounded and centered at the moving wrists', () => {
  const rig = costume(new Texture(), { value: 0 });
  for (const wrist of [rig.wristL, rig.wristR]) {
    const hand = wrist.getObjectByName('palm');
    if (!(hand instanceof Mesh)) throw new Error('Missing hand');
    hand.geometry.computeBoundingBox();
    const box = hand.geometry.boundingBox;
    expect(box.containsPoint(new Vector3())).toBe(true);
    expect(box.max.z - box.min.z).toBeGreaterThan(14);
  }
});

it('submerges only the sole of a planted foot while the other clears the water', () => {
  const rig = costume(new Texture(), { value: 0 });
  const pose = choreography(rig);
  const ankles = rig.root.children.filter((n) => n.name === 'ankle');
  for (const time of [0, stepTime]) {
    pose(time);
    rig.root.updateMatrixWorld(true);
    const bases = ankles.map((ankle) => {
      if (!(ankle instanceof Mesh)) throw new Error('Missing foot');
      const v = new Vector3();
      const positions = ankle.geometry.getAttribute('position');
      let low = Infinity;
      for (let i = 0; i < positions.count; i++) {
        v.fromBufferAttribute(positions, i).applyMatrix4(ankle.matrixWorld);
        low = Math.min(low, v.y);
      }
      return low;
    });
    expect(Math.min(...bases)).toBeCloseTo(-3);
    expect(Math.max(...bases)).toBeGreaterThan(80);
  }
});
