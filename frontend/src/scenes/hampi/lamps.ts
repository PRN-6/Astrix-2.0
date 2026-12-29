import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
} from 'three';

// The lamp cores and their halos share depth with the carved stone.
class Lamps {
  private xyz: number[] = [];
  private rgb: number[] = [];
  private sizes: number[] = [];
  add(x: number, y: number, z: number, hex: string, size: number) {
    this.xyz.push(x, y, z);
    const c = new Color(hex);
    this.rgb.push(c.r, c.g, c.b);
    this.sizes.push(size);
  }
  build() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.xyz, 3));
    g.setAttribute('tint', new Float32BufferAttribute(this.rgb, 3));
    g.setAttribute('size', new Float32BufferAttribute(this.sizes, 1));
    const m = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { clock: { value: 0 }, height: { value: 1 } },
      vertexShader: `
        attribute vec3 tint;
        attribute float size;
        uniform float clock,height;
        varying vec3 lamp;
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*p;
          float seed=dot(position,vec3(.73,5.1,1.47));
          float pulse=.91+.1*sin(seed+clock*3.8)+.08*sin(7.7*clock+seed*3.);
          gl_PointSize=clamp(size*height*projectionMatrix[1][1]*.5/max(.1,-p.z),3.,140.);
          lamp=tint*pulse*exp(.00095*p.z);
        }`,
      fragmentShader: `
        varying vec3 lamp;
        void main(){
          vec2 d=2.*gl_PointCoord-1.;
          float r=dot(d,d);
          float halo=.18*exp(-5.5*r)+.44*exp(-40.*r);
          float core=exp(-310.*r);
          gl_FragColor=vec4(lamp*(halo+2.1*core)+sqrt(lamp)*.83*core,1.);
        }`,
    });
    return new Points(g, m);
  }
}

export function oilLamps() {
  const lamps = new Lamps();
  function flame(x: number, y: number, z: number, size: number) {
    lamps.add(x, y, z, '#ff932e', size);
  }
  for (const side of [-1, 1]) {
    for (let k = 0; k < 9; k++) {
      const edge = 10.25 - k * 0.59;
      for (const x of [-1, -0.5, 0, 0.5, 1]) {
        flame(x * edge, 13.52 + 3.08 * k, -22 + side * (6.04 - k * 0.34), 2.4);
      }
    }
    for (let i = 0; i < 10; i++) {
      const z = 11.5 - i * 3;
      flame(side * 11.54, 5.1, z, 3.1);
      flame(side * 9.05, 3.26, z, 2.55);
    }
    for (let i = 0; i < 15; i++) {
      flame(side * (2.65 + 2.14 * i), 3.24, 16.12, 3.35);
      flame(side * (1.5 + 1.69 * i), 0.5, 22.2, 2.7);
    }
    for (let j = 0; j < 12; j++) flame(side * 8.93, 0.43 + j * 0.25, 22 - j * 0.54, 1.55);
    for (const x of [3, 6.75, 10.3]) flame(side * x, 4.55, -14.82, 4.25);
  }
  return lamps.build();
}
