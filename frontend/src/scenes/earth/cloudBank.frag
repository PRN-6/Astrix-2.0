uniform highp sampler3D weather;
uniform float depth;
uniform float aspect;
uniform float wind;
uniform float warmth;
uniform float coverage;
varying vec2 screen;

// Rotate successive noise octaves to suppress the lattice axes.
const mat3 turn = mat3(.00,.80,.60, -.80,.36,-.48, -.60,-.48,.64);
float noiseAt(vec3 p) {
  return textureLod(weather,p/64.,0.).r-.5;
}
float billows(vec3 p) {
  return .63*noiseAt(p)+.32*noiseAt(turn*p*2.13);
}
float profile(vec3 p) {
  // Two broken decks separated by a thick middle bank. The lower opening
  // widens off centre so individual wisps trail across the water.
  float core = smoothstep(.77,1.18,p.z)*(1.-smoothstep(1.25,1.68,p.z));
  vec2 centre=vec2(.09*sin(4.7*p.z),.085*cos(p.z*3.2));
  float gap=1.-smoothstep(.025,.44,length(p.xy-centre));
  return .046+.145*core-.255*gap*(1.-core)+.055*smoothstep(1.48,1.87,p.z)
         -.26*smoothstep(2.23,2.65,p.z);
}
void main(){
  vec2 view=screen*vec2(aspect,1.);
  float angle=.19*depth;
  vec2 ray=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*view*1.32;
  float pathScale=sqrt(1.+dot(ray,ray));
  vec2 sway=vec2(.073*sin(depth*3.1),.047*cos(depth*3.9));
  float start=max(.0,-depth);
  float end=min(1.5,2.6-depth);
  if(end<=start || coverage<=.0){gl_FragColor=vec4(0.);return;}
  float stride=(end-start)/float(STEPS);
  vec3 h=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  float jitter=fract((h.x+h.y)*h.z);
  float transmittance=1.;
  vec3 result=vec3(0.);
  vec3 sun=normalize(vec3(-.68,.58,-.46));
  vec3 dark=mix(vec3(.012,.054,.145),vec3(.096,.029,.016),warmth);
  vec3 bright=mix(vec3(.48,.78,1.22),vec3(1.13,.49,.16),warmth);
  float rim=pow(max(0.,dot(normalize(vec3(ray,1.)),vec3(-.49,.48,.72))),5.);

  for(int i=0;i<STEPS;i++){
    float d=start+(float(i)+jitter)*stride;
    vec3 p=vec3(sway+ray*d,depth+d);
    vec3 q=p*vec3(8.8,8.8,7.4)+vec3(12.7,21.3,6.7);
    q.xy+=vec2(.09*sin(.21*wind+p.z*2.),.15*cos(.16*wind+p.z));
    q+=.49*vec3(noiseAt(q.yzx*.75),noiseAt(q.zxy*.81),noiseAt(q*.73));
    float base=profile(p)+billows(q);
    if(base<-.15)continue;
    vec3 detail=turn*q*4.21;
    float field=base+.17*noiseAt(detail)+.087*noiseAt(turn*detail*2.17)+.04*noiseAt(detail*4.43);
    float density=smoothstep(.025,.26,field);
    density*=smoothstep(.035,.385,d)*smoothstep(0.,.32,p.z)*(1.-smoothstep(.48,1.5,d));
    if(density<.001) continue;

    // Sample towards the sun at two distances for a bright rim and shaded interior.
    float facing=clamp(.44+2.6*(field-profile(p+sun*.042)-billows(q+sun*.36)),0.,1.);
    float shadow=exp(-4.6*max(0.,profile(p+sun*.12)+billows(q+sun*1.02)));
    float light=(.08+.92*facing)*(.11+.89*shadow);
    vec3 scatter=mix(dark,bright,light);
    scatter+=bright*(.28*rim+.14*(1.-density))*shadow;
    float opacity=1.-exp(-density*stride*pathScale*14.*coverage);
    result+=scatter*opacity*transmittance;
    transmittance*=1.-opacity;
    if(transmittance<.006) break;
  }
  gl_FragColor=vec4(result,1.-transmittance);
}
