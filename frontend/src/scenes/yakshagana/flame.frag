uniform float clock, revealProgress;
uniform sampler2D portrait;
varying vec3 pos;
varying vec2 flameUv;
void main(){
   float x=flameUv.x*60.;
   float y=flameUv.y;
   float t=clock;
   // Hotter pockets along the rear arc. Advect fine wisps upwards.
   float rear=1.-smoothstep(-.65,.85,pos.z/1000.);
   float pocket=noise(vec2(x*.85,t*.83));
   float strength=(.12+1.25*pow(pocket,2.45))*(.41+.6*rear);
   float h=y/strength;
   float curl=noise(vec2(x*1.7,4.*h-t*2.35))+.3*noise(vec2(x*5.,9.*h-t*6.));
   vec2 p=vec2(x*3.45+2.88*curl,h*3.35-t*4.6);
   float f=.57*noise(p)+.28*noise(p*2.33)+.15*noise(p*5.12);
   float fuel=f-h*.73+.086*rear;
   // Use small tendrils from the reference as fine detail in live fire.
   vec2 st=vec2(.16+.126*sin(1.12*x+.16*curl),.22+.19*h);
   vec3 wisp=texture2D(portrait,st).rgb;
   fuel+=.19*(wisp.g-.45);
   vec3 c=mix(vec3(1.,.21,.015),vec3(1.,.76,.08),smoothstep(.09,.32,fuel));
   c=mix(c,vec3(1.,.99,.91),smoothstep(.26,.56,fuel));
   float fire=smoothstep(.065,.265,fuel)*(1.-smoothstep(.76,1.,y));
   fire*=mix(.87,1.,rear);
   float halo=(.31+.62*pocket)*exp(-h*3.3);
   // As the blaze settles, leave small clusters of fire across the water.
   float patches=pow(max(0.,cos(.017*pos.x+.25)),5.);
   float light=mix(1.,.08+rear*(.09+1.1*patches),smoothstep(.42,.87,revealProgress));
   gl_FragColor=vec4(light*(c*fire+vec3(1.,.37,.025)*halo),1.);
}
