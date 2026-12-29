import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type Material,
  type Texture,
} from 'three';

import lampLight from './lampLight.glsl?raw';

export type Surface = 'stone' | 'cliff' | 'floor' | 'earth' | 'wall' | 'leaf';
export type Dimensions = [number, number, number];
type Batch = {
  geometry: BufferGeometry;
  material: Material;
  transforms: Matrix4[];
  colors: Color[];
};

// Size the UVs in metres per instance so a lintel and a post have the same grain.
function surface(map: Texture, normalMap: Texture, metres: number) {
  const mat = new MeshLambertMaterial({ map, normalMap });
  mat.normalScale.setScalar(0.78);
  const mineral =
    metres === 2.7
      ? 'vec3(1.92,2.29,2.61)'
      : metres === 8
        ? 'vec3(1.08,1.26,1.43)'
        : metres === 6
          ? 'vec3(1.76,2.05,2.35)'
          : 'vec3(1.)';
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = 'varying vec3 stonePosition;\n' + shader.vertexShader;
    shader.fragmentShader = 'varying vec3 stonePosition;\n' + lampLight + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      outgoingLight+=diffuseColor.rgb*lampLight(stonePosition,inverseTransformDirection(normal,viewMatrix));
      #include <opaque_fragment>
    `,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      vec3 mineral = texture2D(map,vMapUv).rgb;
      float gray = dot(mineral,vec3(.299,.587,.114));
      diffuseColor.rgb *= mix(mineral,vec3(gray),.39) * ${mineral};
    `,
    );
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      stonePosition=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      vec3 extent = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec2 span = vec2(mix(extent.x, extent.z, abs(normal.x)),mix(extent.y,extent.z,abs(normal.y)));
      vMapUv = uv*max(span,vec2(.45))/${metres.toFixed(2)} + instanceMatrix[3].xy*.43;
      vNormalMapUv = vMapUv;
    `,
    );
  };
  mat.customProgramCacheKey = () => 'granite-' + metres;
  return mat;
}

export class Masonry {
  private seed = 8273;
  private batches = new Map<string, Batch>();
  private readonly shapes = new Map<string, BufferGeometry>();
  readonly materials: Record<Surface, Material>;
  constructor(textures: Record<string, Texture>) {
    const stone = (name: string, span: number) =>
      surface(textures[name]!, textures[name + 'Normal']!, span);
    this.materials = {
      stone: stone('stone', 2.7),
      cliff: stone('cliff', 8),
      earth: stone('earth', 7),
      floor: stone('floor', 6),
      wall: stone('wall', 5),
      leaf: new MeshLambertMaterial({ side: DoubleSide }),
    };
    this.shape('box', new BoxGeometry());
    this.shape('ball', new SphereGeometry(0.5, 9, 7));
    this.shape('shaft', new CylinderGeometry(0.46, 0.5, 1, 10));
    this.shape('rim', new TorusGeometry(0.44, 0.06, 7, 36));
    this.shape('disk', new CylinderGeometry(0.5, 0.5, 1, 36).rotateX(Math.PI / 2));
  }
  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  shape(name: string, geometry: BufferGeometry) {
    this.shapes.set(name, geometry);
  }
  put(
    shape: string,
    position: Dimensions,
    size: Dimensions,
    color: string,
    material: Surface = 'stone',
    rotation: Dimensions = [0, 0, 0],
  ) {
    const key = shape + ':' + material;
    let batch = this.batches.get(key);
    if (!batch) {
      const geometry = this.shapes.get(shape);
      if (!geometry) throw new Error('Unknown geometry ' + shape);
      batch = { geometry, material: this.materials[material], transforms: [], colors: [] };
      this.batches.set(key, batch);
    }
    batch.transforms.push(
      new Matrix4().compose(
        new Vector3(...position),
        new Quaternion().setFromEuler(new Euler(...rotation, 'YXZ')),
        new Vector3(...size),
      ),
    );
    batch.colors.push(new Color(color).multiplyScalar(0.79 + 0.32 * this.random()));
  }
  block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color = '#ead0af',
    mat: Surface = 'stone',
  ) {
    this.put('box', [x, y + h * 0.5, z], [w, h, d], color, mat);
  }
  assemble(scene: Scene) {
    for (const [key, b] of this.batches) {
      const instances = new InstancedMesh(b.geometry, b.material, b.transforms.length);
      instances.name = key;
      b.transforms.forEach((m, i) => {
        instances.setMatrixAt(i, m);
        instances.setColorAt(i, b.colors[i]!);
      });
      instances.castShadow = !key.startsWith('grass');
      instances.receiveShadow = true;
      scene.add(instances);
    }
    this.batches.clear();
  }
  dispose() {
    this.shapes.forEach((geometry) => geometry.dispose());
    Object.values(this.materials).forEach((material) => material.dispose());
  }
}
