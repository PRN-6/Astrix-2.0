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

export function moonlight(scene: Scene, sky: Texture, small: boolean) {
  const key = new DirectionalLight(0x86afff, 1.35);
  // Cache shadows around the gateway, colonnades and river steps.
  key.target.position.set(0, 5, -8);
  key.position.set(-104, 96, -74);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 2048 : 4096);
  Object.assign(key.shadow.camera, {
    near: 1,
    far: 385,
    left: -66,
    right: 66,
    bottom: -68,
    top: 68,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.064;
  key.shadow.bias = -0.00008;
  key.shadow.radius = 2;
  scene.add(key, key.target, new HemisphereLight(0x748eff, 0x413565, 0.41));
  scene.fog = new FogExp2(0x162e5b, 0.0052);
  const aspect = { value: 1 };
  const dome = new Mesh(
    new SphereGeometry(420, 40, 22),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: { sky: { value: sky }, aspect },
      vertexShader: `
      varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      }`,
      fragmentShader: `
      varying vec3 dir;
      uniform sampler2D sky;
      uniform float aspect;
      float hash(vec2 p){return fract(sin(dot(p,vec2(157.21,42.41)))*43758.54);}
      float stars(vec2 p) {
        vec2 cell=floor(p);
        vec2 center=.15+.7*vec2(hash(cell+1.),hash(cell+3.));
        float r=length(fract(p)-center);
        return smoothstep(.82,1.,hash(cell))*(.74*exp(-r*r*360.)+.065*exp(-r*r*31.));
      }
      void main(){
        vec3 ray=normalize(dir);
        float elevation=asin(ray.y);
        float azimuth=atan(ray.x,-ray.z);
        vec2 p=vec2(.6+(azimuth+.68)/6.283185,.501+max(0.,elevation-.1)/3.14159);
        vec3 cloud=texture2D(sky,p).rgb;
        vec3 lunar=normalize(vec3(mix(-.397,-.535,smoothstep(.48,1.15,aspect)),.218,-.817));
        float d=distance(ray,lunar);
        float haze=exp(-max(0.,elevation)*7.);
        vec3 col=mix(vec3(.001,.002,.012),vec3(.032,.087,.19),haze);
        float vapour=dot(cloud,vec3(.3,.55,.15));
        col+=cloud*vec3(.025,.055,.11)*(.4+1.5*exp(-d*6.));
        vec2 st=vec2(azimuth,elevation);
        float lights=stars(st*74.)+.38*stars(st*137.);
        col+=vec3(.65,.81,1.)*lights*smoothstep(.02,.25,elevation)*(1.-.68*vapour);
        col+=vec3(.45,.68,1.)*(.16*exp(-d*6.)+.75*exp(-d*36.));
        vec2 lunarUv=vec2(dot(ray,normalize(cross(lunar,vec3(0,1,0)))),ray.y-lunar.y);
        float maria=texture2D(sky,vec2(.28,.61)+lunarUv*4.).r;
        col=mix(col,vec3(.78,.89,1.)*(.86+.36*maria),1.-smoothstep(.017,.018,d));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  dome.onBeforeRender = (renderer) => {
    const { width, height } = renderer.domElement;
    aspect.value = width / height;
  };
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
    aspect: { value: 1 },
    depthTint: { value: new Color('#04112a') },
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
      uniform float time, aspect;
      void main(){
        vec2 p=point.xz;
        vec2 uv=projected.xy/projected.w*vec2(.5,-.5)+.5;
        vec2 wind=vec2(.015,-.008)*time;
        vec2 n=texture2D(noise,p*vec2(.034,.081)+wind).rg;
        n+=texture2D(noise,p.yx*vec2(.044,.017)-wind*.73).gr;
        n-=1.;
        vec3 view=normalize(cameraPosition-point);
        float edge=pow(1.-abs(view.y),3.);
        vec3 c=texture2D(image,clamp(uv+n*vec2(.011,.096),.002,.998)).rgb;
        vec3 reflected=reflect(-view,normalize(vec3(n.x*.13,1.,n.y*.25)));
        float glitter=pow(max(0.,dot(reflected,normalize(vec3(mix(-.397,-.535,smoothstep(.48,1.15,aspect)),.218,-.817)))),570.);
        c=mix(depthTint,c*vec3(.84,.88,.92),.46+.47*edge);
        // At steep angles the sky reflection gives way to ripples and shoals.
        float silt = texture2D(noise,p*.017).r;
        vec3 current = mix(vec3(.001,.004,.011),vec3(.006,.018,.043),silt);
        current += vec3(.02,.044,.082)*pow(max(0.,dot(n,vec2(-.59,.78))),2.);
        c=mix(c,current,.63*smoothstep(.53,.97,view.y));
        c+=vec3(.52,.75,1.)*glitter;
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
      uniforms.aspect.value = camera.aspect;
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
