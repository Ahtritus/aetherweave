import {riverPaint} from './river-paint.mjs';
import * as T from '../node_modules/three/build/three.module.js';
import {box,round,tube,paintedMaterial} from './art.mjs';
import {sluiceSite} from './sluice.mjs';

const brass = new T.MeshStandardMaterial({color:0xb7844d,metalness:.45,roughness:.55});
const slate = new T.MeshStandardMaterial({color:0x546763,roughness:.96,flatShading:true});
const waterlight = new T.MeshBasicMaterial({color:0x8ef3db});

export function tideDial(group) {
 const foot = new T.Mesh(new T.CylinderGeometry(.52,.85,.52,8),slate);
 foot.position.y=.26;group.add(foot);
 for(let i=0;i<2;i++){
  const rim=new T.Mesh(new T.TorusGeometry(1.25-i*.2,.075,6,48),brass);
  rim.position.y=1.82;rim.rotation.set(.22,i*1.1,.27);group.add(rim);
 }
 const lens=new T.Mesh(new T.OctahedronGeometry(.48),new T.MeshStandardMaterial({color:0x558f91,emissive:0x57e3bf,flatShading:true}));
 lens.position.y=1.8;group.add(lens);
 return lens;
}

export function millrace(scene){
 const channel=new T.Group(),water=new T.Group();scene.add(channel);channel.add(water);
 const bed=new T.MeshStandardMaterial({color:0x3c504a,roughness:1});
 const river=riverPaint(6.2,1.15),current=river.material;
 const bank=new T.MeshStandardMaterial({color:0x8c9181,roughness:.95});
 const strip=new T.PlaneGeometry(6.2,1.15);
 const base=new T.Mesh(strip,bed),stream=new T.Mesh(strip,current);
 for(const [mesh,y] of [[base,.087],[stream,.105]]){mesh.position.set(1.8,y,2.8);mesh.rotation.x=-Math.PI/2;}
 channel.add(base);water.add(stream);
 const stone=new T.BoxGeometry(.48,.13,.22);
 for(const side of [-1,1])for(let i=0;i<13;i++){
  const edge=new T.Mesh(stone,bank);edge.position.set(-1.08+i*.48,.15,2.8+side*.62);channel.add(edge);
 }
 const foam=new T.MeshBasicMaterial({color:0xb7e5d4});
 const ripples=Array.from({length:14},(_,i)=>{
  const streak=new T.Mesh(new T.PlaneGeometry(.21+i%4*.085,.045),foam);
  streak.rotation.x=-Math.PI/2;water.add(streak);return streak;
 });
 return (time,flowing)=>{
  river.update(time);water.visible=flowing;
  if(flowing)for(const [i,streak] of ripples.entries())streak.position.set(-1.18+(i*.43+time*1.7)%5.96,.116,2.8+Math.sin(i*2.3)*.46);
 };
}

export function lowerSluice(scene){
 const {seam,trail,vents}=sluiceSite;
 const path=paintedMaterial(0x877f67,'ruin');
 const platform=new T.Mesh(new T.PlaneGeometry(19,8.4),path);
 platform.rotation.x=-Math.PI/2;platform.position.set(124,.055,8);scene.add(platform);
 for(const {x,z} of trail)round(scene,0xa6a18a,x,.08,z,.92,.1,.68);
 for(let i=0;i<6;i++)box(scene,0xc28c56,seam.x,.075,seam.z+(i-2.5)*.43,.16,.055,.4);
 box(scene,0xc28c56,seam.x,.079,seam.z,.64,.06,.17);
 const ventLights=vents.map(({x,z},i)=>{
  round(scene,0x343b34,x+.55,.45,z,.91,.53,.88);
  for(let j=0;j<5;j++){
   const root=round(scene,0x332e2a,x+.63,.42+j*.17,z+(j-2)*.18,.94,.11,.14);
   root.rotation.set(0,j*.58+i,.28-j*.17);
  }
  const eye=new T.Mesh(new T.IcosahedronGeometry(.28,1),new T.MeshStandardMaterial({color:0x819657,emissive:0xcdeba7}));
  eye.position.set(x,1,z);scene.add(eye);return eye;
 });
 const outlet=box(scene,0x405c51,126,.12,13.75,13,.23,1.9);
 for(let i=0;i<13;i++)for(const sign of [-1,1])box(scene,0x99978a,120+i,.23,13.75+sign*.94,.96,.26,.24);
 const water=box(scene,0x3ba1a5,outlet.position.x,.25,outlet.position.z,12.6,.051,1.62);
 const foam=Array.from({length:9},(_,i)=>box(scene,0xb8eadd,120,.289,13.75+Math.sin(i*4)*.6,.34,.02,.045));
 const gate=new T.Group();gate.position.set(119.6,0,13.75);scene.add(gate);
 for(let i=0;i<5;i++)box(gate,0x9d633d,0,.28+i*.21,0,.26,.18,1.66);
 for(const z of [-.8,.8])box(scene,0x5d6054,119.6,.79,13.75+z,.33,1.55,.25);
 const seal=round(gate,0xd4aa63,-.17,.72,0,.13,.24,.24);
 return (time,warning,choice)=>{
  ventLights.forEach((eye,i)=>{
   const ready=i===warning;
   eye.scale.setScalar(ready?1.35+.35*Math.sin(time*20):.64);
   eye.material.emissiveIntensity=ready?2.6:.2;
  });
  const open=choice==='open';water.visible=open;gate.position.y=open?1.12:0;seal.visible=choice==='sealed';
  foam.forEach((streak,i)=>{streak.visible=open;streak.position.x=120+(time*2+i*1.43)%11.8;});
 };
}

