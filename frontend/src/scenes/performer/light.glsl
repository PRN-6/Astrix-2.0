// Preserve the painted makeup and baked shadows in the portrait. Modulate
// them with the two moving fire sources, a soft key and a fine metal highlight.
vec3 firelight(vec3 base, vec3 normalV, float time, vec2 px, float skin){
  vec3 n=normalize(normalV);
  if(n.z<0.) n=-n;
  float bounce=.56*sin(time*5.7)+.27*sin(time*8.4+1.3)+.17*sin(time*13.1);
  vec3 key=normalize(vec3(-.44,.56,.95));
  vec3 lamp=normalize(vec3(.72+.13*bounce,-.53,.44));
  float rim=pow(max(0.,1.-n.z),3.);
  float light=.78+.21*max(0.,dot(n,key))+.105*max(0.,dot(n,lamp));
  vec3 color=base*light;
  color+=base*vec3(1.,.64,.34)*(.033+.027*bounce)*max(0.,-n.y);
  float gold=smoothstep(.38,.85,base.g)*smoothstep(.64,.97,base.r)*(1.-skin);
  float facet=sin(dot(px,vec2(1.33,2.15))+.62*sin(px.y*2.6));
  float sparkle=pow(max(0.,dot(n,normalize(vec3(.28+.24*facet,-.28+.15*bounce,1.)))),27.);
  color+=vec3(1.,.84,.45)*gold*(.08+.52*sparkle);
  color+=vec3(1.,.65,.41)*skin*.069*pow(max(0.,dot(n,normalize(key+vec3(0.,0.,1.)))),18.);
  color+=vec3(1.,.47,.085)*rim*(.16+.11*max(0.,-n.y)+.025*bounce);
  return color;
}

// Close the upper eyelid over its own painted eye. Sample the surrounding
// skin tone at the lid and keep a dark lash line at the moving edge.
vec3 eyelid(vec3 color,vec2 pt,float tilt,float closure,vec3 lid){
  float y=pt.y-tilt*pt.x;
  float arch=1.-pt.x*pt.x/100.;
  float edge=mix(-5.1,3.1,closure)*arch;
  float mask=smoothstep(.0,.24,arch)*(1.-smoothstep(4.,5.4,abs(y)));
  float lash=1.-smoothstep(.3,1.4,abs(y-edge));
  vec3 skin=mix(lid*.95,vec3(.08,.019,.012),lash);
  return mix(color,skin,mask*(1.-smoothstep(edge,edge+1.,y))*smoothstep(.02,.22,closure));
}
float blink(float t){
  float phase=mod(t,7.4);
  float d=min(abs(phase-1.64),abs(phase-5.93));
  return 1.-smoothstep(.012,.113,d);
}
