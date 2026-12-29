import {
  BackSide,
  Color,
  DirectionalLight,
  FogExp2,
  HemisphereLight,
  Mesh,
  PlaneGeometry,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderTarget,
  type Texture,
  type WebGLRenderer,
} from 'three';

export function sunlight(scene: Scene, sky: Texture, small: boolean) {
  const key = new DirectionalLight(0xffdda6, 4.9);
  // Render the static shadow map once for all four viewpoints.
  key.target.position.set(70, 2, -5);
  key.position.set(-63, 110, 93);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 2048 : 4096);
  Object.assign(key.shadow.camera, {
    near: 1,
    far: 385,
    left: -102,
    right: 102,
    bottom: -109,
    top: 109,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.064;
  key.shadow.bias = -0.00008;
  key.shadow.radius = 2;
  scene.add(key, key.target, new HemisphereLight(0xe6edff, 0xbc9580, 1.27));
  scene.fog = new FogExp2(0xffcd98, 0.00425);
  const dome = new Mesh(
    new SphereGeometry(420, 40, 22),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: { sky: { value: sky } },
      vertexShader: `
      varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      }`,
      fragmentShader: `
      varying vec3 dir;
      uniform sampler2D sky;
      void main(){
        vec3 ray=normalize(dir);
        float elevation=asin(ray.y);
        float azimuth=atan(ray.x,-ray.z);
        vec2 p=vec2(.6+(azimuth+.68)/6.283185,.501+max(0.,elevation-.1)/3.14159);
        vec3 cloud=texture2D(sky,p).rgb;
        float d=distance(ray,normalize(vec3(-.59,.198,-.778)));
        float horizon=exp(-max(0.,elevation)*3.2);
        vec3 col=pow(cloud,vec3(1.15))*vec3(.98,.95,.98);
        col+=vec3(1.,.51,.17)*horizon*.46;
        col=mix(col,vec3(.96,.61,.29),1.-smoothstep(.025,.149,elevation));
        col+=vec3(1.,.48,.125)*(.24*exp(-d*2.7)+1.04*exp(-d*13.)+1.65*exp(-d*37.));
        col+=vec3(1.,.94,.7)*2.*(1.-smoothstep(.022,.023,d));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  dome.frustumCulled = false;
  scene.add(dome);
  return key;
}

export function river(scene: Scene, small: boolean, noise: Texture) {
  const reflection = new WebGLRenderTarget(small ? 512 : 1024, small ? 384 : 640);
  const mirror = new PerspectiveCamera();
  const aim = new Vector3();
  const uniforms = {
    image: { value: reflection.texture },
    noise: { value: noise },
    time: { value: 0 },
    depthTint: { value: new Color('#496258') },
  };
  const surface = new Mesh(
    new PlaneGeometry(500, 220),
    new ShaderMaterial({
      uniforms,
      vertexShader: `
      varying vec4 projected;
      varying vec3 point;
      void main(){
        point=(modelMatrix*vec4(position,1.)).xyz;
        projected=projectionMatrix*viewMatrix*vec4(point,1.);
        gl_Position=projected;
      }`,
      fragmentShader: `
      varying vec4 projected;
      varying vec3 point;
      uniform sampler2D image,noise;
      uniform vec3 depthTint;
      uniform float time;
      void main(){
        vec2 p=point.xz;
        vec2 uv=projected.xy/projected.w*vec2(.5,-.5)+.5;
        vec2 wind=vec2(.015,-.008)*time;
        vec2 n=texture2D(noise,p*vec2(.034,.081)+wind).rg;
        n+=texture2D(noise,p.yx*vec2(.044,.017)-wind*.73).gr;
        n-=1.;
        vec3 view=normalize(cameraPosition-point);
        float edge=pow(1.-abs(view.y),3.);
        vec3 c=texture2D(image,clamp(uv+n*vec2(.015,.073),.002,.998)).rgb;
        vec3 reflected=reflect(-view,normalize(vec3(n.x*.13,1.,n.y*.25)));
        float glitter=pow(max(0.,dot(reflected,normalize(vec3(-.59,.198,-.778)))),570.);
        c=mix(depthTint,c*vec3(.84,.88,.92),.46+.47*edge);
        // At steep angles the sky reflection gives way to ripples and shoals.
        float silt = texture2D(noise,p*.017).r;
        vec3 current = mix(vec3(.032,.113,.102),vec3(.13,.225,.175),silt);
        current += vec3(.27,.32,.29)*pow(max(0.,dot(n,vec2(-.59,.78))),2.);
        c=mix(c,current,.63*smoothstep(.53,.97,view.y));
        c+=vec3(2.,1.,.35)*glitter;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  surface.rotation.x = -Math.PI / 2;
  surface.position.set(70, 0.05, 125);
  scene.add(surface);
  return {
    update(renderer: WebGLRenderer, camera: PerspectiveCamera, time: number, visible: boolean) {
      surface.visible = false;
      if (!visible) return;
      uniforms.time.value = time;
      mirror.copy(camera);
      mirror.position.y = 0.1 - camera.position.y;
      camera.getWorldDirection(aim);
      aim.y *= -1;
      mirror.lookAt(aim.add(mirror.position));
      renderer.setRenderTarget(reflection);
      renderer.render(scene, mirror);
      renderer.setRenderTarget(null);
      surface.visible = true;
    },
    dispose() {
      reflection.dispose();
    },
  };
}
