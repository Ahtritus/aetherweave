import * as T from '../node_modules/three/build/three.module.js';

// Plane UVs map metres along and across the current. The same water pass
// serves the bridge, canal and mill, including their existing lights and fog.
export function riverPaint(length,width,acrossX=false) {
 const clock={value:0};
 const material=new T.MeshStandardMaterial({color:0x529e99,roughness:.79});
 material.customProgramCacheKey=()=> 'river-paint-v1';
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{riverClock:clock,riverSize:{value:new T.Vector2(length,width)},riverTurn:{value:Number(acrossX)}});
  shader.vertexShader='varying vec2 riverUv;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nriverUv=uv;');
  shader.fragmentShader=`
   varying vec2 riverUv;
   uniform vec2 riverSize;
   uniform float riverClock,riverTurn;
   float dab(vec2 p){
    vec2 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    vec4 h=fract(sin(dot(cell,vec2(12.7,37.1))+vec4(0.,12.7,37.1,49.8))*4375.29);
    return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
   }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=mix(riverUv,riverUv.yx,riverTurn)*riverSize;
   float edge=min(p.y,riverSize.y-p.y);
   float bank=1.-smoothstep(0.,min(2.8,riverSize.y*.45),edge+(.5-dab(vec2(p.x*1.2,2.)))*.55);
   vec2 current=vec2(p.x-riverClock*.48,p.y);
   float fleck=dab(current*vec2(1.3,12.));
   float reflected=dab(vec2(p.x*.53,p.y*2.+fleck*.55));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.34,.16),bank*.85);
   diffuseColor.rgb*=1.-bank*smoothstep(.40,.7,reflected)*.46;
   diffuseColor.rgb+=vec3(.16,.20,.15)*smoothstep(.73,.94,fleck)*(.35+.65*reflected);
  `);
 };
 return {material,update(time){clock.value=time;}};
}
