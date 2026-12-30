import { Texture, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { dancer } from './dancer';
import { hem, silkFan } from './fan';

it('moves the articulated dancer through a continuous 7.4-second phrase', () => {
  const rig = dancer(new Texture(), { value: 0 });
  function pose(time: number) {
    rig.pose(time);
    rig.root.updateMatrixWorld(true);
    const transforms: number[] = [];
    rig.root.traverse((node) => transforms.push(...node.matrixWorld.elements));
    return transforms;
  }
  const start = pose(0);
  expect(pose(1.85)).not.toEqual(start);
  const end = pose(7.4);
  end.forEach((value, i) => expect(value).toBeCloseTo(start[i]!, 4));
});
it('blends through the wrists, elbows and ankles and keeps the front foot planted', () => {
  const { mesh, root, pose } = dancer(new Texture(), { value: 0 });
  const { skinIndex, skinWeight, position } = mesh.geometry.attributes;
  const bindings = new Set<number>();
  let toe = 0;
  for (let i = 0; i < position!.count; i++) {
    if (skinWeight!.getY(i) > 0.15 && skinWeight!.getY(i) < 0.85) bindings.add(skinIndex!.getY(i));
    if (position!.getX(i) > 70 && position!.getY(i) < position!.getY(toe)) toe = i;
  }
  expect(bindings.size).toBeGreaterThanOrEqual(10);
  const point = new Vector3();
  for (let i = 0; i < 48; i++) {
    pose((i * 7.4) / 48);
    root.updateMatrixWorld(true);
    mesh.getVertexPosition(toe, point).applyMatrix4(mesh.matrixWorld);
    expect(point.y).toBeLessThan(0);
    expect(point.y).toBeGreaterThan(-12);
  }
});
it('keeps the trim on a single continuous hem without a dropped center panel', () => {
  const { fan } = silkFan(new Texture());
  const { position, uv } = fan.geometry.attributes;
  let count = 0,
    previousX = -Infinity;
  for (let i = 0; i < position!.count; i++) {
    if (uv!.getY(i) !== 1) continue;
    const [x, y] = hem(uv!.getX(i));
    expect(position!.getX(i) + 271).toBeCloseTo(x, 3);
    expect(position!.getY(i)).toBeCloseTo(338 - y, 3);
    expect(x).toBeGreaterThan(previousX);
    expect(y).toBeLessThan(645);
    previousX = x;
    count++;
  }
  expect(count).toBeGreaterThan(100);
});

it('keeps the jaw, collar and belt on the same connected relief surface', () => {
  const { mesh } = dancer(new Texture(), { value: 0 });
  const { position } = mesh.geometry.attributes;
  const triangles = mesh.geometry.getIndex()!;
  const neighbours = new Map<number, number[]>();
  for (let i = 0; i < triangles.count; i++) {
    const from = triangles.getX(i);
    const to = triangles.getX(i % 3 === 2 ? i - 2 : i + 1);
    const edges = neighbours.get(from) ?? [];
    edges.push(to);
    neighbours.set(from, edges);
  }
  const connected = new Set([0]);
  for (const index of connected) {
    for (const n of neighbours.get(index) ?? []) connected.add(n);
  }
  const points = [...connected].map((i) => new Vector3().fromBufferAttribute(position!, i));
  for (const [x, y] of [
    [333, 92],
    [315, 145],
    [306, 161],
    [269, 313],
  ] as const) {
    expect(points.some((p) => Math.hypot(p.x + 326 - x, 701 - p.y - y) < 6)).toBe(true);
  }
  expect(points.some((p) => p.z > 15)).toBe(true);
});

it('keeps both soles in contact during the change and the full weight shift', () => {
  const { mesh, root, pose } = dancer(new Texture(), { value: 0 });
  const { position } = mesh.geometry.attributes;
  const soles: number[] = [];
  for (let i = 0; i < position!.count; i++) {
    if (position!.getY(i) <= 0.01) soles.push(i);
  }
  const point = new Vector3();
  for (const match of [0, 0.5, 1]) {
    for (let i = 0; i < 24; i++) {
      pose((i * 7.4) / 24, match);
      root.updateMatrixWorld(true);
      let left = Infinity,
        right = Infinity;
      for (const index of soles) {
        mesh.getVertexPosition(index, point).applyMatrix4(mesh.matrixWorld);
        if (position!.getX(index) < 0) left = Math.min(left, point.y);
        else right = Math.min(right, point.y);
      }
      for (const contact of [left, right]) {
        expect(contact).toBeLessThan(0);
        expect(contact).toBeGreaterThan(-7);
      }
    }
  }
});
