import { useEffect, useRef } from 'react';
import {
  Camera,
  Euler,
  Matrix3,
  Matrix4,
  MirroredRepeatWrapping,
  Mesh,
  PlaneGeometry,
  RedFormat,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from 'three';
import { useAppStore } from '../../stores/appStore';
import { duration, flight, scrollTime, destination, spinAngle } from './flight';
import { followPath, aerial, entry, endTime, firstStage } from './journey';
import type { createStage } from '../yakshagana/stage';
import { createCloudBank } from './cloudBank';
import { cloudPath } from './cloudPath';
import fragmentShader from './planet.frag?raw';

type Frame = (time: number, altitude: number, latitudeDeg?: number, longitudeDeg?: number) => void;
type Progress = (progress: number, label: string) => void;

function mount(canvas: HTMLCanvasElement, onFrame: Frame, fail: () => void, onProgress?: Progress) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.debug.onShaderError = fail;
  const scene = new Scene();
  const camera = new Camera();
  const loader = new TextureLoader();
  const compact = renderer.capabilities.maxTextureSize < 8192 || window.innerWidth < 800;
  const bank = createCloudBank(compact);
  const resolution = new Vector2();
  const globe = new Matrix3();
  const rotation = new Matrix4();
  const angles = new Euler();
  let stage: Awaited<ReturnType<typeof createStage>> | undefined;
  let preparing = false;
  let prepared = false;
  let secondStarted = false;
  let secondReady = false;
  let warm = false;
  let ready = 0;
  let regionalReady = 0;
  let disposed = false;
  let id = 0;
  let time = 0;
  const follow = followPath();
  let target = 0;
  let previous = 0;
  let elapsed = 0;
  let spin = 0;
  let previousWeight = 1;
  let reduced = useAppStore.getState().prefersReducedMotion;

  function load(name: string, regional = false) {
    const texture = loader.load(
      '/textures/orbit/' + name + (compact ? '-small' : '') + '.jpg',
      () => {
        if (disposed) return;
        if (regional) regionalReady++;
        else {
          ready++;
          onProgress?.(
            ready / 4,
            ready === 3 ? 'Rendering Earth…' : `Loading Earth textures (${ready}/3)…`,
          );
        }
        request();
      },
      undefined,
      () => {
        if (!disposed && !regional) fail();
      },
    );
    texture.wrapS = RepeatWrapping;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    if (name === 'clouds') texture.wrapT = MirroredRepeatWrapping;
    if (name === 'clouds' || name === 'lights' || name === 'city') texture.format = RedFormat;
    return texture;
  }
  onProgress?.(0, 'Loading Earth textures (0/3)…');
  const maps = {
    land: load('land'),
    clouds: load('clouds'),
    lights: load('lights'),
  };
  const uniforms = {
    land: { value: maps.land },
    region: { value: maps.land },
    cityMap: { value: maps.lights },
    targetCity: {
      value: new Vector2((destination.longitude - 65) / 16, (destination.latitude - 9) / 16),
    },
    regionalDetail: { value: 0 },
    clouds: { value: maps.clouds },
    cloudVolume: { value: bank.texture },
    mist: { value: 0 },
    cloudCoverage: { value: 0 },
    cloudDepth: { value: 0 },
    lights: { value: maps.lights },
    resolution: { value: resolution },
    globe: { value: globe },
    distanceToEarth: { value: 0 },
    radius: { value: 0 },
    horizon: { value: 0 },
    sunAngle: { value: 0 },
    sunrise: { value: 0 },
    drift: { value: 0 },
    shimmerTime: { value: 0 },
    progress: { value: 0 },
  };
  // Keep the global textures as a fallback during the second download.
  function loadIndia() {
    const region = load('region', true);
    const city = load('city', true);
    return { region, city };
  }
  let india: ReturnType<typeof loadIndia> | undefined;
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const geometry = new PlaneGeometry(2, 2);
  const pass = new Mesh(geometry, material);
  pass.frustumCulled = false;
  scene.add(pass);

  function request() {
    if (!disposed && !id && ready === 3 && !document.hidden) id = requestAnimationFrame(draw);
  }
  async function prepareStage() {
    preparing = true;
    const { createStage } = await import('../yakshagana/stage');
    if (disposed) return;
    stage = await createStage(renderer, compact);
    if (disposed) {
      stage.dispose();
      return;
    }
    await stage.warmup();
    if (disposed) return;
    prepared = true;
    request();
  }
  function draw(now: number) {
    id = 0;
    // Avoid a skipped dance step after a main-thread stall or tab switch.
    const interval = previous ? (now - previous) / 1000 : 0;
    const delta = Math.min(interval, 0.05);
    previous = now;
    if (!reduced) elapsed += delta;
    if (!preparing && target > 1) {
      void prepareStage().catch(() => {
        if (!disposed) fail();
      });
    }
    if (prepared && stage && !secondStarted && target > duration) {
      secondStarted = true;
      void stage
        .prepareBharatanatyam()
        .then(() => {
          secondReady = true;
          request();
        })
        .catch(() => {
          if (!disposed) fail();
        });
    }
    const goal = Math.min(target, !prepared ? entry : secondReady ? endTime : firstStage);
    time = follow(goal, delta, reduced);
    const aspect = resolution.x / resolution.y;
    const v = aerial(time, aspect);
    // Warm the stage in the same frame as an opaque globe, before blending.
    if (prepared && (!warm || time > entry)) {
      stage?.draw(v, elapsed);
      warm = true;
    }
    if (time < duration) drawPlanet(delta);
    india ??= loadIndia();
    const orb = flight(Math.min(time, duration), aspect);
    const orbital = orb.altitude;
    const bridge = Math.min(1, Math.max(0, (time - entry) / (duration - entry)));
    const height = orbital * Math.pow(v.y / 300000 / orbital, bridge * bridge * (3 - 2 * bridge));
    const lat = (orb.latitude * 180) / Math.PI,
      lon = (orb.longitude * 180) / Math.PI;
    onFrame(time, height, lat + (11.4 - lat) * v.reveal, lon + (79.69 - lon) * v.reveal);
    if (!reduced) request();
  }
  function drawPlanet(delta: number) {
    const f = flight(time, resolution.x / resolution.y);
    spin = spinAngle(spin, previousWeight, f.rotationWeight, reduced ? 0 : delta);
    previousWeight = f.rotationWeight;
    angles.set(-f.latitude, f.longitude - spin, f.roll, 'YXZ');
    globe.setFromMatrix4(rotation.makeRotationFromEuler(angles));
    uniforms.distanceToEarth.value = f.distance;
    uniforms.radius.value = f.radius;
    uniforms.horizon.value = f.horizon;
    uniforms.sunAngle.value = f.sunAngle;
    uniforms.sunrise.value = f.sunrise;
    uniforms.progress.value = time / duration;
    uniforms.drift.value = elapsed * 0.000012;
    uniforms.shimmerTime.value = reduced ? -1 : elapsed;
    if (india && regionalReady === 2) {
      uniforms.region.value = india.region;
      uniforms.cityMap.value = india.city;
      uniforms.regionalDetail.value = reduced
        ? 1
        : Math.min(1, uniforms.regionalDetail.value + delta * 2);
    }
    const path = cloudPath(time);
    uniforms.mist.value = path.mist;
    uniforms.cloudDepth.value = path.depth;
    uniforms.cloudCoverage.value = path.coverage;
    if (path.coverage > 0) bank.render(renderer, path, elapsed, delta);
    renderer.autoClear = time <= entry;
    renderer.render(scene, camera);
    renderer.autoClear = true;
  }
  function scroll() {
    target =
      (endTime / duration) *
      scrollTime(window.scrollY, document.documentElement.scrollHeight - window.innerHeight);
    request();
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    const ratio = Math.min(
      window.devicePixelRatio,
      compact ? 1.5 : 2,
      Math.sqrt(1850000 / (w * h)),
    );
    renderer.setSize(Math.max(1, w * ratio), Math.max(1, h * ratio), false);
    renderer.getDrawingBufferSize(resolution);
    scroll();
  }
  function visibility() {
    cancelAnimationFrame(id);
    previous = id = 0;
    request();
  }
  const unsubscribe = useAppStore.subscribe((state) => {
    if (reduced !== state.prefersReducedMotion) previous = 0;
    reduced = state.prefersReducedMotion;
    request();
  });
  resize();
  time = follow(Math.min(entry, target), 0, true);
  window.addEventListener('scroll', scroll, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', visibility);
  canvas.addEventListener('webglcontextlost', fail);
  return () => {
    disposed = true;
    unsubscribe();
    window.removeEventListener('scroll', scroll);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', visibility);
    canvas.removeEventListener('webglcontextlost', fail);
    cancelAnimationFrame(id);
    Object.values(maps).forEach((texture) => texture.dispose());
    if (india) Object.values(india).forEach((texture) => texture.dispose());
    bank.dispose();
    stage?.dispose();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}

export default function EarthScene({
  onFrame,
  onProgress,
}: {
  onFrame: Frame;
  onProgress?: Progress;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const fail = () => useAppStore.getState().setWebglSupported(false);
    if (!ref.current) return;
    try {
      return mount(ref.current, onFrame, fail, onProgress);
    } catch {
      fail();
    }
  }, [onFrame, onProgress]);
  return <canvas ref={ref} className="orbit-canvas" aria-hidden="true" />;
}
