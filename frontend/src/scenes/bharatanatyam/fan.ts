import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  ShaderMaterial,
  type Texture,
} from 'three';

// Trace the irregular brocade edge, including the small fold below the
// centre panel. The pattern stays registered to the original silk in motion.
export function hem(s: number) {
  const a = 1 - s;
  const x = 177 * a ** 3 + 3 * 185 * a * a * s + 3 * 437 * a * s * s + 502 * s ** 3 - 4 * s ** 36;
  const y = 544 * a ** 3 + 3 * 712 * a * a * s + 3 * 653 * a * s * s + 460 * s ** 3;
  return [x, y - 4 * Math.exp(-(((x - 241) / 33) ** 2))] as const;
}

export function silkFan(photo: Texture) {
  const coords: number[] = [],
    indices: number[] = [],
    pattern: number[] = [];
  const slices = 216,
    rows = 42;
  for (let j = 0; j <= rows; j++) {
    const u = (j - 10) / (rows - 10);
    const waist = Math.max(0, -u * 3.2);
    const length = Math.max(0, u);
    const edge = Math.sin(Math.PI * length);
    for (let i = 0; i <= slices; i++) {
      const s = i / slices;
      const [x, y] = hem(s);
      const startX = 198 + 207 * s,
        startY = 418 - 32 * s - 27 * Math.sin(Math.PI * s);
      // The flank curves out below the belt, then tucks in above the bells.
      const px =
        startX +
        (220 + 113 * s - startX) * waist +
        (x - startX) * length +
        (5 * s ** 4 - 2 * (1 - s) ** 4) * edge +
        11 * s ** 4 * Math.sin(Math.PI * waist) +
        4 * s ** 36 * (length - length ** 18);
      const py = startY + (318 - 14 * s - startY) * waist + (y - startY) * length;
      const k = coords.length / 3;
      const depth = 7 + Math.sin(Math.PI * s) * (31 + 13 * length);
      coords.push(px - 271, 338 - py, depth);
      pattern.push(s, u);
      if (i && j) indices.push(k - slices - 2, k - 1, k, k, k - slices - 1, k - slices - 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(coords, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(pattern, 2));
  geometry.setIndex(indices);
  const open = { value: 0 };
  const material = new ShaderMaterial({
    side: DoubleSide,
    uniforms: { photo: { value: photo }, opening: open },
    vertexShader: `
     uniform float opening;
     varying vec2 label,cloth;
     varying float ridge;
     void main(){
       float s=uv.x,u=max(0.,uv.y);
       cloth=uv;
       label=vec2((271.+position.x)/712.,1.-(338.-position.y)/772.);
       float a=6.283185*(16.*s+.32*sin(7.*s)+.094*cos(23.*s)+.032*opening*u);
       ridge=sin(a)+.23*sin(2.*a)+.14*cos(3.*a+u);
       vec3 p=position;
       float fall=u*u;
       p.x+=opening*fall*(10.*s-9.);
       p.y+=opening*fall*(10.*s-3.)+ridge*.94*fall;
       p.z+=ridge*(1.+6.*u)+10.*opening*fall*sin(4.*s);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    fragmentShader: `
     uniform sampler2D photo;
     varying vec2 label,cloth;
     varying float ridge;
     void main(){
       vec3 silk=texture2D(photo,label,-.38).rgb;
       float metal=smoothstep(.24,.67,silk.g)*smoothstep(.58,.91,silk.r);
       float drape=smoothstep(-.14,.58,cloth.y);
       float sheen=pow(max(0.,ridge*.81),5.);
       vec3 color=silk*(1.+.073*ridge*drape);
       color+=vec3(1.,.74,.34)*metal*sheen*.21*drape;
       gl_FragColor=vec4(color,1.);
     }`,
  });
  const fan = new Mesh(geometry, material);
  return { fan, open };
}
