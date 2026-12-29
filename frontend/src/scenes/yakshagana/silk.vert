uniform vec4 cloth;
varying vec3 world;
varying vec3 pattern;
varying float pleat;
void main(){
  float a=position.x, u=position.y, lining=position.z;
  float hem=u*u;
  // Each knee lifts its own panel. Travel and sway increase below the belt.
  float knee=pow(max(0.,dot(vec2(sin(a),cos(a)),vec2(-.91,.415))),4.)*cloth.x
            +pow(max(0.,dot(vec2(sin(a),cos(a)),vec2( .91,.415))),4.)*cloth.y;
  float trailing=cloth.z*(.9+.12*lining);
  float sweep=a+trailing*hem*.19;
  float roll=sin(a*3.+trailing*3.)+.5*sin(a*5.-cloth.w);
  float ridge=32.*a+.48*sin(5.*a)+.25*sin(8.*a)+.28*u*roll;
  pleat=sin(ridge)+.23*sin(ridge*2.+.45);
  float opening=.425+.26*knee+.056*hem*roll+.035*cloth.w;
  float panelLength=(204.+10.*lining)*u;
  float fold=(2.+6.*u)*pleat;
  float r=58.+panelLength*sin(opening)+fold+6.*sin(3.14159*u)-12.*lining;
  float y=9.-panelLength*cos(opening)+hem*(3.4*roll+pleat+5.*cloth.w);
  y+=9.*sin(a)*(1.-u);
  vec3 p=vec3(r*sin(sweep)-3.,y,r*cos(sweep)*.91+15.);
  // Gather the cloth above the lifted ankle, behind the bells.
  p.y+=u*knee*(45.+6.*pleat);
  p.z-=u*knee*66.;
  pattern=position;
  world=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}
