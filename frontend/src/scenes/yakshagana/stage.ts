import {
  AdditiveBlending,
  BufferGeometry,
  CylinderGeometry,
  DataTexture,
  DoubleSide,
  Float32BufferAttribute,
  InstancedMesh,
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
  Vector2,
  Vector3,
  Vector4,
  type WebGLRenderer,
} from 'three';
import { costume } from './costume';
import { choreography, stepTime } from './dance';
import { ornaments } from './ornaments';
import type { aerial } from '../earth/journey';
import type { dancer } from '../bharatanatyam/dancer';
import { ignite } from '../bharatanatyam/ignition';
import { spreadMap } from '../bharatanatyam/spread';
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
    { length: 1750 * 3 },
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
       heat=(1.-t)*(.76+.24*sin(a*113.+clock*7.));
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
          heat=smoothstep(0.,2.,h)*(.65+.58*position.y);
          size=2.25+position.y*3.4;
       }
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       gl_PointSize=size*4700./gl_Position.w;
     }`,
    fragmentShader: `
     varying float heat;
     void main(){
       vec2 uv=(gl_PointCoord-.5)*vec2(3.5,2.);
       float d=dot(uv,uv);
       gl_FragColor=vec4(vec3(1.,.36,.045)+vec3(0.,.37,.29)*exp(-d*7.),heat*(exp(-d*3.)+.12*exp(-d*.9)));
     }`,
  });
  const cloud = new Points(geometry, material);
  cloud.frustumCulled = false;
  return cloud;
}

export async function createStage(renderer: WebGLRenderer, compact: boolean) {
  const photo = await new TextureLoader().loadAsync('/images/yakshagana.png');
  photo.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const scene = new Scene();
  const camera = new PerspectiveCamera(18, 1, 20, 23000);
  const mirror = new PerspectiveCamera();
  const target = new WebGLRenderTarget(compact ? 512 : 1024, compact ? 384 : 640);
  const field = turbulence();
  const spread = spreadMap();
  const clock = { value: 0 };
  const blaze = { value: 0 };
  const change = { value: 0 };
  let next: ReturnType<typeof dancer> | undefined;
  let nextPhoto: typeof photo | undefined;
  let disposed = false;
  const rig = costume(photo, clock);
  const dance = choreography(rig);
  ornaments(rig, clock);
  ignite(rig.root, blaze, change, field, spread, clock, false);
  scene.add(rig.root, sparks(clock));
  const uniforms = {
    field: { value: field },
    portrait: { value: photo },
    clock,
  };
  const backdrop = new Mesh(
    new PlaneGeometry(34000, 18000),
    new ShaderMaterial({
      uniforms,
      vertexShader: `
       varying vec3 pos;
       void main(){
         pos=position;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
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
  const ankles = rig.root.children.filter((node) => node.name === 'ankle');
  const feet = new Vector4(),
    weight = new Vector2();
  const back = new Vector3(),
    lead = new Vector3();
  const water = new Mesh(
    new PlaneGeometry(20000, 20000),
    new ShaderMaterial({
      uniforms: {
        clock,
        field: { value: field },
        reflection: { value: target.texture },
        mirror: { value: matrix },
        stepTime: { value: stepTime },
        feet: { value: feet },
        weight: { value: weight },
        conversion: change,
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
    async prepareBharatanatyam() {
      const { dancer } = await import('../bharatanatyam/dancer');
      if (disposed) return;
      const texture = await new TextureLoader().loadAsync('/images/bharatanatyam.png');
      if (disposed) {
        texture.dispose();
        return;
      }
      nextPhoto = texture;
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      next = dancer(texture, clock);
      ignite(next.root, blaze, change, field, spread, clock, true);
      scene.add(next.root);
      renderer.initTexture(texture);
      await renderer.compileAsync(next.root, camera);
    },
    warmup() {
      renderer.initTexture(photo);
      renderer.initTexture(field);
      renderer.initTexture(spread);
      return renderer.compileAsync(scene, camera);
    },
    draw(view: ReturnType<typeof aerial>, time: number) {
      clock.value = time;
      const { aimX, aimY } = view;
      blaze.value = view.blaze;
      change.value = view.change;
      rig.root.visible = view.change < 1;
      if (rig.root.visible) dance(time, view.match);
      if (next) {
        next.root.visible = view.change > 0;
        if (next.root.visible) next.pose(time, view.match);
      }
      // Track both sets of ankle pivots through the foot transfer. Use the
      // same world positions for the contact shadow and the surface rings.
      const a = ankles[0]!.position,
        b = ankles[1]!.position;
      let mix = 0;
      if (next && next.root.visible) {
        next.rear.getWorldPosition(back);
        next.front.getWorldPosition(lead);
        mix = Math.min(1, Math.max(0, (view.change - 0.41) / 0.24));
        mix *= mix * (3 - 2 * mix);
      }
      const first = 1 - mix;
      feet.set(
        first * (a.x - 12) + mix * back.x,
        first * (a.z + 15) + mix * back.z,
        first * (b.x + 12) + mix * (lead.x + 18),
        first * (b.z + 15) + mix * lead.z,
      );
      weight.set(
        mix + first * Math.exp((44 - a.y) * 0.041),
        mix + first * Math.exp((44 - b.y) * 0.041),
      );
      camera.position.set(view.x, view.y, view.z);
      camera.lookAt(aimX, aimY, 0);
      camera.aspect = view.aspect;
      camera.fov = view.fov;
      camera.updateProjectionMatrix();
      mirror.copy(camera);
      mirror.position.y *= -1;
      mirror.lookAt(aimX, -aimY, 0);
      water.visible = false;
      renderer.setRenderTarget(target);
      renderer.render(scene, mirror);
      matrix.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
      renderer.setRenderTarget(null);
      water.visible = true;
      renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      next?.mesh.skeleton.dispose();
      nextPhoto?.dispose();
      const materials = new Set<ShaderMaterial>();
      const geometries = new Set<BufferGeometry>();
      scene.traverse((node) => {
        if (node instanceof InstancedMesh) node.dispose();
        if (node instanceof Mesh || node instanceof Points) {
          geometries.add(node.geometry);
          if (node.material instanceof ShaderMaterial) materials.add(node.material);
          if (Array.isArray(node.material)) node.material.forEach((m) => materials.add(m));
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      photo.dispose();
      field.dispose();
      spread.dispose();
      target.dispose();
    },
  };
}