// The high river has banks, shoals and isolated fragments of the old riverbed.
export function highRiver(scene){
 const bed=new T.Group();scene.add(bed);
 const points=[],uv=[],indices=[],clock={value:0};
 const riverStone=new T.IcosahedronGeometry(1,1);
 const riverY=x=>15.5+2.8*Math.sin(x*.051),riverZ=x=>-42+11*Math.sin(x*.038);
 for(let i=0;i<=96;i++){
  const x=-105+i*2.7,z=riverZ(x),y=riverY(x);
  const width=3.6+1.35*Math.sin(x*.11);
  for(let across=0;across<=4;across++){
   const t=across/4;
   points.push(x,y+.75*Math.sin(t*Math.PI)+.4*Math.sin(x*.28+t*7),z+(t*2-1)*width);
   uv.push(i/96,t);
   if(i&&across){const j=i*5+across;indices.push(j-6,j-5,j-1,j-5,j,j-1);}
  }
  if(i%5===0){
   const rock=new T.Mesh(riverStone,slate);
   rock.scale.set(width*1.48,1.25+i%3,width*.9);
   rock.rotation.set(Math.cos(i)*.32,i*.66,.3*Math.sin(i));
   rock.position.set(x+1,y-1.55,z+.8*Math.cos(i));bed.add(rock);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
 const water=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false});
 water.onBeforeCompile=shader=>{
  shader.uniforms.riverTime=clock;
  shader.vertexShader='varying vec2 riverUv;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nriverUv=uv;');
  shader.fragmentShader='uniform float riverTime;\nvarying vec2 riverUv;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   float x=riverUv.x*260.0-riverTime*2.6;
   float y=riverUv.y;
   float ripple=sin(x*.75+y*53.+2.2*sin(x*.29-y*14.));
   float current=sin(x*.21+y*86.+3.5*sin(x*.108+y*11.));
   float foam=smoothstep(.71,.96,ripple)*smoothstep(.05,.83,current);
   float edge=min(y,1.-y);
   float lace=(1.-smoothstep(.02,.15,edge))*(.56+.26*sin(x*2.1));
   vec3 waterTone=mix(vec3(.044,.28,.31),vec3(.21,.67,.62),current*.28+.53);
   diffuseColor.rgb=mix(waterTone,vec3(.73,1.,.91),clamp(foam+lace,0.,1.));
   diffuseColor.a=smoothstep(0.,.075,edge)*(.7+foam*.29);
  `);
 };
 bed.add(new T.Mesh(geo,water));
 const shoal=new T.InstancedMesh(new T.OctahedronGeometry(1),waterlight,36);
 const pose=new T.Object3D();bed.add(shoal);
 shoal.frustumCulled=false;
 return time=>{
  clock.value=time;
  for(let i=0;i<36;i++){
   const x=-105+(i*7.2+time*2.2)%259;
   pose.position.set(x,riverY(x)+1,riverZ(x)+Math.sin(i*17)*1.8);
   pose.scale.set(.58,.055,.08);pose.updateMatrix();shoal.setMatrixAt(i,pose.matrix);
  }
  shoal.instanceMatrix.needsUpdate=true;
 };
}
