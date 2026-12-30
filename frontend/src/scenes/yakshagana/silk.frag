uniform sampler2D portrait;
uniform float clock;
varying vec3 world;
varying vec3 pattern;
varying float pleat;
void main(){
  float a=pattern.x, u=pattern.y, lining=pattern.z;
  // Follow the curved brocade border in the supplied image and repeat
  // the central embroidered panel around the waist.
  float s=abs(sin(a));
  float px=837.-s*(48.+79.*u);
  float py=483.+u*(174.-34.*s*s);
  vec2 label=vec2(px/1672.,1.-py/941.);
  vec3 silk=texture2D(portrait,label,-.55).rgb;
  silk+=.21*(silk-texture2D(portrait,label,1.3).rgb);
  vec3 N=normalize(cross(dFdx(world),dFdy(world)));
  vec3 V=normalize(cameraPosition-world);
  vec3 L=normalize(vec3(.44,-.47,.83));
  float diffuse=max(.0,dot(N,L));
  float sheen=pow(max(0.,dot(N,normalize(V+L))),10.);
  float ridges=.84+.14*pleat;
  float gold=smoothstep(.42,.82,silk.g);
  float hem=smoothstep(.884,.896,u);
  float cord=1.-smoothstep(.006,.012,min(abs(u-.9),abs(u-.98)));
  float stitch=sin(a*176.)*.5+.5;
  vec3 thread=vec3(1.,.59,.105)*(.87+.23*stitch);
  silk=mix(silk,mix(vec3(.57,.018,.008),thread,.5+.46*sin(a*96.)),.37*hem);
  float bead=length(vec2(fract(a*22.)-.5, (u-.94)*15.));
  float sequin=1.-smoothstep(.1,.27,bead);
  silk=mix(silk,thread,max(cord,.83*sequin));
  silk=mix(silk,mix(vec3(.38,.024,.008),thread*.83,smoothstep(.966,.986,u)),lining);
  float metal=max(gold,max(cord,sequin));
  float contact=smoothstep(.0,.17,u);
  vec3 c=silk*(.77+.47*diffuse)*ridges*(.64+.36*contact);
  c+=vec3(1.,.64,.23)*(.06+.36*metal)*sheen;
  float glint=pow(max(.0,sin(47.*a+clock*3.+5.*N.x)),16.);
  c+=vec3(1.,.77,.28)*metal*glint*.19;
  c+=vec3(1.,.44,.09)*.085*pow(1.-abs(dot(N,V)),2.);
  gl_FragColor=vec4(c,1.);
}
