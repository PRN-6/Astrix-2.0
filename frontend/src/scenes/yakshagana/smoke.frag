uniform float clock, blaze, revealProgress;
uniform sampler2D portrait;
varying vec3 pos;
void main(){
  float t=clock;
  vec2 uv=pos.xy/1250.;
  vec2 p=uv*vec2(3.7,3.)-vec2(.026,.092)*t;
  float a=noise(p);
  float b=noise(p*2.53+a*1.66);
  float haze=.55*a+.32*b+.13*noise(p*7.45+b*2.);
  float glow=exp(-abs(uv.y)*3.6-abs(uv.x)*.34);
  // The empty strip left of the dancer supplies the photograph's smoke grain.
  vec2 smoke=vec2(.17+.141*sin(uv.x*5.+.65*b),.431+abs(uv.y)*.56+.12*haze);
  vec3 cloud=texture2D(portrait,smoke).rgb;
  vec3 light=vec3(.99,.41,.115);
  vec3 c=vec3(.021,.011,.009)+cloud*(.18+.85*haze);
  c+=light*(.32+1.02*haze)*glow;
  c+=light*pow(haze,4.)*.41*exp(-abs(uv.y));
  c*=1.-.37*revealProgress;
  c+=light*blaze*exp(-length(uv-vec2(0.,.42))*1.75)*(.44+.65*haze);
  float overhead=smoothstep(610.,1470.,abs(cameraPosition.y));
  gl_FragColor=vec4(mix(c,vec3(.032,.012,.006),overhead),1.);
}
