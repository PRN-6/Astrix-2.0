import { DoubleSide, ShaderMaterial, type Texture } from 'three';
import light from '../performer/light.glsl?raw';
import { faceRelief } from '../performer/face';
import { anatomy } from './anatomy';
import { limbs } from './limbs';
import { silkFan } from './fan';

// Joint origins and cross sections in the supplied 712 × 772 reference.
export function dancer(photo: Texture, clock: { value: number }) {
  const silk = new ShaderMaterial({
    side: DoubleSide,
    uniforms: { photo: { value: photo }, clock },
    vertexShader: `
      varying vec2 label;
      varying vec3 N;
      #include <skinning_pars_vertex>
      void main(){
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        label=uv;
        N=normalMatrix*objectNormal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
      }`,
    fragmentShader: `
      ${light}
      uniform sampler2D photo;
      uniform float clock;
      varying vec2 label;
      varying vec3 N;
      void main(){
        vec3 c=texture2D(photo,label,-.38).rgb;
        c+=.16*(c-texture2D(photo,label,1.35).rgb);
        vec2 px=vec2(label.x*712.,(1.-label.y)*772.);
        bool face=px.x>300.&&px.x<373.&&px.y>63.&&px.y<146.;
        bool arm=px.x<161.||px.x>454.||(px.y<158.&&px.x<268.);
        c=firelight(c,N,clock,px,face||arm||px.y>675.?1.:0.);
        if(face){
          float close=blink(clock+.8);
          c=eyelid(c,px-vec2(334.,92.),.24,close,vec3(.78,.34,.12));
          c=eyelid(c,(px-vec2(361.,100.))/vec2(.72,.82),.24,close,vec3(.76,.31,.09));
        }
        gl_FragColor=vec4(c,1.);
      }`,
  });

  const rig = anatomy();
  const { root, joint, surface } = rig;
  const hip = joint(root, 271, 338);
  const torso = joint(hip, 272, 313);
  const head = joint(torso, 315, 147);
  // Trace from the jasmine through the jaw and down to the belt in one
  // surface. Keep the face rigid and distribute the nod over the neckline.
  const features = faceRelief(350, 112, 0.27);
  surface(
    [head, torso, hip],
    [
      [311, 26, 325, 26, 0],
      [300, 29, 335, 29, 0],
      [288, 35, 347, 35, 0],
      [279, 44, 356, 44, 0],
      [273, 55, 364, 55, 0],
      [271, 65, 370, 65, 0],
      [273, 76, 372, 76, 0],
      [271, 86, 370, 86, 0],
      [266, 95, 368, 95, 0],
      [263, 108, 366, 108, 0],
      [264, 121, 361, 121, 0],
      [266, 131, 354, 131, 0],
      [272, 138, 346, 141, 0],
      [279, 139, 338, 146, 0],
      [278, 143, 331, 147, -1, 0.08],
      [275, 149, 328, 154, -2, 0.35],
      [265, 152, 330, 162, -2, 0.68],
      [250, 154, 338, 170, -3, 0.91],
      [230, 156, 347, 175, -4, 1],
      [215, 164, 361, 183, -5, 1],
      [200, 196, 365, 231, -6, 1],
      [199, 219, 350, 257, -6, 1],
      [205, 251, 338, 281, -5, 1.12],
      [210, 278, 340, 293, -5, 1.45],
      [214, 310, 336, 304, -4, 1.91],
      [223, 329, 331, 320, -4, 2],
    ],
    0.71,
    (x, y) => (y < 144 ? 0.56 * features(x, y) : 0),
  );
  // The pendant on the far side hangs behind the jaw.
  surface(
    [head],
    [
      [349, 130, 355, 130, -4],
      [350, 140, 355, 140, -4],
      [346, 146, 358, 146, -4],
      [344, 151, 358, 151, -4],
      [350, 154, 353, 154, -4],
    ],
  );
  const { left, elbow, palm, nearFinger, right, reach, wrist, farFinger, rear, front } = limbs(
    rig,
    hip,
    torso,
  );

  surface(
    [hip],
    [
      [219, 321, 337, 302, 49],
      [218, 344, 347, 324, 49],
      [221, 369, 331, 344, 49],
      [228, 388, 309, 382, 49],
      [243, 400, 299, 396, 49],
      [261, 405, 282, 403, 49],
    ],
    0.4,
  );
  const { fan, open } = silkFan(photo);
  hip.add(fan);
  const mesh = rig.bind(silk);
  root.scale.setScalar(0.86);
  return {
    root,
    mesh,
    rear,
    front,
    pose(time: number, match = 0) {
      const t = (time * Math.PI) / 3.7;
      const free = 1 - 0.86 * match;
      const shift = Math.sin(t) * free,
        beat = Math.sin(4 * t) * free,
        sway = Math.sin(2 * t) * free,
        lift = Math.sin(t) ** 2 * free;
      hip.position.set(-55 + 13 * shift, 363 - 12 * lift + 3 * beat, 0);
      hip.rotation.z = 0.044 * shift;
      torso.rotation.set(0.022 * beat, 0.045 * sway, -0.089 * shift + 0.022 * sway + 0.105 * match);
      head.rotation.set(0.035 * beat, -0.08 * shift, 0.073 * sway - 0.04 * shift);
      // Bring the folded elbow forward to meet the raised Yakshagana arm.
      left.rotation.set(0, 0.12 * match, 0.065 * sway + 0.08 * match);
      elbow.rotation.z = -0.092 * sway + 0.23 * match;
      palm.rotation.z = 0.1 * beat - 0.18 * match;
      right.rotation.set(
        0.067 * sway,
        0.07 * shift + 0.25 * match,
        (0.25 * shift + 0.083 * sway) * free + 0.044 * match,
      );
      reach.rotation.y = 0.08 * match;
      reach.rotation.z = (0.19 * shift - 0.112 * sway) * free - 0.059 * match;
      wrist.rotation.z = 0.22 * sway + 0.09 * beat;
      // Keep each hand shape intact with a small articulation at the knuckle.
      nearFinger.rotation.z = 0.052 * sway;
      farFinger.rotation.z = -0.055 * beat;
      // Resolve ankle targets in hip space, compensating for the torso sway.
      const cos = Math.cos(hip.rotation.z),
        sin = Math.sin(hip.rotation.z);
      const anchor = (ankle: typeof front, x: number, y: number, a: number) => {
        const dx = x - hip.position.x,
          dy = y - hip.position.y;
        ankle.position.set(cos * dx + sin * dy, cos * dy - sin * dx, 0);
        ankle.rotation.z = a - hip.rotation.z;
      };
      anchor(rear, -24 - 7 * lift, 28 + 1.2 * lift, -0.04 * lift);
      anchor(front, 29, 44, 0.014 * beat);
      open.value = (0.72 * Math.sin(t - 0.23) + 0.17 * Math.sin(4 * t - 0.4)) * free;
    },
  };
}
