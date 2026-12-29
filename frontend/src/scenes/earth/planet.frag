// View space is measured in Earth radii. Trace the two concentric surfaces
// analytically to preserve a smooth limb even at the closest approach.
uniform sampler2D land;
uniform sampler2D region;
uniform sampler2D cityMap;
uniform vec2 targetCity;
uniform sampler2D lights;
uniform sampler2D clouds;
uniform mat3 globe;
uniform vec2 resolution;
uniform float distanceToEarth;
uniform float radius;
uniform float horizon;
uniform float sunAngle;
uniform float sunrise;
uniform float drift;
uniform float shimmerTime;
uniform float progress;
uniform float regionalDetail;

const float pi = 3.14159265;
vec2 coordinates(vec3 point) {
  vec3 n = globe * point;
  return vec2(atan(n.x,n.z), asin(clamp(n.y,-1.,1.))) / vec2(2.*pi,pi) + .5;
}
float random(vec2 p) {
  vec3 h = fract(p.xyx * vec3(.1031,.1030,.0973));
  h += dot(h,h.yzx + 33.33);
  return fract((h.x+h.y)*h.z);
}
float stars(vec2 p, float scale) {
  vec2 cell = floor(p / scale);
  float s = random(cell);
  vec2 pos = vec2(random(cell+3.),random(cell-1.));
  float d = length(mod(p,scale)-scale*(.1+.8*pos));
  return smoothstep(.48,1.,s) * (.54*exp(-d*d*2.1)+.08*exp(-d*.65));
}

// Seed the pulses on the rotating surface so glints follow illuminated cities.
vec3 cityGlints(vec2 uv, float city, float halo) {
  if(shimmerTime<0. || city+halo<.025) return vec3(0.);
  vec2 grid=uv*vec2(1896.,948.);
  vec2 cell=floor(grid);
  float seed=random(cell);
  float rate=1.65+2.6*random(cell+17.);
  float wave=.5+.5*sin(rate*shimmerTime+seed*2.*pi);
  float pulse=pow(wave,7.);
  vec2 d=abs(fract(grid)-.5);
  float core=exp(-dot(d,d)*55.);
  float rays=exp(-min(d.x,d.y)*42.-max(d.x,d.y)*6.);
  float light=smoothstep(.025,.49,city+.54*halo);
  vec3 spark=vec3(1.,.77,.4)*light*(1.85*core+.96*rays);
  return spark*pulse + vec3(1.,.62,.26)*city*(.52*wave-.22);
}

vec3 flare(vec2 v, vec2 source) {
  vec2 p = v-source;
  float d = length(p);
  float line = abs(p.y);
  float spikes = pow(abs(cos(7.*atan(p.y,p.x))),16.);
  vec3 color = vec3(1.,.48,.19) * (1.4*exp(-d*21.)+.27*exp(-d*6.));
  color += vec3(1.,.84,.55) * (2.4*exp(-d*55.)+1.7*exp(-d*d*5200.)+spikes*.33*exp(-d*30.));
  color += vec3(.64,.78,1.) * (.62*exp(-line*720.)+.17*exp(-line*130.))*exp(-abs(p.x)*5.);
  color += vec3(.14,.31,.64)*exp(-abs(line-.001)*900.-abs(p.x)*3.);
  float ghost = length(v+.69*source);
  color += vec3(.08,.19,.32)*(.12*exp(-ghost*22.)+.06*exp(-abs(ghost-.067)*180.));
  return color;
}

