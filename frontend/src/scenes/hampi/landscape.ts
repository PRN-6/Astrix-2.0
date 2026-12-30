import {
  InstancedMesh,
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type Texture,
} from 'three';
import { oilLamps } from './lamps';
import { Masonry } from './Masonry';
import { valley } from './valley';
import { bazaar } from './temples';
import { river, moonlight } from './light';

import type { viewpoint } from './tour';

export function createLandscape(renderer: WebGLRenderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.25, 550);
  const small = window.innerWidth < 800;
  const loader = new TextureLoader();
  const textures: Record<string, Texture> = {};

  let closed = false;
  const focus = new Vector3();
  let water: ReturnType<typeof river> | undefined;
  let key: ReturnType<typeof moonlight> | undefined;
  let masonry: Masonry | undefined;
  const lamps = oilLamps();
  scene.add(lamps);

  function draw(v: ReturnType<typeof viewpoint>, yaw: number, elapsed: number, aerial: boolean) {
    camera.aspect = renderer.domElement.width / renderer.domElement.height;
    const x = v.x - v.aimX,
      z = v.z - v.aimZ;
    camera.position.set(
      v.aimX + x * Math.cos(yaw) + z * Math.sin(yaw),
      v.y + (aerial ? 0 : Math.sin(elapsed * 0.32) * 0.09),
      v.aimZ + z * Math.cos(yaw) - x * Math.sin(yaw),
    );
    focus.set(v.aimX, v.aimY, v.aimZ);
    camera.lookAt(focus);
    camera.fov = v.fov;
    camera.updateProjectionMatrix();
    lamps.material.uniforms.clock!.value = elapsed;
    lamps.material.uniforms.height!.value = renderer.domElement.height;
    water?.update(renderer, camera, elapsed, aerial || camera.position.z > 15);
    renderer.render(scene, camera);
  }
  async function load(onProgress?: (progress: number, label: string) => void) {
    const keys = [
      'sky',
      ...['floor', 'wall', 'cliff', 'stone', 'earth'].flatMap((n) => [n, n + 'Normal']),
    ];
    let loaded = 0;
    onProgress?.(0, `Loading scene textures (0/${keys.length})…`);
    await Promise.all(
      keys.map(async (name) => {
        const map = await loader.loadAsync('/textures/hampi/' + name + '.jpg');
        if (closed) {
          map.dispose();
          return;
        }
        if (!name.endsWith('Normal')) map.colorSpace = SRGBColorSpace;
        map.wrapS = map.wrapT = RepeatWrapping;
        map.anisotropy = 2;
        textures[name] = map;
        loaded++;
        onProgress?.(
          loaded / (keys.length + 1),
          `Loading scene textures (${loaded}/${keys.length})…`,
        );
      }),
    );
    if (closed) return;
    onProgress?.(loaded / (keys.length + 1), 'Preparing view…');
    masonry = new Masonry(textures);
    valley(masonry);
    bazaar(masonry);
    masonry.assemble(scene);
    key = moonlight(scene, textures.sky!, small);
    water = river(scene, small, textures.cliffNormal!);
    renderer.shadowMap.needsUpdate = true;
  }
  function dispose() {
    closed = true;
    scene.traverse((obj) => {
      if (obj instanceof InstancedMesh) obj.dispose();
      else if (obj instanceof Mesh) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
    });
    lamps.geometry.dispose();
    lamps.material.dispose();
    key?.shadow.dispose();
    water?.dispose();
    masonry?.dispose();
    Object.values(textures).forEach((t) => t.dispose());
  }
  return { draw, load, dispose };
}
