import {
  Color,
  InstancedMesh,
  Matrix4,
  ShaderMaterial,
  SphereGeometry,
  type Object3D,
} from 'three';
import type { costume } from './costume';

// One batch per moving joint. A small reflective lobe keeps the metal
// distinct from the painted threads, even when a bead is only a pixel wide.
type Bead = [number, number, number, number, number?, 'ruby'?];
export function ornaments(rig: ReturnType<typeof costume>, clock: { value: number }) {
  const geometry = new SphereGeometry(1, 10, 7);
  const metal = new ShaderMaterial({
    uniforms: { clock },
    vertexShader: `
      varying vec3 n;
      varying float seed;
      varying vec3 tint;
      void main(){
        n=normalMatrix*mat3(instanceMatrix)*normal;
        seed=float(gl_InstanceID);
        tint=instanceColor;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float clock;
      varying vec3 tint;
      varying vec3 n;
      varying float seed;
      void main(){
        vec3 N=normalize(n);
        float flicker=.5+.5*sin(clock*6.+seed*.54);
        vec3 L=normalize(vec3(.5+.24*sin(clock*2.),-.67,.63));
        float shade=.5+.5*dot(L,N);
        float glint=pow(max(0.,dot(N,normalize(vec3(-.26,.37,1.)))),14.);
        vec3 c=mix(vec3(.35,.072,.01),vec3(1.,.66,.14),shade*shade);
        c+=vec3(1.,.77,.28)*pow(shade,9.)*(.3+.5*flicker);
        c*=tint;
        c+=vec3(1.,.95,.79)*glint*(.62+.65*flicker);
        gl_FragColor=vec4(c,1.);
      }`,
  });
  function attach(parent: Object3D, beads: Bead[]) {
    const mesh = new InstancedMesh(geometry, metal, beads.length);
    const matrix = new Matrix4();
    const ruby = new Color(0.92, 0.044, 0.15);
    const gold = new Color(1, 1, 1);
    beads.forEach(([x, y, z, r, h, stone], i) => {
      matrix.makeScale(r, h ?? r, r).setPosition(x, y, z);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, stone === 'ruby' ? ruby : gold);
    });
    parent.add(mesh);
  }
  const crown: Bead[] = [
    [-26, 279, -27, 3, 6],
    [-26, 270, -25, 5],
    [-26, 260, -24, 6, 4],
  ];
  for (let i = 0; i < 39; i++) {
    const angle = (i / 38 - 0.5) * 3.75;
    crown.push([-12 + 58 * Math.sin(angle), 79 + 61 * Math.cos(angle), 9, 2.25]);
  }
  for (let i = 0; i < 18; i++) {
    const y = 151 + i * 5.8;
    crown.push([
      -15 - (y - 151) * 0.11,
      y,
      Math.max(-19, 10 - (y - 151) * 0.32),
      i % 3 === 0 ? 4 : 2,
    ]);
  }
  // A border of round finials follows the two sides of the fan.
  const edge = [
    [-96, 6],
    [-120, 58],
    [-125, 93],
    [-118, 126],
    [-83, 180],
    [-40, 233],
    [-27, 247],
    [-11, 238],
    [54, 179],
    [83, 139],
    [90, 104],
    [84, 67],
    [60, 38],
  ];
  for (let i = 1; i < edge.length; i++) {
    const [ax, ay] = edge[i - 1]!,
      [bx, by] = edge[i]!;
    const count = Math.round(Math.hypot(bx! - ax!, by! - ay!) / 12);
    for (let j = 0; j < count; j++)
      crown.push([ax! + ((bx! - ax!) * j) / count, ay! + ((by! - ay!) * j) / count, -6, 2.65]);
  }
  // Set the stones into individual gold bezels above the brow. Keep them
  // in the same instanced draw as the finials to follow every head tilt.
  for (let i = -4; i <= 4; i++) {
    const angle = i * 0.265;
    const x = -12 + 50 * Math.sin(angle),
      y = 79 + 54 * Math.cos(angle);
    crown.push([x, y, 32, 3.8], [x, y, 35, 2.4, 2.7, 'ruby']);
  }
  attach(rig.head, crown);
  const collar: Bead[] = [];
  for (let i = 0; i < 32; i++) {
    const a = (i * 2 * Math.PI) / 32;
    collar.push([11 + 26 * Math.sin(a), 86 + 27 * Math.cos(a), 68, 2.4]);
  }
  for (let i = 0; i < 27; i++) {
    const a = (i - 13) / 13;
    collar.push([9 + a * 49, 51 + 69 * a * a + 12 * a, 68 - 13 * a * a, 3.5]);
  }
  collar.push([11, 86, 74, 9], [11, 86, 80, 6, 6, 'ruby']);
  attach(rig.chest, collar);
  for (const node of rig.root.children) {
    if (node.name !== 'ankle') continue;
    const bells: Bead[] = [];
    for (let j = 0; j < 20; j++) {
      const a = (j * Math.PI) / 10;
      bells.push([26 * Math.sin(a), 12, 26 * Math.cos(a), 3.3]);
      bells.push([25 * Math.sin(a + 0.16), 4, 25 * Math.cos(a + 0.16), 4, 5]);
    }
    attach(node, bells);
  }
  for (const hand of [rig.wristL, rig.wristR]) {
    const cuff: Bead[] = [];
    const side = hand === rig.wristL ? -1 : 1;
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8;
      const y = Math.cos(a) * 14;
      cuff.push([0.32 * y - side * 3, y, 14 * Math.sin(a), 2.65]);
    }
    attach(hand, cuff);
  }
}