// Depth slices of a blue cloud bank. Each ray crosses the far layers first.
// Approach, occlusion and emergence use the same reversible flight time.
float cloudPatch(vec2 p){
  // Polar pixels in the equirectangular map stretch across a view from above.
  p.y=.5+.31*sin(3.35*(p.y-.5));
  return texture2D(clouds,p).r;
}
vec4 flyThrough(vec3 background, vec2 screen) {
  if(progress<=.60) return vec4(background,1.);
  float travel = (progress-.60)*2.5;
  float enter = smoothstep(0.,.5,travel);
  float emerge = smoothstep(.5,1.,travel);
  // The planet disappears inside the bank. Then each wisp independently
  // uncovers the same direction in the downward-facing terrain camera.
  vec3 bank=mix(vec3(.02,.10,.24),vec3(.93,.79,.62),emerge);
  vec3 col=mix(background,bank,enter);
  float a=1.-smoothstep(.5,.79,travel);
  float spread=length(screen);
  for(int i=0; i<10; i++){
    float layer=float(i);
    float z=1.33-layer*.095-travel;
    float weight=smoothstep(.012,.23,z)*(1.-smoothstep(.29,.78,z));
    vec2 p=vec2(.48,.39)+vec2(.174*layer,.193*sin(layer*1.73));
    float angle=layer*2.4+.32*travel;
    vec2 q=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*screen;
    p+=vec2(drift*3.,drift)+q*vec2(.28,.56)*z;
    float shape=cloudPatch(p);
    float billow=cloudPatch(p*2.81+vec2(.12,.33));
    float wisps=cloudPatch(p*7.81+vec2(.36,.31));
    float density=shape*.72+billow*.39+wisps*.14;
    float cover=smoothstep(.05,.74,density+.23*spread-.11);
    float shade=clamp(.14+density*.97+.15*screen.y-.13*screen.x,0.,1.);
    vec3 cool=mix(vec3(.014,.055,.16),vec3(.32,.60,.94),shade);
    vec3 warm=mix(vec3(.33,.45,.61),vec3(1.,.935,.795),shade);
    vec3 cloud=mix(cool,warm,smoothstep(.48,.94,travel));
    float opacity=cover*weight*smoothstep(0.,.28,travel)*(1.-smoothstep(.84,1.,travel));
    col=mix(col,cloud,opacity);
    a+=opacity*(1.-a);
  }
  return vec4(col,a);
}

// Sample along the projected flight direction for the zoom streaks.
float trails(vec2 local, float stretch, float regional) {
  vec2 target = targetCity;
  float sum = 0.;
  for(int i=1; i<=12; i++) {
    float t = float(i)/12.;
    vec2 p = mix(local,target,t*stretch);
    vec2 world = (p*16.+vec2(245.,99.))/vec2(360.,180.);
    float globalLights = texture2D(lights,world,-.55).r;
    sum += mix(globalLights,texture2D(cityMap,p,-.55).r,regional)*(1.-t*.8);
  }
  return sum/6.8;
}

