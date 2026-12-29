import { DoubleSide, ShaderMaterial, type Texture } from 'three';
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
         p.y+=fullness*(.017*folds+.021*flutter);
       #endif
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    fragmentShader: `
     varying vec2 label;
     varying vec3 n;
     uniform sampler2D portrait;
     uniform float clock;
     #ifdef TROUSERS
       varying float folds;
     #endif
     void main(){
       vec3 c=texture2D(portrait,label,-.32).rgb;
       vec3 soft=texture2D(portrait,label,1.25).rgb;
       c+=.27*(c-soft);
       float edge=pow(1.-abs(normalize(n).z),3.);
       float gold=smoothstep(.45,1.,c.g)*smoothstep(.75,1.,c.r);
       float glint=pow(max(0.,sin(76.*label.y+clock*4.+7.*n.x)),14.);
       c*=vec3(1.06,1.04,1.01)+.022*sin(clock*8.+n.x*3.);
       #ifdef TROUSERS
         vec3 N=normalize(n);
         float diffuse=max(0.,dot(N,normalize(vec3(.36,-.55,.8))));
         c*=.84+.19*diffuse+.13*folds;
         c+=vec3(1.,.43,.09)*(.19*edge+.09*gold*glint);
       #else
         c+=vec3(1.,.54,.11)*(.17*edge+.49*gold*glint);
       #endif
       gl_FragColor=vec4(c,1.);
     }`,
  });
  const { root, pivot, body, hand } = createRig(material, 1672, 941, 836, 790);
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
      [785, 75, 813, 70],
      [743, 126, 881, 128],
      [706, 181, 909, 168],
      [699, 217, 916, 205],
      [704, 252, 910, 243],
      [728, 305, 884, 273],
      [793, 292, 854, 284],
    ],
    0.36,
    -22,
    reverse,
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
    0.85,
    12,
    reverse,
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
  hand(
    wristL,
    [
      633, 448, 617, 451, 596, 444, 578, 436, 565, 421, 568, 418, 582, 428, 571, 410, 575, 408, 591,
      425, 582, 409, 586, 407, 602, 426, 620, 432, 628, 428,
    ],
  );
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
      [1008, 250, 1019, 285],
      [1029, 243, 1044, 266],
      [1044, 231, 1055, 254],
      [1056, 236, 1060, 247],
    ],
    0.94,
  );
  const wristR = pivot(elbowR, 1048, 244);
  hand(
    wristR,
    [
      1041, 238, 1052, 226, 1059, 211, 1057, 190, 1061, 189, 1067, 208, 1071, 203, 1074, 207, 1069,
      226, 1075, 247, 1085, 259, 1082, 263, 1069, 254, 1061, 250, 1051, 252,
    ],
  );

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
