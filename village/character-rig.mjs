import * as T from '../node_modules/three/build/three.module.js';
import {box,paintedMaterial,round,tube} from './art.mjs';

const up=new T.Vector3(0,1,0),forward=new T.Vector3(0,0,1);
const bootLength=.37;

// Join the painted cross-sections into a solid surface with depth from every angle.
function fittedMesh(parent,color,sections,sides=12,kind='cloth'){
 const positions=[],uv=[],indices=[],colors=[];
 for(const [row,[y,wide,deep,shift=0]] of sections.entries()){
  for(let side=0;side<=sides;side++){
   const angle=side/sides*2*Math.PI;
   const fold=kind==='cloth'?1+Math.cos(angle*5+.4*y)*.048:1;
   positions.push(Math.cos(angle)*wide*fold,y,Math.sin(angle)*deep*fold+shift);
   uv.push(side/sides,row/(sections.length-1));
   const tone=kind==='cloth'?1+.075*Math.cos(angle*5+.4*y)+.033*Math.sin(angle*9-y*4):1;
   colors.push(tone,tone,tone);
   if(row&&side){
    const a=(row-1)*(sides+1)+side-1,b=row*(sides+1)+side-1;
    indices.push(a,b,a+1,a+1,b,b+1);
   }
  }
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,drapedMaterial(color,kind));mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}

const fabricMaterials=new Map();
function drapedMaterial(color,kind){
 const key=kind+color;
 if(!fabricMaterials.has(key)){
  const material=paintedMaterial(color,kind).clone();
  material.vertexColors=true;material.roughness=.98;
  fabricMaterials.set(key,material);
 }
 return fabricMaterials.get(key);
}

export function walkFoot(phase,stride){
 const cycle=T.MathUtils.euclideanModulo(phase,1),support=.61;
 if(cycle<support)return {offset:(.5-cycle/support)*stride*support,lift:0};
 const swing=(cycle-support)/(1-support);
 return {offset:(T.MathUtils.smoothstep(swing,0,1)-.5)*stride*support,lift:Math.sin(swing*Math.PI)*.14};
}

