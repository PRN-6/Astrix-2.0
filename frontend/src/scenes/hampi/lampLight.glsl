// Warm uplights on the carved courses, below the eaves and at the entrance.
// Evaluate their falloff on the stone instead of rendering a light per lamp.
vec3 lampLight(vec3 p, vec3 n) {
  float x=abs(p.x);
  float z=abs(p.z+22.);
  float level=clamp(floor((p.y-13.)/3.08),0.,8.);
  float tier=mod(p.y-13.,3.08);
  float tower=1.-smoothstep(10.8,12.,x);
  tower*=1.-smoothstep(6.85,8.,z);
  float pitch=(10.25-.59*level)*.5;
  float dx=mod(x+.5*pitch,pitch)-pitch*.5;
  float spot=exp(-dx*dx*.58);
  float sculpt=.19+.89*max(0.,dot(n,normalize(vec3(-.38,-.69,sign(p.z+22.)))));
  float height=1.-smoothstep(1.4,3.06,tier);
  float stone=(.77+1.25*spot)*(.38+1.36*height)*sculpt;
  float base=.32+1.85*exp(-.22*pow(abs(mod(x+1.75,3.5)-1.75),2.));
  base*=.6+.65*max(0.,n.z);
  stone=mix(base,stone,smoothstep(12.5,13.25,p.y));
  stone=mix(stone,1.22+.83*n.z,smoothstep(39.7,41.5,p.y));
  float entrance=exp(-x*x*.105-abs(p.z+16.)*.35);
  float corridor=exp(-.32*abs(x-12.));
  float aisle=mod(p.z-11.5+1.5,3.)-1.5;
  float columns=corridor*(.42+1.62*exp(-aisle*aisle*.81));
  columns*=smoothstep(-18.,-14.,p.z)*(1.-smoothstep(12.,16.,p.z))*(1.-smoothstep(6.,10.,p.y));
  float steps=exp(-.46*abs(p.z-19.))*(1.-smoothstep(22.,37.,x));
  float bank=.48+1.4*exp(-.3*abs(x-9.));
  float path=.8*exp(-.51*abs(x-9.))*(1.-smoothstep(1.,18.,abs(p.z)));
  float intensity=stone*tower+columns+entrance*2.5+(steps*bank+path)*(1.-smoothstep(3.,6.,p.y));
  return vec3(1.,.39,.083)*intensity;
}
