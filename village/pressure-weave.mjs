import * as T from '../node_modules/three/build/three.module.js';

import {paintGlyphs} from './glyphs.mjs';

let forceSeal;
function sealTexture(){
 if(forceSeal)return forceSeal;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d');ctx.scale(4,4);ctx.translate(-5,-5);
 paintGlyphs(ctx,['keth'],{attuned:true});
 forceSeal=new T.CanvasTexture(canvas);forceSeal.colorSpace=T.SRGBColorSpace;
 return forceSeal;
}

const clamp=T.MathUtils.clamp;
const segments=40;
const palette=[0x172e42,0x127d85,0x38e0be,0xffc45d,0xfff4c6];
const indices=[];
for(let i=0;i<segments;i++){
 const a=i*2;
 indices.push(a,a+1,a+2,a+1,a+3,a+2);
}

// Local +Z follows the impulse. Geometry is in metres, so the weave stays
// anchored to the two endpoints at every camera angle and zoom.
export function pressureWeave(event,reduced){
 const group=new T.Group(),layers=[];
 const span=Math.hypot(event.x-event.origin.x,event.z-event.origin.z);
 const strength=event.brushScale;
 group.position.set(event.origin.x,event.origin.y,event.origin.z);
 group.rotation.y=Math.atan2(event.dx,event.dz);
 const seal=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  map:sealTexture(),side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false
 }));
 seal.rotation.x=-Math.PI/2;seal.position.set(0,event.y-event.origin.y+.085,span);
 group.add(seal);
 const strands=reduced?1:3;
 for(let strand=0;strand<strands;strand++){
  for(let pass=0;pass<2;pass++){
   const geometry=new T.BufferGeometry();
   const positions=new T.BufferAttribute(new Float32Array((segments+1)*6),3).setUsage(T.DynamicDrawUsage);
   geometry.setAttribute('position',positions);geometry.setIndex(indices);
   const material=new T.MeshBasicMaterial({color:palette[pass?strand+2:0],side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false});
   const mesh=new T.Mesh(geometry,material);
   mesh.frustumCulled=false;mesh.renderOrder=pass+2;
   group.add(mesh);layers.push({strand,pass,positions,material});
  }
 }
 // Every splinter has a common point of origin. The spray travels along
 // the impulse and falls back under its own weight.
 const flecks=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial({toneMapped:false}),reduced?0:26);
 const pose=new T.Object3D(),color=new T.Color();
 for(let i=0;i<flecks.count;i++)flecks.setColorAt(i,color.setHex(palette[i%5]));
 flecks.frustumCulled=false;group.add(flecks);
 return {group,update(age){
  const settle=clamp((age-.16)/.56,0,1);
  seal.visible=age>.12;
  seal.scale.setScalar((reduced?1.8:1.15+1.85*(1-(1-settle)**3))*Math.sqrt(strength));
  seal.material.opacity=clamp((age-.12)*12,0,1)*(1-settle*.35)*(1-clamp((age-.67)/.33,0,1));
  const head=reduced?1:clamp(age/.18,0,1)**.65;
  const tail=reduced?0:clamp((age-.20)/.47,0,1);
  const lift=1.05,drop=event.y-event.origin.y+.43;
  for(const {strand,pass,positions,material} of layers){
   material.opacity=(1-clamp((age-.29)/.43,0,1))*(reduced?.65:1);
   for(let i=0;i<=segments;i++){
    const t=i/segments,u=T.MathUtils.lerp(tail,head,t);
    const belly=Math.sin(u*Math.PI),phase=u*8.8+strand*2.094-age*4;
    const winding=reduced?0:(1-clamp((age-.14)/.48,0,1))*(.32+.28*strength);
    const x=Math.cos(phase)*belly*winding;
    const y=T.MathUtils.lerp(lift,drop,u)+belly*(.3+Math.sin(phase)*winding);
    const z=span*u;
    const width=(pass?.083:.14)*Math.min(1.6,strength)*Math.sin(Math.PI*t)**.55*(.8+.2*Math.sin(i*1.7+strand));
    positions.setXYZ(i*2,x-width,y-width*.45+pass*.015,z);
    positions.setXYZ(i*2+1,x+width,y+width*.8+pass*.015,z);
   }
   positions.needsUpdate=true;
  }
  const fly=clamp((age-.13)/.87,0,1);
  flecks.visible=fly>0&&fly<1;
  if(flecks.visible)for(let i=0;i<flecks.count;i++){
   const theta=i*2.39996,speed=.55+(i%7)*.22,spread=fly*speed*strength;
   pose.position.set(Math.cos(theta)*spread,drop+Math.sin(fly*Math.PI)*(.2+(i%6)*.22),span+spread*(.75+Math.sin(theta)*.65));
   pose.rotation.set(.7+theta,theta,fly*3);
   const size=Math.sin(fly*Math.PI)**.5*Math.min(1.5,strength);
   pose.scale.set(.045*size,.044*size,(.12+.035*(i%5))*size);
   pose.updateMatrix();flecks.setMatrixAt(i,pose.matrix);
  }
  flecks.instanceMatrix.needsUpdate=true;
 }};
}
