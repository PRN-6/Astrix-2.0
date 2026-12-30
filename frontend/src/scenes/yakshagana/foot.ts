import { BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial } from 'three';

// Horizontal sections of the ankle, heel and instep. The sole just breaks
// the water plane when the ankle pivot is at its planted height of 44.
const sections = [
  [21, 17, 18, 0, 837, 870, 723],
  [16, 24, 24, 0, 836, 877, 730],
  [8, 25, 25, 0, 837, 879, 739],
  [0, 23, 22, 0, 839, 878, 748],
  [-5, 16, 17, 0, 846, 876, 753],
  [-12, 15, 18, 1, 850, 874, 759],
  [-20, 16, 22, 4, 851, 875, 762],
  [-26, 17, 24, 6, 851, 875, 764],
  [-31, 18, 29, 10, 851, 875, 767],
  [-36, 19, 33, 12, 851, 875, 770],
  [-42, 18, 33, 12, 851, 875, 773],
  [-46, 16, 29, 11, 851, 875, 774],
  [-47, 1, 1, 15, 860, 861, 774],
] as const;
export function footMaterial(costume: ShaderMaterial) {
  return new ShaderMaterial({
    uniforms: costume.uniforms,
    side: costume.side,
    vertexShader: `
      attribute float nail;
      varying float enamel;
      varying vec2 label;
      varying vec3 local, N;
      void main(){
        enamel=nail;
        label=uv;
        local=position;
        N=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D portrait;
      uniform float clock;
      varying float enamel;
      varying vec2 label;
      varying vec3 local, N;
      void main(){
        vec3 n=normalize(N);
        vec3 swatch=texture2D(portrait,label).rgb;
        float bounce=.5+.5*sin(5.7*clock+.04*local.z);
        vec3 key=normalize(vec3(-.48,.67,.84));
        float tendons=sin(.61*local.x+.14*local.z)*smoothstep(6.,25.,local.z);
        float toes=smoothstep(38.,52.,local.z);
        float edge=smoothstep(-45.,-36.,local.y);
        vec3 skin=mix(vec3(.72,.256,.086),vec3(.71,.22,.065),toes);
        skin=mix(skin,vec3(.86,.40,.18),smoothstep(.18,.8,enamel));
        skin*=.64+.4*max(0.,dot(n,key))+.05*tendons*(1.-toes)+.09*swatch.r;
        skin*=.75+.25*edge;
        skin+=vec3(1.,.57,.22)*(.14+.09*bounce)*pow(1.-abs(n.z),2.);
        skin+=vec3(1.,.75,.46)*.095*pow(max(0.,dot(n,normalize(vec3(-.3,.45,1.)))),19.);
        // A narrow occlusion shadow below the anklets grounds the gold bells.
        skin*=1.-.34*smoothstep(-15.,-2.,local.y);
        gl_FragColor=vec4(mix(skin,swatch,smoothstep(-5.,2.,local.y)),1.);
      }`,
  });
}

export function makeFoot(side: number, material: ShaderMaterial) {
  const p: number[] = [],
    uv: number[] = [],
    nails: number[] = [],
    index: number[] = [];
  const connect = (base: number, row: number, i: number, n: number) => {
    if (row === 0) return;
    const a = base + row * n + i,
      b = base + row * n + ((i + 1) % n);
    if (base === 0) index.push(a - n, a, b, b, b - n, a - n);
    else index.push(a - n, b, a, b, a - n, b - n);
  };
  sections.forEach(([y, w, d, z, l, r, v], j) => {
    for (let i = 0; i < 48; i++) {
      const t = (2 * Math.PI * i) / 48,
        x = Math.sin(t),
        front = Math.cos(t);
      const arch =
        Math.max(0, -side * x) *
        Math.max(0, 1 - Math.abs(front + 0.2) * 2) *
        Math.max(0, (-y - 26) / 20);
      p.push(w * x, y + 5 * arch, z + d * front);
      uv.push((l + (r - l) * (0.5 + 0.5 * x)) / 1672, 1 - v / 941);
      nails.push(0);
      connect(0, j, i, 48);
    }
  });
  // Five tapered digits share the ankle mesh and the same skin swatch.
  for (let toe = 0; toe < 5; toe++) {
    const base = p.length / 3;
    const x = side * (-13.5 + toe * 7.5),
      width = 5.15 - 0.46 * toe;
    for (let j = 0; j <= 14; j++) {
      const a = (Math.PI * j) / 14,
        radius = Math.sin(a);
      for (let i = 0; i < 14; i++) {
        const t = (2 * Math.PI * i) / 14;
        p.push(
          x + width * radius * Math.cos(t),
          -39.4 + width * radius * Math.sin(t),
          46 - toe * 1.45 - (18 - toe) * Math.cos(a),
        );
        uv.push((862 + 7 * Math.cos(t)) / 1672, 1 - (768 + 4 * Math.sin(t)) / 941);
        nails.push(Math.exp(-(((a - 2.37) / 0.36) ** 2 + ((Math.sin(t) - 1) * 5) ** 2)));
        connect(base, j, i, 14);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(p, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.setAttribute('nail', new Float32BufferAttribute(nails, 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const foot = new Mesh(geometry, material);
  foot.name = 'ankle';
  return foot;
}
