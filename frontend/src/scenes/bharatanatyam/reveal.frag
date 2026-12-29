uniform float clock;
uniform float blaze;
uniform sampler2D portrait;
varying vec3 pos;

// Hotter, wider roots at the waterline. Each layer rises at a different
// speed and the column narrows as the flame sheds sparks.
float plume(vec2 p,float t,float phase){
  float h=p.y/(85.+blaze*558.);
  vec2 uv=vec2(p.x*.012+phase,p.y*.006-t);
  float eddy=noise(uv*.64);
  uv.x+=1.15*(eddy-.5);
  float roll=noise(uv*1.75+vec2(0.,eddy));
  uv+=vec2(roll-.5,eddy-.5)*.98;
  float curl=noise(uv*3.55+vec2(.0,t*.42));
  float grain=noise(uv*8.8+1.5*curl);
  float fine=noise(uv*19.+.96*roll);
  float turbulence=.43*eddy+.25*roll+.18*curl+.1*grain+.04*fine;
  float center=(eddy-.5)*91.+sin(h*8.-t*.69+phase)*34.;
  float radius=(72.+127.*blaze)*(1.-.49*min(h,1.));
  float side=abs(p.x-center)/radius;
  return turbulence*1.64-.43*h-.36*side*side-.08;
}
void main(){
  vec2 p=pos.xy;
  float t=clock*2.2;
  float h=p.y/(85.+blaze*558.);
  float a=plume(p,t,1.);
  float b=plume(vec2(-p.x*1.08,p.y*1.22),t*1.24,82.);
  float density=max(a,b)+.19*min(a,b);
  // Small-scale tendrils and hot patches from the existing fire reference.
  float streak=noise(p*.027-vec2(0.,5.6*clock));
  vec2 uv=vec2(.129+.102*sin(p.x*.014+streak*.68),.235+.06*sin(p.y*.021-t+streak));
  vec3 detail=texture2D(portrait,uv).rgb;
  density+=.16*(detail.g-.53)+.11*(streak-.5);
  density-=.54*smoothstep(.87,1.34,h);
  float heat=smoothstep(.17,.96,density);
  vec3 color=mix(vec3(.75,.05,.006),vec3(1.,.37,.025),smoothstep(.0,.34,heat));
  color=mix(color,vec3(1.,.82,.14),smoothstep(.36,.76,heat));
  color=mix(color,vec3(1.,1.,.88),smoothstep(.67,.98,heat));
  float halo=exp(-abs(p.x)*.007-h*1.3);
  float alpha=smoothstep(.11,.44,density);
  float fade=smoothstep(.0,.31,blaze)*(1.-smoothstep(.94,1.37,h));
  fade*=smoothstep(0.,9.+18.*streak,p.y);
  gl_FragColor=vec4(color+vec3(.76,.15,.01)*halo,fade*max(alpha,.65*halo));
}
