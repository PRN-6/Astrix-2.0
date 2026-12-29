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
       float a=6.283185*(18.*s+.096*sin(7.*s)+.066*opening*u);
       ridge=sin(a)+.23*sin(2.*a);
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
       // Sample intact silk radially, keeping the border at the same distance
       // from the hem even as the right side opens above the raised knee.
       float angle=.30+.68*s;
       vec2 ray=vec2(sin(angle),cos(angle));
       vec2 texel=vec2(270.,369.)+ray*(59.+136.*u);
       vec3 silk=texture2D(photo,vec2(texel.x/712.,1.-texel.y/772.),-.35).rgb;
       vec2 brocade=vec2(270.,369.)+ray*(234.+16.*fract(7.*u));
       vec3 gold=texture2D(photo,vec2(brocade.x/712.,1.-brocade.y/772.),-.3).rgb;
       float band=smoothstep(.813,.824,u)*(1.-smoothstep(.946,.957,u));
       float piping=smoothstep(.80,.805,u)*(1.-smoothstep(.81,.815,u));
       float trim=1.-smoothstep(.014,.019,abs(s-.505));
       float thread=.86+.14*cos(390.*u);
       vec3 zari=mix(vec3(.95,.46,.06),gold,.58)*thread;
       float metal=max(trim,max(band,piping));
       vec3 fabric=mix(silk,zari,metal)*(.88+.29*ridge);
       fabric+=vec3(.24,.135,.035)*metal*pow(max(0.,ridge*.94),6.);
       vec3 color=mix(sash,fabric,smoothstep(.016,.21,u));
       gl_FragColor=vec4(color,1.);
     }`,
  });
  const fan = new Mesh(geometry, material);
  return { fan, open };
}
