import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  ShaderMaterial,
  type Texture,
} from 'three';

// One piece of cloth from the sash to the hem. A cubic curve replaces the
// overlapping front panels, so even the last row of trim shares its vertices.
export function hem(s: number) {
  const a = 1 - s;
  return [
    177 * a ** 3 + 3 * 181 * a * a * s + 3 * 442 * a * s * s + 501 * s ** 3,
    544 * a ** 3 + 3 * 717 * a * a * s + 3 * 646 * a * s * s + 462 * s ** 3,
  ] as const;
}

export function silkFan(photo: Texture) {
  const coords: number[] = [],
    indices: number[] = [],
    pattern: number[] = [];
  const slices = 216,
    rows = 42;
  for (let j = 0; j <= rows; j++) {
    const u = (j - 10) / (rows - 10);
    for (let i = 0; i <= slices; i++) {
      const s = i / slices;
      const [x, y] = hem(s);
      const startX = 198 + 207 * s,
        startY = 418 - 32 * s - 27 * Math.sin(Math.PI * s);
      const px = u < 0 ? startX + (startX - 220 - 113 * s) * u * 3.2 : startX + (x - startX) * u;
      const py = u < 0 ? startY + (startY - 318 + 14 * s) * u * 3.2 : startY + (y - startY) * u;
      const k = coords.length / 3;
      const depth = 5 + Math.sin(Math.PI * s) * (58 + 18 * Math.max(0, u));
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
       float a=6.283185*(16.*s+.32*sin(7.*s)+.094*cos(23.*s)+.095*opening*u);
       ridge=sin(a)+.23*sin(2.*a)+.14*cos(3.*a+u);
       vec3 p=position;
       float fall=u*u;
       p.x+=opening*fall*(23.*s-4.);
       p.y+=opening*fall*(5.+17.*s)+ridge*1.25*fall;
       p.z+=ridge*(1.+6.*u)+10.*opening*fall*sin(4.*s);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    fragmentShader: `
     uniform sampler2D photo;
     varying vec2 label,cloth;
     varying float ridge;
     void main(){
       float s=cloth.x,u=cloth.y;
       vec3 sash=texture2D(photo,label,-.36).rgb;
       // Follow the original uneven silk pleats down from the belt. Inset
       // the sample just inside the cut edge, away from water and ankles.
       vec2 p=vec2(label.x*712.,(1.-label.y)*772.);
       vec2 sampleAt=mix(p,vec2(281.,368.),.032+.063*smoothstep(.62,1.,u));
       vec3 silk=texture2D(photo,vec2(sampleAt.x/712.,1.-sampleAt.y/772.),-.48).rgb;
       float band=smoothstep(.754,.773,u)*(1.-smoothstep(.943,.96,u));
       float piping=1.-smoothstep(.003,.01,min(abs(u-.775),abs(u-.947)));
       float notch=abs(fract(s*32.)-.5);
       float weave=.9+.065*cos(287.*u)+.035*sin(419.*s);
       float floral=pow(max(0.,sin(161.*u+cos(201.*s)*2.)),3.);
       vec3 zari=mix(vec3(.65,.2,.036),vec3(1.,.64,.19),.33+.31*floral+.24*notch);
       float shade=.88+.205*ridge;
       vec3 fabric=mix(silk,zari*weave,.75*band);
       fabric=mix(fabric,vec3(1.,.68,.28),piping*.82)*shade;
       float metal=max(band,smoothstep(.34,.76,silk.g));
       fabric+=vec3(.34,.21,.081)*metal*pow(max(0.,ridge*.83),5.);
       vec3 color=mix(sash,fabric,smoothstep(.016,.21,u));
       gl_FragColor=vec4(color,1.);
     }`,
  });
  const fan = new Mesh(geometry, material);
  return { fan, open };
}
