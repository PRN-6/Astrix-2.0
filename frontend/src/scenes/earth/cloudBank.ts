import {
  Camera,
  Data3DTexture,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  RedFormat,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';
import fragmentShader from './cloudBank.frag?raw';
import type { cloudPath } from './cloudPath';

// A small, periodic noise field shared by all scales of the volume.
// Hardware trilinear filtering interpolates eight neighbours per lookup.
function weatherNoise() {
  const size = 64;
  const data = new Uint8Array(size ** 3);
  let seed = 98271;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    data[i] = seed >>> 24;
  }
  const field = new Data3DTexture(data, size, size, size);
  field.format = RedFormat;
  field.minFilter = field.magFilter = LinearFilter;
  field.wrapS = field.wrapT = field.wrapR = RepeatWrapping;
  field.needsUpdate = true;
  return field;
}

export function createCloudBank(compact: boolean) {
  const noise = weatherNoise();
  const target = new WebGLRenderTarget(1, 1, { depthBuffer: false });
  const uniforms = {
    weather: { value: noise },
    depth: { value: 0 },
    aspect: { value: 1 },
    wind: { value: 0 },
    warmth: { value: 0 },
    coverage: { value: 0 },
  };
  const shader = new ShaderMaterial({
    uniforms,
    defines: { STEPS: compact ? 32 : 44 },
    vertexShader: `varying vec2 screen;
      void main(){screen=position.xy*.5;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), shader);
  quad.frustumCulled = false;
  const scene = new Scene();
  scene.add(quad);
  const camera = new Camera();

  let lastDepth = -Infinity;
  let lastUpdate = -Infinity;
  let pressure = 0;
  let scale = 1;
  return {
    texture: target.texture,
    render(
      renderer: WebGLRenderer,
      path: ReturnType<typeof cloudPath>,
      elapsed: number,
      delta: number,
    ) {
      const { width, height } = renderer.domElement;
      // Only reduce the volume after sustained slow frames during a dive.
      // The full-resolution strands, globe, stage and text stay untouched.
      if (path.depth !== lastDepth && elapsed - lastUpdate < 0.1 && delta > 0) {
        pressure = Math.max(0, pressure + (delta > 0.022 ? 1 : -0.5));
        if (pressure >= 8) {
          scale = Math.max(0.58, scale * 0.78);
          pressure = 0;
        }
      } else if (elapsed - lastUpdate > 0.5 || !delta) {
        scale = 1;
        pressure = 0;
      }
      const ratio =
        scale * Math.min(0.68, Math.sqrt((compact ? 190000 : 390000) / (width * height)));
      const w = Math.max(1, Math.round(width * ratio)),
        h = Math.max(1, Math.round(height * ratio));
      // During a pause, only slow wind changes the volume. Always update
      // on a scroll or a resize, even if the last frame was very recent.
      if (
        path.depth === lastDepth &&
        target.width === w &&
        target.height === h &&
        elapsed - lastUpdate < 1 / 20
      )
        return;
      lastDepth = path.depth;
      lastUpdate = elapsed;
      target.setSize(w, h);
      uniforms.depth.value = path.depth;
      uniforms.aspect.value = width / height;
      uniforms.wind.value = elapsed;
      uniforms.warmth.value = path.warmth;
      uniforms.coverage.value = path.coverage;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
    },
    dispose() {
      target.dispose();
      noise.dispose();
      quad.geometry.dispose();
      shader.dispose();
    },
  };
}