void main() {
  vec2 screen = (gl_FragCoord.xy - .5*resolution) / resolution.y;
  vec3 color = vec3(0.);
  if(progress<.8){
    vec2 center = vec2(0., .5 - horizon - radius);
    vec2 plane = screen-center;
    float focal = radius * sqrt(distanceToEarth*distanceToEarth-1.);
    vec3 eye = vec3(0.,0.,distanceToEarth);
    vec3 ray = normalize(vec3(plane,-focal));
    float along = -dot(eye,ray);
    float disc = 1. - distanceToEarth*distanceToEarth + along*along;
    float edge = length(plane)-radius;
    vec2 axis = vec2(sin(sunAngle),cos(sunAngle));
    vec2 source = center + axis*(radius + sunrise);
    vec3 sun = normalize(vec3(source-center,-focal));
    // Skim the dawn terminator, then turn down toward India at twilight.
    sun = normalize(mix(sun,vec3(-.36,.87,.085),smoothstep(.10,.43,progress)));
    float alignment = max(dot(plane/max(length(plane),.00001),axis),0.);
    float facing = pow(alignment,6.);
    vec3 blue = vec3(.045,.32,1.);
    float thickness = .012*min(radius,1.8) + .003;
    float h = edge / thickness;
    if (edge>0.) {
      vec2 sky = (screen + vec2(progress*.14, progress*.1))*1000.;
      float star = stars(sky,24.) + .51*stars(sky,13.) + 1.35*stars(sky,67.);
      color = vec3(.78,.87,1.) * star * .83 + vec3(.001,.002,.006);
      // Approximate tangential optical depth in an exponential atmosphere.
      color += blue * (.62 + .62*facing) * (exp(-h*1.8)+.32*exp(-h*.41)+.08*exp(-h*.105));
      color += vec3(.51,.85,1.)*(.44+.6*facing)*exp(-h*5.);
    } else {
      vec3 n = normalize(eye + ray*(along-sqrt(max(0.,disc))));
      vec3 cloudN = normalize(eye + ray*(along-sqrt(max(0.,disc+.0035))));
      float mu = max(0.,-dot(ray,n));
      float light = dot(sun,n);
      float approach = smoothstep(.38,.67,progress);
      float day = smoothstep(-.14,.42,light)*(1.-.94*approach);
      float insolation = sqrt(max(0.,light));
      vec2 uv = coordinates(n);
      vec2 cuv = coordinates(cloudN) - vec2(drift + progress*.011,0.);
      float coverage = texture2D(clouds,cuv,-.6).r;
      float detail = texture2D(clouds,cuv*4.+vec2(.13,.2)).r;
      float fine = texture2D(clouds,cuv*17.+vec2(.17,.14),-.4).r;
      float micro = texture2D(clouds,cuv*58.+vec2(.4,.6)).r;
      float structure = (fine-.26)*.51 + (micro-.26)*.25;
      float vapor = smoothstep(.035,.94,coverage*(.73+.62*detail+structure)+.07*fine);
      float shadow = texture2D(clouds,cuv+vec2(-.0015,.001)).r;
      float relief = clamp((coverage-shadow)*1.7+structure*.66,-.42,.45);
      vec3 terrain = texture2D(land,uv,-.4).rgb;
      // Blend in the Blue Marble tile covering India.
      vec2 local = (uv*vec2(360.,180.)-vec2(239.,90.))/40.;
      vec2 margin = min(local,1.-local);
      float blend = regionalDetail*smoothstep(.0,.12,min(margin.x,margin.y));
      vec3 coast = texture2D(region,clamp(local,.001,.999),-.5).rgb;
      terrain = mix(terrain,coast,blend);
      float water = smoothstep(.01,.13,terrain.b-terrain.r);
      vec3 surface = mix(terrain * vec3(.82,.85,.87), vec3(.008,.085,.17)+.23*terrain, water);
      float glitter = pow(max(0.,dot(reflect(-sun,n),-ray)),42.)*water*(.46+.23*micro);
      vec3 daylight = surface * (.39+.97*insolation) * (1.-.53*shadow) + glitter*vec3(1.,.81,.56);
      vec3 cloudLight = vec3(.81,.875,.96)*(.41+.59*insolation+relief);
      daylight = mix(daylight,cloudLight,vapor);
      vapor *= 1.-.87*approach;
      float city = texture2D(lights,uv,-.88).r;
      float halo = texture2D(lights,uv,1.65).r;
      float bloom = texture2D(lights,uv,3.2).r;
      vec2 india = (uv*vec2(360.,180.)-vec2(245.,99.))/16.;
      vec2 border = min(india,1.-india);
      float regional = regionalDetail*smoothstep(0.,.21,min(border.x,border.y));
      city = mix(city,texture2D(cityMap,india,-.72).r,regional);
      halo = mix(halo,texture2D(cityMap,india,1.7).r,regional);
      bloom = mix(bloom,texture2D(cityMap,india,3.4).r,regional);
      float rush = smoothstep(.52,.68,progress)*(1.-smoothstep(.73,.83,progress));
      if (rush>0. && regional>.0) city += trails(india,.24*rush,regional)*rush*regional*1.3;
      vec3 gold = vec3(1.,.55,.16)*(city*1.55+halo*.53+bloom*.26) + vec3(1.,.93,.74)*city*city;
      gold += cityGlints(uv,city,halo)*(1.-smoothstep(.52,.67,progress));
      vec3 night = vec3(.004,.013,.037)+terrain*vec3(.041,.046,.067);
      night += vec3(.13,.235,.42)*vapor*(.64+.55*relief);
      night += gold*(1.-.58*vapor);
      night += vec3(.026,.064,.125)*regional*approach*(1.-water);
      color = mix(night,daylight,day);
      float path = exp(-mu*4.);
      float rayleigh = .75*(1.+pow(max(dot(ray,sun),0.),2.));
      color = mix(color,vec3(.075,.30,.69),.075*day);
      color += blue*(.55+.68*facing)*rayleigh*path + vec3(.36,.6,.95)*exp(-mu*13.);
      color += vec3(.19,.27,.4)*vapor*(.42+facing)*exp(-mu*2.);
      color += vec3(.92,.61,.37)*exp(-mu*6.)*pow(alignment,32.);
    }
    color += flare(screen,source)*(1.-smoothstep(.16,.36,progress));
  }
  vec4 passage=flyThrough(color,screen);
  color=passage.rgb;
  color *= 1.-.43*smoothstep(.44,.86,length(screen*vec2(resolution.y/resolution.x,1.)));
  color = min(color,vec3(1.));
  color *= 1.-.58*smoothstep(.31,.495,screen.y);
  color *= 1.-.91*smoothstep(.23,.49,-screen.y);
  color += (random(gl_FragCoord.xy)-.5)*.009;
  gl_FragColor = vec4(color,passage.a);
}
