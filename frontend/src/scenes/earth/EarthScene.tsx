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
import { approach, duration, flight, scrollTime } from './flight';
import fragmentShader from './planet.frag?raw';

type Frame = (time: number, altitude: number) => void;

function mount(canvas: HTMLCanvasElement, onFrame: Frame, fail: () => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: false, powerPreference: 'high-performance' });
  renderer.debug.onShaderError = fail;
  const scene = new Scene();
  const camera = new Camera();
  const loader = new TextureLoader();
  const compact = renderer.capabilities.maxTextureSize < 8192 || window.innerWidth < 800;
  const resolution = new Vector2();
  const globe = new Matrix3();
  const rotation = new Matrix4();
  const angles = new Euler();
  let ready = 0;
  let regionalReady = 0;
  let disposed = false;
  let id = 0;
  let time = 0;
  let target = 0;
  let previous = 0;
  let elapsed = 0;
  let reduced = useAppStore.getState().prefersReducedMotion;

  function load(name: string, regional = false) {
    const texture = loader.load(
      '/textures/orbit/' + name + (compact ? '-small' : '') + (name === 'cover' ? '.png' : '.jpg'),
      () => {
        if (disposed) return;
        if (regional) regionalReady++;
        else ready++;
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
    if (name === 'clouds' || name === 'lights' || name === 'city' || name === 'cover')
      texture.format = RedFormat;
    return texture;
  }
  const maps = {
    land: load('land'),
    clouds: load('clouds'),
    lights: load('lights'),
  };
  const uniforms = {
    land: { value: maps.land },
    region: { value: maps.land },
    cityMap: { value: maps.lights },
    coverMap: { value: maps.lights },
    regionalDetail: { value: 0 },
    clouds: { value: maps.clouds },
    lights: { value: maps.lights },
    resolution: { value: resolution },
    globe: { value: globe },
    distanceToEarth: { value: 0 },
    radius: { value: 0 },
    horizon: { value: 0 },
    sunAngle: { value: 0 },
    sunrise: { value: 0 },
    drift: { value: 0 },
    progress: { value: 0 },
  };
  // Keep the global textures as a fallback during the second download.
  function loadIndia() {
    const region = load('region', true);
    const city = load('city', true);
    const cover = load('cover', true);
    return { region, city, cover };
  }
  let india: ReturnType<typeof loadIndia> | undefined;
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader,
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
  function draw(now: number) {
    id = 0;
    const delta = previous ? Math.min((now - previous) / 1000, 0.08) : 0;
    previous = now;
    if (!reduced) elapsed += delta;
    time = reduced ? target : approach(time, target, delta);
    const f = flight(time, resolution.x / resolution.y);
    angles.set(
      -f.latitude,
      f.longitude - (f.rotationWeight * elapsed * 0.00052) / (1 + elapsed / 220),
      f.roll,
      'YXZ',
    );
    globe.setFromMatrix4(rotation.makeRotationFromEuler(angles));
    uniforms.distanceToEarth.value = f.distance;
    uniforms.radius.value = f.radius;
    uniforms.horizon.value = f.horizon;
    uniforms.sunAngle.value = f.sunAngle;
    uniforms.sunrise.value = f.sunrise;
    uniforms.progress.value = time / duration;
    uniforms.drift.value = elapsed * 0.000012;
    if (india && regionalReady === 3) {
      uniforms.region.value = india.region;
      uniforms.cityMap.value = india.city;
      uniforms.coverMap.value = india.cover;
      uniforms.regionalDetail.value = reduced
        ? 1
        : Math.min(1, uniforms.regionalDetail.value + delta * 2);
    }
    renderer.render(scene, camera);
    india ??= loadIndia();
    onFrame(time, f.altitude);
    if (!reduced) request();
  }
  function scroll() {
    target = scrollTime(window.scrollY, document.documentElement.scrollHeight - window.innerHeight);
    request();
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    const ratio = Math.min(
      window.devicePixelRatio,
      compact ? 1.5 : 2,
      Math.sqrt(2400000 / (w * h)),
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
    reduced = state.prefersReducedMotion;
    request();
  });
  resize();
  time = target;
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
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}

export default function EarthScene({ onFrame }: { onFrame: Frame }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const fail = () => useAppStore.getState().setWebglSupported(false);
    if (!ref.current) return;
    try {
      return mount(ref.current, onFrame, fail);
    } catch {
      fail();
    }
  }, [onFrame]);
  return <canvas ref={ref} className="orbit-canvas" aria-hidden="true" />;
}
