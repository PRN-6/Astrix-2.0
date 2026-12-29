import { Mesh, ShaderMaterial, type Group, type Texture } from 'three';

// Shade the actual moving silhouettes, including skinned vertices, pleats
// and instanced jewellery. Recover world height from the final clip position
// so the main camera and the reflected view share exactly the same edge.
export function ignite(
  root: Group,
  blaze: { value: number },
  field: Texture,
  clock: { value: number },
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
    material.uniforms.intensity = blaze;
    material.uniforms.seconds = clock;
    material.vertexShader = `
     varying vec2 stagePoint;
     #define main poseVertex
     ${material.vertexShader}
     #undef main
     void main(){
       poseVertex();
       vec3 eye=vec3(gl_Position.x/projectionMatrix[0][0],gl_Position.y/projectionMatrix[1][1],-gl_Position.w);
       stagePoint=(cameraPosition+eye*mat3(viewMatrix)).xy;
     }`;
    material.fragmentShader = `
     varying vec2 stagePoint;
     uniform sampler2D burn;
     uniform float intensity,seconds;
     #define main shadeCostume
     ${material.fragmentShader}
     #undef main
     float ash(vec2 p){return texture2D(burn,p/256.).r;}
     void main(){
        if(intensity<.001){shadeCostume();return;}
        vec2 q=stagePoint*vec2(.014,.009)-vec2(0.,seconds*2.9);
        float wind=ash(q);
        float curl=ash(q*2.6+wind*1.42);
        float flecks=ash(q*9.5+curl*2.);
        // Dissolve the whole silhouette into embers. The feet catch the
        // light first, but the wrists remain attached as the pose fades.
        float phase=smoothstep(.38,.92,intensity);
        float heat=phase+.21*(wind-.5)+.12*(curl-.5)+.08*(flecks-.5)
                    +.09*(.5-stagePoint.y/760.);
        float ashMask=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        float lost=smoothstep(.18,.79,heat);
        if(phase>=1. || ashMask<lost) discard;
        shadeCostume();
        float hot=smoothstep(.08,.65,heat)*smoothstep(.22,.49,intensity);
        vec3 liveCoal=mix(vec3(.93,.123,.01),vec3(1.,.94,.43),flecks*flecks);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,liveCoal,hot);
        gl_FragColor.rgb+=vec3(.59,.24,.021)*hot*curl;
     }`;
  }
}
