import { useEffect, useRef } from 'react';
import { globeProjection, mapWidth, size } from './globeProjection';

export function LoadingEarth({ reduced }: { reduced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const image = new Image();
    image.crossOrigin = 'anonymous';
    let id = 0;
    let draw: FrameRequestCallback | undefined;
    function visibility() {
      cancelAnimationFrame(id);
      if (draw && !document.hidden) id = requestAnimationFrame(draw);
    }
    image.onload = () => {
      const atlas = document.createElement('canvas');
      atlas.width = mapWidth;
      atlas.height = mapWidth / 2;
      const source = atlas.getContext('2d');
      if (!source) return;
      source.drawImage(image, 0, 0, atlas.width, atlas.height);
      const pixels = new Uint32Array(
        source.getImageData(0, 0, atlas.width, atlas.height).data.buffer,
      );
      const frame = ctx.createImageData(size, size);
      const output = new Uint32Array(frame.data.buffer);
      const projection = globeProjection();
      let start = 0,
        last = -Infinity;
      draw = (now) => {
        start ||= now;
        if (now - last >= 30) {
          last = now;
          const shift = reduced ? 0 : Math.floor(((now - start) * mapWidth) / 24000);
          for (let i = 0; i < projection.length; i++) {
            const index = projection[i]!;
            if (index < 0) continue;
            const row = index - (index % mapWidth);
            output[i] = pixels[row + ((index + shift) % mapWidth)]!;
          }
          ctx.putImageData(frame, 0, 0);
        }
        if (!reduced && draw) id = requestAnimationFrame(draw);
      };
      visibility();
    };
    image.src = '/textures/orbit/land-small.jpg';
    document.addEventListener('visibilitychange', visibility);
    return () => {
      image.onload = null;
      cancelAnimationFrame(id);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [reduced]);
  return (
    <div className="loading-earth" aria-hidden="true">
      <canvas width={size} height={size} ref={canvas} />
    </div>
  );
}
