uniform sampler2D reflection;
uniform float clock;
uniform float stepTime;
uniform vec4 feet;
uniform vec2 weight;
uniform float conversion;
uniform mat4 mirror;
varying vec3 pos;
float wake(vec2 p,float age){
  float r=length(p);
  float front=r-age*195.;
  float train=sin(.23*front)+.27*sin(.38*front+age*4.5);
  return train*exp(-abs(front)*.027-age*1.1)*smoothstep(0.,.045,age);
}
float stamp(vec2 p,float side,float phase){
   float age=mod(clock+stepTime*(phase+.32),stepTime*2.);
  return wake(p-vec2(72.*side,15.),age);
}
void main(){
  vec2 p=pos.xz;
  vec4 projected=mirror*vec4(pos,1.);
  vec2 uv=projected.xy/projected.w*.5+.5;
  float r=length(p);
  float ring=abs(r-998.);
  float t=clock;
  float ripples=stamp(p,1.,-.63)+stamp(p,-1.,.37)
              +.62*(stamp(p,1.,-.88)+stamp(p,-1.,.12));
  float next=smoothstep(.0,.22,conversion);
  vec2 offsetA=p-feet.xy, offsetB=p-feet.zw;
  float nearA=length(offsetA*vec2(1.18,.82)), nearB=length(offsetB*vec2(1.12,.79));
  float danceWake=wake(offsetA,mod(clock+1.85,3.7))+.56*wake(offsetB,mod(clock,3.7));
  ripples=ripples*(1.-next)+danceWake*smoothstep(.76,1.,conversion);
  vec2 q=p*vec2(.026,.047);
  float a=noise(q*.42+vec2(.31*t,.52*t));
  float b=noise(q+vec2(a*2.,-.8*t));
  float c=noise(q*vec2(1.8,2.4)+b+t*.62);
  float capillary=noise(q*vec2(2.35,5.2)-vec2(t*.61,t*1.15)+a*2.25);
  float wave=(.64*a+.62*b+.39*c-.825)+.52*ripples+.115*(capillary-.5);
  vec2 delta=vec2((b-.5)*.038,wave*.21)*mix(1.,.45,smoothstep(500.,2000.,cameraPosition.y));
  vec3 reflected=texture2D(reflection,clamp(uv+delta,.002,.998)).rgb;
  vec3 fringe=texture2D(reflection,clamp(uv+.58*delta,.002,.998)).rgb;
  reflected=mix(reflected,fringe,.19);
  float gleam=pow(max(0.,1.-abs(wave+.26)),19.);
  vec3 hot=vec3(1.,.35,.041);
  vec3 color=reflected*vec3(.91,.67,.51)*(.58+.49*c);
  color+=hot*(.035+.095*gleam+.29*exp(-ring*.012))*(.49+.76*b);
  color+=hot*exp(-ring*.014)*(.31+gleam*1.8);
  color+=hot*exp(-ring*.0035)*(.5+2.1*gleam)*pow(c,2.);
  color+=hot*pow(abs(ripples),2.)*2.5;
  float pin=pow(max(0.,1.-abs(wave+.27-.13*capillary)),45.);
  color+=vec3(1.,.72,.31)*pin*(.22+abs(ripples)+.75*exp(-.004*ring));
  color+=vec3(.9,.53,.19)*gleam*pow(max(0.,a),4.);
  float contact=max(weight.x*exp(-nearA*nearA*.00055),weight.y*exp(-nearB*nearB*.00055));
  float meniscus=max(weight.x*exp(-abs(nearA-31.-4.*wave)*.19),weight.y*exp(-abs(nearB-33.-4.*wave)*.19));
  color*=1.-.67*contact;
  color+=vec3(1.,.53,.18)*meniscus*(.08+.72*pin+.3*capillary);
  float distant=smoothstep(1050.,2450.,r);
  float overhead=smoothstep(530.,1390.,cameraPosition.y);
  color*=1.-.86*distant;
  float alpha=(1.-distant*(1.-overhead))*(1.-smoothstep(2400.,4100.,r));
  gl_FragColor=vec4(color,alpha);
}
