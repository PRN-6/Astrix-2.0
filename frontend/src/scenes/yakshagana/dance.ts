import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  Vector3,
  ShaderMaterial,
} from 'three';
import type { costume } from './costume';

// Cross sections down the leg. Width, depth and the source swatch on the
// embroidered trousers, ankle bells and foot are independent of bone length.
type Section = [number, number, number, number, number, number];
// Round each bend in the cloth while keeping the embroidery attached
// to the same cross sections. Hold the first and last rings at the seams.
function soften(rows: Section[]) {
  const rounded: Section[] = [rows[0]!];
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1]!,
      b = rows[i]!;
    for (const t of [0.25, 0.75]) {
      const mix = (j: number) => a[j]! * (1 - t) + b[j]! * t;
      rounded.push([mix(0), mix(1), mix(2), mix(3), mix(4), mix(5)]);
    }
  }
  rounded.push(rows[rows.length - 1]!);
  return rounded;
}
function garment(parent: Group, material: ShaderMaterial, rows: Section[]) {
  const p: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  if (material.defines.TROUSERS) rows = soften(soften(rows));
  const segments = material.defines.TROUSERS ? 96 : 36;
  for (const [row, [t, rx, rz, l, r, y]] of rows.entries()) {
    for (let j = 0; j <= segments; j++) {
      const a = (2 * Math.PI * j) / segments;
      const x = Math.sin(a);
      p.push(rx * x, -t, rz * Math.cos(a));
      uv.push((l + (r - l) * (0.5 + 0.5 * x)) / 1672, 1 - y / 941);
      if (j && row) {
        const k = row * (segments + 1) + j;
        idx.push(k - segments - 2, k - 1, k, k, k - segments - 1, k - segments - 2);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new Mesh(g, material);
  parent.add(m);
  return m;
}
const down = new Vector3(0, -1, 0);
function leg(parent: Group, material: ShaderMaterial, trousers: ShaderMaterial, side: number) {
  const thigh = garment(parent, trousers, [
    [-0.18, 0, 0, 927, 952, 451],
    [0.04, 61, 60, 920, 989, 449],
    [0.49, 73, 71, 904, 990, 458],
    [0.76, 82, 76, 915, 1000, 467],
    [0.93, 81, 76, 923, 1013, 482],
    [1.08, 69, 66, 929, 1017, 494],
    [1.23, 44, 45, 932, 994, 503],
    [1.32, 0, 0, 966, 969, 509],
  ]);
  const shin = garment(parent, trousers, [
    [-0.27, 0, 0, 789, 806, 659],
    [-0.13, 62, 59, 750, 859, 657],
    [0.17, 76, 66, 751, 860, 667],
    [0.44, 71, 64, 758, 874, 678],
    [0.64, 58, 52, 761, 874, 696],
    [0.74, 47, 48, 773, 857, 710],
    [0.82, 35, 36, 799, 871, 718],
    [0.92, 19, 23, 834, 871, 725],
    [1, 15, 16, 840, 872, 731],
  ]);
  const foot = garment(parent, material, [
    [-24, 17, 18, 835, 870, 722],
    [-17, 25, 26, 833, 877, 730],
    [-7, 27, 25, 833, 880, 740],
    [3, 23, 23, 835, 880, 750],
    [11, 17, 18, 843, 875, 756],
    [28, 18, 27, 846, 881, 766],
    [39, 21, 37, 848, 882, 778],
    [44, 18, 36, 850, 882, 781],
    [45, 0, 0, 860, 861, 781],
  ]);
  foot.name = 'ankle';
  const hip = new Vector3(),
    knee = new Vector3(),
    axis = new Vector3(),
    pole = new Vector3(),
    direction = new Vector3();
  function place(mesh: Mesh, a: Vector3, b: Vector3) {
    mesh.position.copy(a);
    direction.subVectors(b, a);
    mesh.scale.y = direction.length();
    mesh.quaternion.setFromUnitVectors(down, direction.normalize());
  }
  return (waist: Group, raise: number, swing: number) => {
    hip
      .set(38 * side, -27, -26)
      .applyQuaternion(waist.quaternion)
      .add(waist.position);
    foot.position.set(side * (60 + raise * 34), 44 + raise * 151, raise * 123);
    foot.rotation.set(0.39 * raise, 0.55 * side, -side * raise * 0.57);
    // Solve the knee against the planted ankle. The pole steers the knee
    // outwards when crouching and forwards as the leg comes up.
    axis.subVectors(foot.position, hip);
    const half = axis.length() * 0.5;
    axis.normalize();
    pole.set(side * (1.1 + swing * 0.1), 0, 0.04 + raise * 1.06);
    pole.addScaledVector(axis, -axis.dot(pole)).normalize();
    knee
      .copy(hip)
      .addScaledVector(axis, half)
      .addScaledVector(pole, Math.sqrt(Math.max(0, 143 ** 2 - half ** 2)));
    thigh.scale.x = thigh.scale.z = 0.69 + 0.11 * raise;
    shin.scale.x = shin.scale.z = 0.8;
    place(thigh, hip, knee);
    place(shin, knee, foot.position);
  };
}

function ease(x: number) {
  const t = Math.min(1, Math.max(0, x));
  // Zero acceleration at both ends, including the handoff between feet.
  return t * t * t * (10 + t * (6 * t - 15));
}
export const stepTime = 2.8;
export function rhythm(time: number) {
  const beat = time / stepTime + 0.32;
  const phase = beat % 1;
  const side = beat % 2 < 1 ? 1 : -1;
  const high = ease(phase / 0.26) * (1 - ease((phase - 0.46) / 0.17));
  const tap = ease((phase - 0.66) / 0.11) * (1 - ease((phase - 0.77) / 0.11));
  const lift = high + 0.27 * tap;
  const turn = Math.sin(beat * Math.PI);
  const pulse = Math.cos(phase * 8 * Math.PI);
  return { side, phase, high, lift, turn, pulse };
}

export function choreography(rig: ReturnType<typeof costume>) {
  const { root, material, waist, chest, head, left, right, elbowL, elbowR, wristL, wristR, skirt } =
    rig;
  const trousers = new ShaderMaterial({
    defines: { TROUSERS: 1 },
    uniforms: material.uniforms,
    side: material.side,
    vertexShader: material.vertexShader,
    fragmentShader: material.fragmentShader,
  });
  const leftLeg = leg(root, material, trousers, -1),
    rightLeg = leg(root, material, trousers, 1);
  return (time: number) => {
    const { side, phase, high, lift, turn, pulse } = rhythm(time);
    const sweep = Math.cos((time / stepTime + 0.12) * Math.PI);
    const flick = Math.sin(phase * 4 * Math.PI);
    const trail = Math.sin(phase * 4 * Math.PI - 0.54);
    const breath = Math.sin((phase - 0.09) * Math.PI * 2);
    const settle = 1 - high;
    // The upper pleats follow the lifted knee. The weighted lower border
    // catches up after the hips settle, including on the second light tap.
    const previous = rhythm(time + 2 * stepTime - 0.11);
    const lag = previous.lift * previous.side - lift * side;
    rig.cloth.set(
      side < 0 ? lift : 0,
      side > 0 ? lift : 0,
      0.48 * turn + 0.83 * lag,
      0.32 * (previous.pulse - pulse) + 0.71 * (previous.lift - lift),
    );
    waist.position.set(
      -41 * side * lift - 11 * turn,
      313 + high * 20 + 7 * pulse - 14 * settle * Math.sin(phase * 4 * Math.PI),
      0,
    );
    waist.rotation.set(0.045 * settle, 0, 0.105 * side * high - 0.07);
    chest.rotation.set(0.04 * turn + 0.018 * breath, 0, 0.08 * turn - 0.035);
    head.rotation.set(0.05 * pulse, 0, -0.13 * side * high + 0.07 * turn);
    left.rotation.set(0.11 * sweep, 0.12 + 0.13 * sweep, -0.55 + 0.53 * turn + 0.19 * flick);
    right.rotation.set(-0.13 * sweep, -0.11 + 0.17 * sweep, -0.49 + 0.47 * turn - 0.18 * flick);
    elbowL.rotation.set(0, 0.31 * settle, -0.68 * settle + 0.15 * flick);
    elbowR.rotation.set(0, -0.36 * settle, 0.75 * settle - 0.16 * flick);
    wristL.rotation.set(0.11 * breath, 0.21 * trail, -0.22 + 0.31 * trail);
    wristR.rotation.set(-0.13 * breath, -0.25 * trail, 0.14 + 0.29 * trail);
    skirt.rotation.set(-0.06 * high + 0.03 * trail, 0, -0.08 * turn + 0.031 * trail);
    leftLeg(waist, side === -1 ? lift : 0, sweep);
    rightLeg(waist, side === 1 ? lift : 0, sweep);
  };
}
