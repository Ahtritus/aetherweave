import * as T from '../node_modules/three/build/three.module.js';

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
 const current=new T.MeshStandardMaterial({color:0x389da1,emissive:0x205e61,roughness:.3});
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
  water.visible=flowing;
  if(flowing)for(const [i,streak] of ripples.entries())streak.position.set(-1.18+(i*.43+time*1.7)%5.96,.116,2.8+Math.sin(i*2.3)*.46);
 };
}

// The high river has banks, shoals and isolated fragments of the old riverbed.
export function highRiver(scene){
 const bed=new T.Group();scene.add(bed);
 const points=[],uv=[],indices=[],clock={value:0};
 const riverStone=new T.IcosahedronGeometry(1,1);
 for(let i=0;i<=96;i++){
  const x=-105+i*2.7,z=-65+9*Math.sin(x*.038),y=11.5+2.8*Math.sin(x*.051);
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
   pose.position.set(x,12.5+2.8*Math.sin(x*.051),-65+9*Math.sin(x*.038)+Math.sin(i*17)*1.8);
   pose.scale.set(.58,.055,.08);pose.updateMatrix();shoal.setMatrixAt(i,pose.matrix);
  }
  shoal.instanceMatrix.needsUpdate=true;
 };
}
