import {
  AdditiveBlending,
  BufferGeometry,
  CylinderGeometry,
  DataTexture,
  DoubleSide,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  RedFormat,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  TextureLoader,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';
import { costume } from './costume';
import { choreography, stepTime } from './dance';
import type { aerial } from '../earth/journey';
import flame from './flame.frag?raw';
import pool from './pool.frag?raw';
import smoke from './smoke.frag?raw';

const vertexShader = `
 varying vec3 pos;
 varying vec2 flameUv;
 void main(){
   flameUv=uv;
   pos=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`;
const noise = `
 uniform sampler2D field;
 float noise(vec2 p){return texture2D(field,(p+.5)/256.).r;}
`;

function turbulence() {
  const data = new Uint8Array(256 * 256);
  let seed = 872;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = seed >>> 24;
  }
  const field = new DataTexture(data, 256, 256, RedFormat);
  field.magFilter = LinearFilter;
  field.minFilter = LinearMipmapLinearFilter;
  field.wrapS = field.wrapT = RepeatWrapping;
  field.generateMipmaps = true;
  field.needsUpdate = true;
  return field;
}

function sparks(clock: { value: number }) {
  const geometry = new BufferGeometry();
  const seeds = Array.from(
    { length: 1300 * 3 },
    (_, i) => ((i * 381.717 + 4.281) * Math.sin(i * 872.135) + 500000) % 1,
  );
  geometry.setAttribute('position', new Float32BufferAttribute(seeds, 3));
  const material = new ShaderMaterial({
    uniforms: { clock, stepTime: { value: stepTime } },
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    vertexShader: `
     uniform float clock,stepTime;
     varying float heat;
     void main(){
       float a=6.283185*position.x;
       float t=fract(position.y+clock*(.24+.31*position.z));
       vec3 p=vec3(sin(a),0.,cos(a))*(989.+61.*position.z+75.*t*sin(t*6.+a));
       p.y=t*t*(180.+720.*position.z);
       p.x+=t*65.*sin(t*10.+a*5.);
       heat=(1.-t)*(.65+.35*sin(a*113.+clock*7.));
       float size=2.+position.z*5.;
       // Each stamp throws a short fan of droplets along ballistic paths.
       if(position.z<.4){
          float side=position.z<.2?1.:-1.;
          bool tap=fract(position.z*5.)>.5;
          float impact=(tap?.88:.63)+(side<0.?1.:0.);
          float age=mod(clock+stepTime*(.32-impact),2.*stepTime);
          float vel=(125.+position.y*245.)*(tap?.63:1.);
          float h=age*(vel-670.*age);
          p=vec3(60.*side,max(0.,h),0.)
            +vec3(cos(a),0.,sin(a))*(20.+age*(110.+190.*fract(position.z*829.)));
          heat=step(0.,h)*(.47+.53*position.y);
          size=1.85+position.y*3.;
       }
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       gl_PointSize=size*4700./gl_Position.w;
     }`,
    fragmentShader: `
     varying float heat;
     void main(){
       vec2 uv=(gl_PointCoord-.5)*vec2(3.5,2.);
       gl_FragColor=vec4(vec3(1.,.43,.095),heat*exp(-dot(uv,uv)*3.));
     }`,
  });
  const cloud = new Points(geometry, material);
  cloud.frustumCulled = false;
  return cloud;
}

export async function createStage(renderer: WebGLRenderer, compact: boolean) {
  const photo = await new TextureLoader().loadAsync('/images/yakshagana.png');
  const scene = new Scene();
  const camera = new PerspectiveCamera(18, 1, 20, 23000);
  const mirror = new PerspectiveCamera();
  const target = new WebGLRenderTarget(compact ? 512 : 1024, compact ? 384 : 640);
  const field = turbulence();
  const clock = { value: 0 };
  const rig = costume(photo, clock);
  const dance = choreography(rig);
  scene.add(rig.root, sparks(clock));
  const uniforms = { field: { value: field }, portrait: { value: photo }, clock };
  const backdrop = new Mesh(
    new PlaneGeometry(34000, 18000),
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader: noise + smoke,
    }),
  );
  backdrop.position.z = -4100;
  scene.add(backdrop);
  const fire = new Mesh(
    new CylinderGeometry(998, 998, 300, 192, 1, true, 1.57),
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader: noise + flame,
      side: DoubleSide,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      forceSinglePass: true,
    }),
  );
  fire.position.y = 149;
  const matrix = new Matrix4();
  const water = new Mesh(
    new PlaneGeometry(20000, 20000),
    new ShaderMaterial({
      uniforms: {
        clock,
        field: { value: field },
        reflection: { value: target.texture },
        mirror: { value: matrix },
        stepTime: { value: stepTime },
      },
      transparent: true,
      vertexShader,
      fragmentShader: noise + pool,
    }),
  );
  water.renderOrder = -1;
  water.rotation.x = -Math.PI / 2;
  scene.add(fire, water);

  return {
    draw(view: ReturnType<typeof aerial>, time: number) {
      clock.value = time;
      dance(time);
      camera.position.set(view.x, view.y, view.z);
      camera.lookAt(0, view.aimY, 0);
      camera.aspect = view.aspect;
      camera.fov = view.fov;
      camera.updateProjectionMatrix();
      mirror.copy(camera);
      mirror.position.y *= -1;
      mirror.lookAt(0, -view.aimY, 0);
      water.visible = false;
      renderer.setRenderTarget(target);
      renderer.render(scene, mirror);
      matrix.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
      renderer.setRenderTarget(null);
      water.visible = true;
      renderer.render(scene, camera);
    },
    dispose() {
      const materials = new Set<ShaderMaterial>();
      scene.traverse((node) => {
        if (node instanceof Mesh || node instanceof Points) {
          node.geometry.dispose();
          if (node.material instanceof ShaderMaterial) materials.add(node.material);
        }
      });
      materials.forEach((material) => material.dispose());
      photo.dispose();
      field.dispose();
      target.dispose();
    },
  };
}
