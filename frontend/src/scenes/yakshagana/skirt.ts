import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  ShaderMaterial,
  Vector4,
  type Texture,
} from 'three';
import vertexShader from './silk.vert?raw';
import fragmentShader from './silk.frag?raw';

// Both layers share one draw call. The inner gold facing extends just below
// the red outer cloth. Extra rows keep the narrow woven borders in profile.
export function makeSkirt(map: Texture, clock: { value: number }) {
  const cloth = new Vector4();
  const positions: number[] = [],
    indices: number[] = [];
  const segments = 192;
  const lengths = [
    0, 0.04, 0.09, 0.15, 0.22, 0.29, 0.36, 0.43, 0.5, 0.57, 0.64, 0.71, 0.78, 0.85, 0.88, 0.9, 0.92,
    0.94, 0.96, 0.98, 0.99, 1,
  ];
  for (const layer of [0, 1]) {
    for (const [row, length] of lengths.entries()) {
      for (let i = 0; i <= segments; i++) {
        const k = positions.length / 3;
        positions.push((i / segments) * Math.PI * 2, length, layer);
        if (row && i)
          indices.push(k - segments - 2, k - 1, k, k, k - segments - 1, k - segments - 2);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  const material = new ShaderMaterial({
    uniforms: { portrait: { value: map }, clock, cloth: { value: cloth } },
    side: DoubleSide,
    vertexShader,
    fragmentShader,
  });
  const mesh = new Mesh(geometry, material);
  // The vertex shader expands the pattern into the finished garment.
  mesh.frustumCulled = false;
  return { mesh, cloth };
}
