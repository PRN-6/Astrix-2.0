import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  ShaderMaterial,
  ShapeGeometry,
  Shape,
  Vector3,
  type Texture,
} from 'three';

// Measurements in the supplied 1672 x 941 photograph. Each pair spans one
// elliptical cross section. The front of the section samples the original
// fabric, with the pattern continuing around the sides of the volume.
type Band = [number, number, number, number, number?];
export function costume(map: Texture, clock: { value: number }) {
  const material = new ShaderMaterial({
    side: DoubleSide,
    uniforms: { portrait: { value: map }, clock },
    vertexShader: `
     varying vec2 label;
     varying vec3 n;
     void main(){
       label=uv;
       n=normalMatrix*normal;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    fragmentShader: `
     varying vec2 label;
     varying vec3 n;
     uniform sampler2D portrait;
     uniform float clock;
     void main(){
       vec3 c=texture2D(portrait,label).rgb;
       float edge=pow(1.-abs(normalize(n).z),3.);
       float gold=smoothstep(.45,1.,c.g)*smoothstep(.75,1.,c.r);
       float glint=pow(max(0.,sin(76.*label.y+clock*4.+7.*n.x)),14.);
       c*=vec3(1.06,1.04,1.01)+.022*sin(clock*8.+n.x*3.);
       c+=vec3(1.,.54,.11)*(.17*edge+.49*gold*glint);
       gl_FragColor=vec4(c,1.);
     }`,
  });
  const root = new Group();
  const origin = new Vector3(836, 790, 0);
  function pivot(parent: Group, x: number, y: number, z = 0) {
    const bone = new Group();
    const point = new Vector3(x, y, z);
    bone.position.copy(point).sub(parent.userData.origin ?? origin);
    bone.position.y *= -1;
    bone.userData.origin = point;
    parent.add(bone);
    return bone;
  }
  function body(bone: Group, bands: Band[], depth: number, z = 0, symmetric = false) {
    const positions: number[] = [],
      tex: number[] = [],
      indices: number[] = [];
    const base: Vector3 = bone.userData.origin;
    const slices = 32;
    for (const [j, [x, y, r, b, d]] of bands.entries()) {
      for (let i = 0; i <= slices; i++) {
        const angle = (i * 2 * Math.PI) / slices;
        const a = 0.5 + 0.5 * Math.sin(angle);
        const radius = d ?? Math.hypot(r - x, b - y) * depth * 0.5;
        positions.push(
          x + (r - x) * a - base.x,
          base.y - y - (b - y) * a,
          z - base.z + radius * Math.cos(angle),
        );
        const s = symmetric ? Math.min(a, 1 - a) : a;
        tex.push((x + (r - x) * s) / 1672, 1 - (y + (b - y) * s) / 941);
        if (j && i) {
          const k = j * (slices + 1) + i;
          indices.push(k - slices - 2, k - 1, k, k, k - slices - 1, k - slices - 2);
        }
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(tex, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    bone.add(new Mesh(geometry, material));
  }
  function hand(bone: Group, points: number[]) {
    const path = new Shape();
    const base: Vector3 = bone.userData.origin;
    for (let j = 0; j < points.length; j += 2) {
      const x = points[j]! - base.x,
        y = base.y - points[j + 1]!;
      if (!j) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    const geo = new ShapeGeometry(path);
    const p = geo.getAttribute('position');
    const uv = geo.getAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      uv.setXY(i, (base.x + p.getX(i)) / 1672, 1 - (base.y - p.getY(i)) / 941);
      p.setZ(i, Math.sin(p.getX(i) * 0.04) * 4);
    }
    geo.computeVertexNormals();
    bone.add(new Mesh(geo, material));
  }

  const waist = pivot(root, 845, 458);
  const chest = pivot(waist, 845, 450);
  body(
    chest,
    [
      [810, 273, 841, 273],
      [789, 311, 871, 286],
      [757, 339, 900, 282],
      [746, 386, 914, 307],
      [756, 431, 921, 355],
      [788, 454, 907, 417],
      [805, 474, 900, 449],
      [839, 479, 866, 465],
    ],
    0.78,
  );
  const head = pivot(chest, 825, 309, 5);
  // Hair and headdress sit behind the painted face.
  body(
    head,
    [
      [798, 26, 799, 26],
      [793, 55, 805, 55],
      [785, 75, 813, 70],
      [743, 126, 881, 128],
      [706, 181, 909, 168],
      [699, 217, 916, 205],
      [704, 252, 910, 243],
      [728, 305, 884, 273],
      [793, 292, 854, 284],
    ],
    0.36,
    -22,
  );
  body(
    head,
    [
      [785, 193, 840, 185],
      [759, 239, 866, 218],
      [754, 291, 880, 273],
      [774, 326, 881, 309],
      [796, 339, 855, 328],
    ],
    0.84,
    -28,
  );
  body(
    head,
    [
      [801, 166, 819, 166],
      [771, 201, 852, 190],
      [769, 235, 862, 219],
      [779, 270, 858, 256],
      [797, 289, 847, 284],
      [796, 309, 851, 299],
      [814, 323, 836, 319],
    ],
    0.85,
    12,
  );
  const left = pivot(chest, 777, 348, -6);
  body(
    left,
    [
      [800, 345, 766, 326],
      [797, 362, 756, 327],
      [764, 399, 726, 362],
      [735, 421, 704, 383],
      [722, 429, 691, 398],
      [700, 419, 697, 414],
    ],
    0.92,
    -6,
  );
  const elbowL = pivot(left, 707, 412);
  body(
    elbowL,
    [
      [717, 410, 707, 393],
      [705, 428, 690, 396],
      [670, 441, 656, 413],
      [641, 449, 636, 424],
      [629, 453, 622, 428],
      [616, 446, 613, 434],
    ],
    0.97,
  );
  const wristL = pivot(elbowL, 628, 440);
  hand(
    wristL,
    [
      633, 448, 617, 451, 596, 444, 578, 436, 565, 421, 568, 418, 582, 428, 571, 410, 575, 408, 591,
      425, 582, 409, 586, 407, 602, 426, 620, 432, 628, 428,
    ],
  );
  const right = pivot(chest, 893, 317, -8);
  body(
    right,
    [
      [873, 302, 891, 347],
      [899, 283, 912, 348],
      [926, 278, 941, 335],
      [956, 275, 965, 326],
      [969, 268, 980, 309],
      [973, 284, 977, 300],
    ],
    0.96,
    -8,
  );
  const elbowR = pivot(right, 968, 289);
  body(
    elbowR,
    [
      [963, 276, 968, 303],
      [973, 267, 985, 303],
      [1008, 250, 1019, 285],
      [1029, 243, 1044, 266],
      [1044, 231, 1055, 254],
      [1056, 236, 1060, 247],
    ],
    0.94,
  );
  const wristR = pivot(elbowR, 1048, 244);
  hand(
    wristR,
    [
      1041, 238, 1052, 226, 1059, 211, 1057, 190, 1061, 189, 1067, 208, 1071, 203, 1074, 207, 1069,
      226, 1075, 247, 1085, 259, 1082, 263, 1069, 254, 1061, 250, 1051, 252,
    ],
  );

  const skirt = pivot(waist, 842, 472);
  body(
    skirt,
    [
      [794, 463, 885, 447],
      [781, 494, 899, 482],
      [754, 520, 922, 520],
      [725, 554, 951, 554],
      [695, 597, 981, 597],
      [709, 623, 967, 623],
      [719, 638, 957, 638],
      [760, 655, 916, 655],
      [806, 659, 870, 659],
    ],
    0.87,
    24,
    true,
  );
  body(
    waist,
    [
      [787, 442, 908, 416],
      [781, 455, 919, 438],
      [784, 481, 905, 464],
      [806, 491, 889, 484],
    ],
    1.18,
    19,
  );
  return { root, waist, chest, head, left, right, elbowL, elbowR, wristL, wristR, skirt, material };
}
