import { useEffect, useRef } from 'react';
import { WebGLRenderer } from 'three';
import { useAppStore } from '../../stores/appStore';
import { createLandscape } from './landscape';
import { stopAt, tourPosition, viewpoint } from './tour';

type Props = {
  onFrame: (index: number) => void;
  onError: () => void;
  onProgress?: (progress: number, label: string) => void;
};

function mount(canvas: HTMLCanvasElement, { onFrame, onError, onProgress }: Props) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.debug.onShaderError = onError;
  const landscape = createLandscape(renderer);
  let closed = false,
    frame = 0,
    previous = 0,
    elapsed = 0,
    ready = false;
  let angle = 0,
    drag = 0,
    pointer: number | undefined,
    origin = 0;
  let reduced = useAppStore.getState().prefersReducedMotion;
  let target = 0,
    position = 0;
  function request() {
    if (!frame && !closed && ready && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    const dt = previous ? Math.min(0.07, (now - previous) / 1000) : 0;
    previous = now;
    if (!reduced) elapsed += dt;
    position =
      reduced || Math.abs(target - position) < 0.00005
        ? target
        : position + (target - position) * -Math.expm1(-6 * dt);
    angle = reduced ? drag : angle + (drag - angle) * -Math.expm1(-11 * dt);
    const v = viewpoint(position, canvas.width / canvas.height);
    // Reduce the sideways orbit in the colonnades to stay inside the aisle.
    const clearance = Math.min(1, 0.28 + Math.abs(position - 1) * 1.6);
    const yaw = angle * clearance + (reduced ? 0 : Math.sin(elapsed * 0.17) * 0.009);
    landscape.draw(v, yaw, elapsed, false);
    onFrame(stopAt(position));
    if (!reduced) request();
  }
  function scroll() {
    target = tourPosition(
      window.scrollY,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    request();
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    const ratio = Math.min(window.devicePixelRatio, 1.6, Math.sqrt(1850000 / (w * h)));
    renderer.setSize(w * ratio, h * ratio, false);
    scroll();
  }
  function start(event: PointerEvent) {
    if (!event.isPrimary) return;
    pointer = event.pointerId;
    origin = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent) {
    if (pointer !== event.pointerId) return;
    drag = Math.max(
      -0.58,
      Math.min(0.58, drag + ((event.clientX - origin) / canvas.clientWidth) * 1.3),
    );
    origin = event.clientX;
    request();
  }
  function end() {
    pointer = undefined;
  }
  function recenter() {
    drag = 0;
    request();
  }
  function visibility() {
    cancelAnimationFrame(frame);
    frame = previous = 0;
    request();
  }
  const unsubscribe = useAppStore.subscribe((state) => {
    reduced = state.prefersReducedMotion;
    request();
  });
  resize();
  position = target;
  window.addEventListener('scroll', scroll, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', visibility);
  canvas.addEventListener('pointerdown', start);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('lostpointercapture', end);
  canvas.addEventListener('dblclick', recenter);
  canvas.addEventListener('webglcontextlost', onError);
  void landscape
    .load(onProgress)
    .then(() => {
      ready = true;
      request();
    })
    .catch(() => {
      if (!closed) onError();
    });
  return () => {
    closed = true;
    unsubscribe();
    window.removeEventListener('scroll', scroll);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', visibility);
    canvas.removeEventListener('pointerdown', start);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('lostpointercapture', end);
    canvas.removeEventListener('dblclick', recenter);
    canvas.removeEventListener('webglcontextlost', onError);
    cancelAnimationFrame(frame);
    landscape.dispose();
    renderer.dispose();
  };
}

export default function HampiScene({ onFrame, onError, onProgress }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    try {
      return mount(ref.current, { onFrame, onError, onProgress });
    } catch {
      onError();
    }
  }, [onFrame, onError, onProgress]);
  return <canvas ref={ref} aria-hidden="true" className="hampi-view" />;
}
