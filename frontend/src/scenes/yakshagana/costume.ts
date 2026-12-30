import { DoubleSide, ShaderMaterial, type Texture } from 'three';
import light from '../performer/light.glsl?raw';
import { faceRelief } from '../performer/face';
import { hand } from './hands';
import { createRig } from './rig';
import { makeSkirt } from './skirt';

export function costume(map: Texture, clock: { value: number }) {
  const material = new ShaderMaterial({
    side: DoubleSide,
    uniforms: { portrait: { value: map }, clock },
    vertexShader: `
     varying vec2 label;
     varying vec3 n;
     #ifdef TROUSERS
       uniform float clock;
       varying float folds;
       varying vec3 fabric;
       varying vec3 drape;
     #endif
     void main(){
       label=uv;
       n=normalMatrix*normal;
       vec3 p=position;
       #ifdef TROUSERS
         float a=atan(p.x,p.z+.00001);
         float fullness=smoothstep(20.,62.,length(p.xz));
         float flutter=sin(clock*4.488+3.*a+5.*p.y);
         float creases=11.*a+3.6*p.y+.7*sin(4.*a+5.*p.y)+.28*flutter;
         folds=fullness*(sin(creases)+.45*cos(17.*a-4.*p.y)+.23*sin(6.*a+18.*p.y));
         p.xz*=1.+.062*folds;
         p.y+=fullness*(.013*folds+.015*flutter);
         fabric=vec3(sin(a),cos(a),-position.y);
         drape=(modelViewMatrix*vec4(p,1.)).xyz;
       #endif
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    fragmentShader: `
     ${light}
     varying vec2 label;
     varying vec3 n;
     uniform sampler2D portrait;
     uniform float clock;
     #ifdef TROUSERS
       varying float folds;
       varying vec3 fabric;
       varying vec3 drape;
     #endif
     void main(){
       vec3 c=texture2D(portrait,label,-.32).rgb;
       vec3 soft=texture2D(portrait,label,1.25).rgb;
       c+=.27*(c-soft);
       vec2 px=vec2(label.x*1672.,(1.-label.y)*941.);
       #ifdef TROUSERS
         // The red silk and its paired gold cords wrap around the actual
         // thigh and shin instead of stretching a photographed seam.
         float shin=step(580.,px.y);
         float a=atan(fabric.x,fabric.y+.0001);
         float v=fabric.z-.008*folds+.024*sin(3.*a+fabric.z*4.);
         float start=mix(.825,.53,shin);
         // Continue the red knee binding onto the upper shin so a raised
         // leg reads as a single gathered dhoti at the bend.
         float wrap=shin*(1.-smoothstep(.17,.27,v+.023*folds));
         float red=max(wrap,smoothstep(start-.017,start+.017,v));
         float border=min(abs(v-start-.045),abs(v-start-.141));
         float cord=1.-smoothstep(.006,.017,border);
         float leaf=pow(abs(sin(27.*a+4.*v)),4.)*(1.-smoothstep(.011,.047,abs(v-start-.092)));
         vec3 madder=vec3(.535,.022,.009);
         vec3 yellow=vec3(.99,.502,.048);
         vec3 dyed=mix(yellow,madder,red)*(.59+.43*c.r+.21*(c.g-.4));
         float diamond=abs(fract(12.*a/3.141593)-.5)+abs((v-start-.092)*12.);
         float stitch=1.-smoothstep(.028,.11,abs(diamond-.42));
         float welt=shin*(1.-smoothstep(.004,.019,abs(v-.144)));
         float thread=clamp(.82*cord+.57*leaf+.53*stitch+.64*welt,0.,1.);
         dyed=mix(dyed,vec3(1.,.705,.19),thread);
         vec3 silkNormal=normalize(cross(dFdx(drape),dFdy(drape)));
         float gloss=pow(max(0.,dot(silkNormal,normalize(vec3(.29,.16,1.)))),8.);
         float valley=.88+.157*folds+.086*sin(a*19.+6.*v)+.06*cos(a*47.-13.*v);
         valley*=1.-.23*wrap;
         valley+=.031*sin(87.*a+9.*v+1.3*folds);
         c=firelight(dyed,silkNormal,clock,px,.46)*valley;
         c+=vec3(1.,.68,.29)*gloss*(.105+.3*thread);
       #else
         bool face=px.x>789.&&px.x<848.&&px.y>222.&&px.y<303.;
         bool arm=px.x<697.||px.x>977.;
         float skin=face||arm?1.:0.;
         if(arm){
           // Replace the dark background at the curved forearm edges
           // with reflected light, keeping the original wrist jewellery.
           float palm=max(1.-smoothstep(613.,623.,px.x),smoothstep(1049.,1059.,px.x));
           float ends=max(1.-smoothstep(575.,595.,px.x),1.-smoothstep(208.,227.,px.y));
           vec3 skinTone=mix(vec3(.64,.205,.067),vec3(.82,.195,.06),ends);
           c=mix(skinTone,c,smoothstep(.26,.56,c.r));
           c=mix(c,skinTone,.24*palm);
           c*=.84+.17*abs(normalize(n).z);
         }
         c=firelight(c,n,clock,px,skin);
         if(face){
           // Keep bright makeup legible under the moving rim light.
           c+=.11*(c-soft)*smoothstep(227.,240.,px.y);
           float close=blink(clock);
           c=eyelid(c,px-vec2(808.,251.),-.1,close,vec3(.86,.39,.12));
           c=eyelid(c,px-vec2(834.,248.),-.1,close,vec3(.84,.36,.1));
         }
       #endif
       gl_FragColor=vec4(c,1.);
     }`,
  });
  const { root, pivot, body } = createRig(material, 1672, 941, 836, 790);
  const reverse = new ShaderMaterial({
    uniforms: material.uniforms,
    side: DoubleSide,
    vertexShader: material.vertexShader,
    fragmentShader: `
      varying vec2 label;
      varying vec3 n;
      uniform sampler2D portrait;
      void main(){
        vec2 px=vec2(label.x*1672.,(1.-label.y)*941.);
        vec2 q=px-vec2(811.,235.);
        float r=length(q),a=atan(q.x,q.y);
        vec3 trim=texture2D(portrait,vec2(.471+.019*sin(a*3.),.39+.068*sin(r*.04))).rgb;
        vec3 gold=vec3(.94,.48,.092);
        float ribs=pow(abs(cos(16.*a)),16.);
        float band=1.-smoothstep(1.,3.,abs(mod(r,32.)-16.));
        vec3 cloth=trim*.64+gold*(.67*ribs+.42*band);
        vec3 hair=vec3(.062,.022,.012)*(.85+.38*sin(px.x*1.7+sin(px.y*.15)));
        float centre=length(q*vec2(1.,.92));
        vec3 medallion=gold*(.75+.21*sin(centre*.7))*(.48+.52*pow(abs(sin(a*8.)),3.));
        float rim=1.-smoothstep(1.,3.,abs(centre-42.));
        hair+=rim*gold*.84+medallion*(1.-smoothstep(25.,31.,centre));
        vec3 crown=mix(hair,cloth,smoothstep(56.,62.,r));
        float sash=abs(abs(px.x-837.)-.43*abs(px.y-362.));
        vec3 tunic=mix(trim*.76,gold,1.-smoothstep(1.,3.,abs(sash-8.)));
        vec3 color=px.y<302.?crown:tunic;
        gl_FragColor=vec4(color+vec3(.21,.088,.011)*pow(1.-abs(normalize(n).z),2.),1.);
      }`,
  });
  const waist = pivot(root, 845, 458);
  const chest = pivot(waist, 845, 450);
  body(
    chest,
    [
      [810, 273, 841, 273],
      [789, 311, 871, 286],
      [757, 339, 900, 282],
      [746, 386, 914, 307],
      [756, 431, 921, 355],
      [788, 454, 907, 417],
      [805, 474, 900, 449],
      [839, 479, 866, 465],
    ],
    0.78,
    0,
    reverse,
  );
  const head = pivot(chest, 825, 309, 5);
  // Hair and headdress sit behind the painted face.
  body(
    head,
    [
      [798, 26, 799, 26],
      [793, 55, 805, 55],
      [786, 75, 813, 70],
      [767, 98, 848, 92],
      [743, 126, 881, 128],
      [719, 157, 896, 147],
      [706, 181, 909, 168],
      [699, 217, 916, 205],
      [704, 252, 910, 243],
      [717, 284, 899, 262],
      [724, 305, 890, 277],
      [793, 292, 854, 284],
    ],
    0.36,
    -22,
    reverse,
    (x, y) => {
      const angle = Math.atan2(x - 811, 234 - y);
      return 2.6 * Math.cos(32 * angle) * Math.min(1, Math.hypot(x - 811, y - 234) / 65);
    },
  );
  body(
    head,
    [
      [785, 193, 840, 185],
      [759, 239, 866, 218],
      [754, 291, 880, 273],
      [774, 326, 881, 309],
      [796, 339, 855, 328],
    ],
    0.84,
    -28,
    reverse,
  );
  body(
    head,
    [
      [801, 166, 819, 166],
      [771, 201, 852, 190],
      [769, 235, 862, 219],
      [779, 270, 858, 256],
      [797, 289, 847, 284],
      [796, 309, 851, 299],
      [814, 323, 836, 319],
    ],
    0.73,
    12,
    reverse,
    faceRelief(825, 261, -0.105),
  );
  const left = pivot(chest, 777, 348, -6);
  body(
    left,
    [
      [800, 345, 766, 326],
      [797, 362, 756, 327],
      [764, 399, 726, 362],
      [735, 421, 704, 383],
      [722, 429, 691, 398],
      [700, 419, 697, 414],
    ],
    0.92,
    -6,
  );
  const elbowL = pivot(left, 707, 412);
  body(
    elbowL,
    [
      [717, 410, 707, 393],
      [705, 428, 690, 396],
      [670, 441, 656, 413],
      [641, 449, 636, 424],
      [629, 453, 622, 428],
      [616, 446, 613, 434],
    ],
    0.97,
  );
  const wristL = pivot(elbowL, 628, 440);
  hand(wristL, material, false);
  const right = pivot(chest, 893, 317, -8);
  body(
    right,
    [
      [873, 302, 891, 347],
      [899, 283, 912, 348],
      [926, 278, 941, 335],
      [956, 275, 965, 326],
      [969, 268, 980, 309],
      [973, 284, 977, 300],
    ],
    0.96,
    -8,
  );
  const elbowR = pivot(right, 968, 289);
  body(
    elbowR,
    [
      [963, 276, 968, 303],
      [973, 267, 985, 303],
      [1008, 252, 1018, 283],
      [1029, 245, 1042, 265],
      [1044, 231, 1055, 254],
      [1056, 236, 1060, 247],
    ],
    0.94,
  );
  const wristR = pivot(elbowR, 1048, 244);
  hand(wristR, material, true);

  const skirt = pivot(waist, 842, 472);
  const { mesh, cloth } = makeSkirt(map, clock);
  skirt.add(mesh);
  body(
    waist,
    [
      [787, 442, 908, 416],
      [781, 455, 919, 438],
      [784, 481, 905, 464],
      [806, 491, 889, 484],
    ],
    1.18,
    19,
  );
  return {
    root,
    cloth,
    waist,
    chest,
    head,
    left,
    right,
    elbowL,
    elbowR,
    wristL,
    wristR,
    skirt,
    material,
  };
}
