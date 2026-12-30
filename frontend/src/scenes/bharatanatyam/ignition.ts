import { Mesh, ShaderMaterial, type Group, type Texture } from 'three';

// Shade the actual moving silhouettes, including skinned vertices, pleats
// and instanced jewellery. Both rigs meet within the hottest part of the flame.
export function ignite(
  root: Group,
  blaze: { value: number },
  change: { value: number },
  field: Texture,
  spread: Texture,
  clock: { value: number },
  incoming: boolean,
) {
  const materials = new Set<ShaderMaterial>();
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    for (const m of Array.isArray(node.material) ? node.material : [node.material]) {
      if (m instanceof ShaderMaterial) materials.add(m);
    }
  });
  for (const material of materials) {
    material.uniforms.burn = { value: field };
    material.uniforms.arrivals = { value: spread };
    material.uniforms.intensity = blaze;
    material.uniforms.seconds = clock;
    material.uniforms.conversion = change;
    material.vertexShader = `
     varying vec2 stagePoint;
     #define main poseVertex
     ${material.vertexShader}
     #undef main
     void main(){
       poseVertex();
       // Project both surfaces onto the same plane through their planted feet.
       // The reflected camera needs the same plane as the main camera.
       vec3 eye=vec3(gl_Position.x/projectionMatrix[0][0],gl_Position.y/projectionMatrix[1][1],-gl_Position.w);
       vec3 ray=eye*mat3(viewMatrix);
       vec2 point=cameraPosition.xy-ray.xy*cameraPosition.z/ray.z;
       stagePoint=point*gl_Position.w;
     }`;
    material.fragmentShader = `
     varying vec2 stagePoint;
     uniform sampler2D burn, arrivals;
     uniform float intensity,seconds,conversion;
     #define main shadeCostume
     ${material.fragmentShader}
     #undef main
     float ash(vec2 p){return texture2D(burn,p/256.).r;}
     float age(vec2 p){
       return conversion-texture2D(arrivals,(p+vec2(384.,80.))/vec2(768.,960.)).r;
     }
     void main(){
        if(intensity<=0.){shadeCostume();return;}
        vec2 p=stagePoint*gl_FragCoord.w;
        // Stable eddies break up the spreading patches along the weave.
        // Only the tiny edge flickers. Pausing never undoes an entire patch.
        float strength=mix(.46,1.,smoothstep(60.,145.,p.y));
        strength*=1.-.52*smoothstep(310.,475.,p.y);
        strength*=1.-.52*smoothstep(117.,172.,abs(p.x));
        vec2 fold=vec2(ash(p*.014),ash(p*.016+77.))-.5;
        vec2 threads=p*vec2(.045,.027)+1.7*fold;
        vec2 weave=vec2(ash(threads),ash(threads+83.))-.5;
        vec2 q=p+strength*(79.*fold+34.*weave);
        float elapsed=age(q)+strength*.028*(ash(threads*2.9)-.5);
        float t=seconds;
        vec2 flow=p*vec2(.023,.008)-vec2(0.,1.76*t);
        float draft=ash(flow*.57);
        flow.x+=1.44*(draft-.5);
        float curl=ash(flow*1.74+vec2(.2*t,draft));
        flow.x+=.9*(curl-.5);
        float tongue=ash(flow*3.71+1.5*curl);
        float grain=ash(flow*8.95+1.12*tongue);
        float turbulence=.37*draft+.33*curl+.21*tongue+.09*grain;
        float edge=elapsed+.012*(curl-.5)+.01*(grain-.5);
        // The sleeves meet at different angles. Let the burning edges
        // overlap for longer on the hands to keep the gesture connected.
        float bridge=.011+.026*smoothstep(47.,115.,abs(p.x))*smoothstep(305.,415.,p.y);
        if(${incoming ? 'edge < -bridge' : 'edge > bridge'}) discard;
        shadeCostume();

        // Look down the moving air column for burning cloth. Hot gas rises
        // from each patch, bending sideways over both intact and fresh silk.
        float wind=22.*(draft-.5)+12.*(curl-.5);
        float lift=20.+48.*tongue;
        float nearFire=abs(age(q-vec2(wind*.56, lift*.4)));
        float farFire=abs(age(q-vec2(wind,lift)));
        float plume=max(1.-smoothstep(.0,.072,nearFire),
                        .81*(1.-smoothstep(.0,.063,farFire)));
        float ember=exp(-max(abs(edge)-bridge*.82,0.)*43.);
        float lick=turbulence+.36*(tongue-.5)+.13*(grain-.5);
        float fuel=max(ember,plume*smoothstep(.24,.64,lick));
        float heat=clamp(.015+.535*fuel+.42*turbulence+.26*grain,0.,1.);
        vec3 fire=mix(vec3(.48,.032,.002),vec3(1.,.18,.004),smoothstep(.22,.56,heat));
        fire=mix(fire,vec3(1.,.63,.048),smoothstep(.54,.81,heat));
        fire=mix(fire,vec3(1.,.97,.66),smoothstep(.78,1.,heat));
        float amount=smoothstep(.04,.86,fuel)*intensity;
        float glow=exp(-abs(edge)*14.)*intensity;
        vec3 clothColor=gl_FragColor.rgb;
        vec3 warm=clothColor*(1.-.31*glow)+vec3(.68,.094,.003)*glow;
        gl_FragColor.rgb=mix(warm,fire,amount);
     }`;
  }
}
