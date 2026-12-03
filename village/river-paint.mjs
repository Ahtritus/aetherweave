import * as T from '../node_modules/three/build/three.module.js';

// Plane UVs map metres along and across the current. The same water pass
// serves the bridge, canal and mill, including their existing lights and fog.
export function riverPaint(length,width,acrossX=false) {
 const clock={value:0};
 const material=new T.MeshStandardMaterial({color:0x529e99,roughness:.79});
 material.customProgramCacheKey=()=> 'river-paint-v2';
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
   float bend=sin(p.x*.66+sin(p.y*.95))*.09;
   vec2 current=vec2(p.x-riverClock*.54,p.y+bend);
   float fleck=dab(current*vec2(1.26,12.));
   float slow=dab((current+vec2(riverClock*.24,0.))*vec2(.39,3.4));
   float reflected=dab(vec2(p.x*.53,p.y*2.+fleck*.34));
   float readable=1.-smoothstep(.25,1.2,fwidth(p.y)*12.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.33,.17),bank*.82);
   diffuseColor.rgb*=.92+.19*slow-bank*smoothstep(.40,.78,reflected)*.34;
   diffuseColor.rgb+=vec3(.23,.29,.25)*smoothstep(.68,.95,fleck)*(.27+.73*reflected)*readable;
  `);
 };
 return {material,update(time,reduced){clock.value=reduced?0:time;}};
}
