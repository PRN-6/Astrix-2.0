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
        c+=.24*(c-texture2D(photo,label,1.35).rgb);
        vec2 px=vec2(label.x*712.,(1.-label.y)*772.);
        bool face=px.x>300.&&px.x<373.&&px.y>63.&&px.y<146.;
        bool arm=px.x<161.||px.x>454.;
        c=firelight(c,N,clock,px,face||arm||px.y>675.?1.:0.);
        if(face){
          float close=blink(clock+.8);
          c=eyelid(c,px-vec2(332.,92.),.24,close,vec3(.78,.34,.12));
          c=eyelid(c,px-vec2(361.,100.),.24,close,vec3(.76,.31,.09));
        }
        gl_FragColor=vec4(c,1.);
      }`,
  });

  const rig = anatomy();
  const { root, joint, surface } = rig;
  const hip = joint(root, 271, 338);
  const torso = joint(hip, 272, 313);
  const head = joint(torso, 315, 147);
  // A continuous neckline connects the jewellery, shoulders and waist.
  surface(
    [hip, torso, head],
    [
      [224, 330, 332, 307, 0, 0],
      [213, 310, 338, 294, 0, 0.24],
      [204, 259, 338, 279, 0, 0.79],
      [200, 222, 356, 250, 0, 1],
      [208, 174, 371, 178, 0, 1],
      [242, 157, 348, 169, 0, 1],
      [286, 153, 338, 161, 0, 1.19],
      [295, 146, 340, 153, 0, 1.42],
      [298, 119, 349, 135, 0, 2],
    ],
    0.75,
  );
  surface(
    [head],
    [
      [304, 25, 327, 26, -17],
      [286, 34, 351, 38, -17],
      [273, 53, 346, 55, -17],
      [272, 77, 327, 77, -17],
      [264, 108, 306, 105, -17],
      [265, 129, 292, 132, -17],
      [273, 139, 283, 139, -17],
    ],
  );
  surface(
    [head],
    [
      [311, 35, 333, 37, 20],
      [293, 48, 357, 48, 20],
      [282, 71, 370, 63, 20],
      [281, 95, 370, 87, 20],
      [288, 111, 366, 111, 20],
      [293, 130, 353, 134, 20],
      [310, 142, 345, 145, 20],
      [328, 147, 340, 147, 20],
    ],
    0.95,
    faceRelief(350, 112, 0.27),
  );
  surface(
    [head],
    [
      [286, 98, 295, 96, 52],
      [286, 118, 299, 116, 52],
      [284, 131, 298, 133, 52],
      [287, 135, 297, 136, 52],
    ],
  );
  surface(
    [head],
    [
      [353, 129, 357, 129, -3],
      [347, 148, 357, 147, -3],
      [350, 152, 356, 151, -3],
    ],
  );
  const { left, elbow, palm, right, reach, wrist, rear, front } = limbs(rig, hip, torso);

  surface(
    [hip],
    [
      [219, 321, 337, 302, 88],
      [218, 344, 347, 324, 88],
      [221, 369, 331, 344, 88],
      [228, 388, 309, 382, 88],
      [243, 400, 299, 396, 88],
      [261, 405, 282, 403, 88],
    ],
    0.65,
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
      head.rotation.set(0.055 * beat, -0.115 * shift, 0.125 * sway);
      // Bring the folded elbow forward to meet the raised Yakshagana arm.
      left.rotation.set(0, 0.79 * match, 0.085 * sway + 0.19 * match);
      elbow.rotation.z = -0.15 * sway + 1.125 * match;
      palm.rotation.z = 0.16 * beat - 0.91 * match;
      right.rotation.set(
        0.067 * sway,
        0.07 * shift + 0.55 * match,
        (0.25 * shift + 0.083 * sway) * free + 0.044 * match,
      );
      reach.rotation.y = 0.08 * match;
      reach.rotation.z = (0.19 * shift - 0.112 * sway) * free - 0.059 * match;
      wrist.rotation.z = 0.32 * sway + 0.14 * beat;
      // Resolve ankle targets in hip space, compensating for the torso sway.
      const cos = Math.cos(hip.rotation.z),
        sin = Math.sin(hip.rotation.z);
      const anchor = (ankle: typeof front, x: number, y: number, a: number) => {
        const dx = x - hip.position.x,
          dy = y - hip.position.y;
        ankle.position.set(cos * dx + sin * dy, cos * dy - sin * dx, 0);
        ankle.rotation.z = a - hip.rotation.z;
      };
      anchor(rear, -24 - 16 * lift, 32 + 6 * lift, -0.13 * lift);
      anchor(front, 29, 44, 0.028 * beat);
      open.value = 0.78 * shift + 0.22 * beat;
    },
  };
}