export function createCharacterRig(parent,{color,skin,hair=0x4e483e,hooded=false,staff=false,book=false,guard=false,height=1,girth=1}){
 const root=new T.Group(),torso=new T.Group(),hood=new T.Group();
 root.userData.cameraActor=true;root.scale.set(girth,height,girth);parent.add(root);root.add(torso);torso.add(hood);
 const leather=0x45372d,trim=0x927652,boots=0x302c29,shirt=new T.Color(color).lerp(new T.Color(0x303535),.29).getHex();
 fittedMesh(torso,color,[[.43,0,0,-.02],[.45,.33,.21,-.035],[.68,.29,.18,-.022],[.93,.22,.155],[1.19,.245,.185],[1.37,.292,.18],[1.47,.16,.105],[1.5,0,0]]);
 fittedMesh(torso,leather,[[.98,.219,.157],[1.025,.228,.164],[1.075,.239,.169]],12,'leather');
 box(torso,trim,0,1.028,.171,.117,.086,.025);
 if(book){
  box(torso,0x725136,-.046,1.19,-.19,.237,.291,.065).rotation.z=-.16;
  box(torso,0xb1a07c,-.047,1.185,-.233,.193,.25,.024).rotation.z=-.16;
 }
 hood.position.y=1.66;
 if(hooded){
  fittedMesh(hood,shirt,[[-.245,0,0,-.03],[-.21,.205,.153,-.05],[-.075,.172,.174,-.076],[.066,.164,.188,-.061],[.161,.118,.14,-.081],[.225,.068,.093,-.12],[.275,0,0,-.136]]);
  round(hood,skin,0,.006,.054,.132,.161,.126);
  round(hood,shirt,0,-.12,.07,.151,.065,.116);
 }else{
  round(hood,skin,0,.024,0,.145,.175,.135);
  round(hood,hair,0,.141,-.04,.15,.084,.14);
  if(guard)fittedMesh(hood,0x777568,[[.075,.16,.158],[.115,.171,.164],[.205,.133,.12,-.03],[.232,0,0,-.04]],10,'stone');
 }
 round(hood,skin,0,.004,hooded?.155:.123,.027,.048,.038);
 for(const side of [-1,1])box(hood,0x382c25,side*.055,.056,hooded?.165:.134,.038,.012,.014);

 const arms=[-1,1].map(side=>{
  const arm=new T.Group();arm.position.set(side*.246,1.36,.005);torso.add(arm);
  fittedMesh(arm,shirt,[[-.436,0,0],[-.413,.073,.069],[-.315,.080,.081],[-.12,.112,.104],[.035,.111,.103],[.076,0,0]]);
  round(arm,skin,0,-.421,.017,.066,.080,.061);
  if(staff&&side===-1){
   const ash=tube(arm,0x60442d,-.065,-.365,.045,.027,1.57);
   ash.rotation.z=-.10;
   round(arm,trim,.015,.425,.045,.057,.108,.051);
  }
  return arm;
 });
 const legs=[-1,1].map(side=>({side,hip:new T.Vector3(),ankle:new T.Vector3(),knee:new T.Vector3(),
  thigh:tube(root,0x4f4537,0,0,0,.096,1),shin:tube(root,0x45382d,0,0,0,.076,1),foot:box(root,boots,0,0,0,.166,.127,.28)
 }));
 const delta=new T.Vector3(),bend=new T.Vector3();
 const direction=new T.Vector2(0,1),nextDirection=new T.Vector2(),world=new T.Vector2(parent.position.x,parent.position.z);
 let lastTime,yaw,phase=0,strength=0,recoil=0,recoilSide=0;
 function connect(segment,low,high){
  delta.subVectors(high,low);const length=delta.length();
  segment.position.copy(low).lerp(high,.5);segment.scale.y=length;
  segment.quaternion.setFromUnitVectors(up,delta.multiplyScalar(1/length));
 }
 return {
  set visible(value){root.visible=value;},
  pose(strike,side){recoil=strike;recoilSide=side;},
  update(heading,walking,time){
   const dt=lastTime===undefined?0:T.MathUtils.clamp(time-lastTime,0,.07);lastTime=time;
   const dx=parent.position.x-world.x,dz=parent.position.z-world.y;world.set(parent.position.x,parent.position.z);
   const travelled=Math.hypot(dx,dz),moving=walking&&dt>0&&travelled>.0001&&travelled<1.5;
   const blend=1-Math.exp(-dt*18);
   if(yaw===undefined||travelled>=1.5)yaw=heading;
   else yaw+=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw))*blend;
   root.rotation.y=yaw;
   strength=T.MathUtils.lerp(strength,moving?Math.min(1,travelled/dt/2.5):0,blend);
   const stride=T.MathUtils.lerp(.87,1.28,strength);
   if(moving){
    phase=(phase+travelled/stride)%1;
    nextDirection.set((dx*Math.cos(yaw)-dz*Math.sin(yaw))/travelled,(dx*Math.sin(yaw)+dz*Math.cos(yaw))/travelled);
    direction.lerp(nextDirection,blend);
   }
   const swing=Math.sin(phase*Math.PI*2)*strength;
   const bob=(Math.cos(phase*Math.PI*4)*-.027+.01)*strength;
   torso.position.y=bob;torso.rotation.z=swing*.045-recoil*recoilSide*.12;torso.rotation.x=direction.y*strength*.046+recoil*.09;
   hood.rotation.y=-swing*.055;
   for(const [index,arm] of arms.entries()){
    arm.rotation.x=(index?1:-1)*swing*(staff&&index===0?.11:.25)-recoil*.19;
    arm.rotation.z=(index?1:-1)*(.065+Math.abs(swing)*.034);
   }
   for(const [index,leg] of legs.entries()){
    const {offset,lift}=walkFoot(phase+index*.5,stride);
    leg.hip.set(leg.side*.113,.738+bob,0);
    leg.ankle.set(leg.side*.118+direction.x*offset*strength,.086+lift*strength,direction.y*offset*strength);
    delta.subVectors(leg.ankle,leg.hip);const length=Math.min(bootLength*2-.002,delta.length());delta.normalize();
    bend.copy(forward).addScaledVector(delta,-forward.dot(delta)).normalize();
    leg.knee.copy(leg.hip).addScaledVector(delta,length*.5).addScaledVector(bend,Math.sqrt(bootLength**2-length**2*.25));
    connect(leg.thigh,leg.knee,leg.hip);connect(leg.shin,leg.ankle,leg.knee);
    leg.foot.position.copy(leg.ankle);leg.foot.position.y-=.017;leg.foot.position.z+=.049;
    leg.foot.rotation.x=lift*strength*-.85;
   }
  }
 };
}
