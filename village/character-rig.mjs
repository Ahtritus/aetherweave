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

export function createCharacterRig(parent,{color,skin,hair=0x4e483e,hooded=false,staff=false,book=false,guard=false,mantle=false,portrait=false,height=1,girth=1}){
 const root=new T.Group(),torso=new T.Group(),hood=new T.Group();
 root.userData.cameraActor=true;root.scale.set(girth,height,girth);parent.add(root);root.add(torso);torso.add(hood);
 const leather=0x45372d,trim=0x927652,boots=0x302c29,shirt=new T.Color(color).lerp(new T.Color(0x303535),.29).getHex();
 fittedMesh(torso,color,[[.43,0,0,-.02],[.45,.33,.21,-.035],[.68,.29,.18,-.022],[.93,.22,.155],[1.19,.245,.185],[1.37,.292,.18],[1.47,.16,.105],[1.5,0,0]],portrait?24:12);
 fittedMesh(torso,leather,[[.975,.259,.188],[.988,.264,.195],[1.049,.258,.195],[1.064,.253,.188]],12,'leather');
 box(torso,trim,0,1.025,.201,.117,.086,.025);
 if(book){
  box(torso,0x725136,-.046,1.19,-.19,.237,.291,.065).rotation.z=-.16;
  box(torso,0xb1a07c,-.047,1.185,-.233,.193,.25,.024).rotation.z=-.16;
 }
 hood.position.y=1.66;
 if(hooded){
  fittedMesh(hood,shirt,[[-.245,0,0,-.03],[-.21,.205,.153,-.05],[-.075,.172,.174,-.076],[.066,.164,.188,-.061],[.161,.118,.14,-.081],[.225,.068,.093,-.12],[.275,0,0,-.136]]);
  round(hood,skin,0,.006,.054,.132,.161,.126);
  round(hood,shirt,0,-.12,.07,.151,.065,.116);
 }else if(portrait){
  fittedMesh(hood,skin,[[-.153,0,0,.053],[-.119,.064,.081,.048],[-.074,.106,.109,.025],
   [-.013,.132,.115,.013],[.052,.139,.125,0],[.104,.123,.116,-.012],[.156,.08,.084,-.028],[.182,0,0,-.032]],24,'skin');
  for(const side of [-1,1]){
   const ear=round(hood,skin,side*.131,-.026,-.003,.025,.047,.027);
   ear.rotation.z=-side*.24;
  }
  // Bend the eye artwork over the cheeks and nose bridge.
  const eyeBand=new T.PlaneGeometry(.222,.134,20,3),face=eyeBand.attributes.position;
  for(let i=0;i<face.count;i++){
   const x=face.getX(i),y=face.getY(i);
   face.setZ(i,.019+.125*Math.sqrt(Math.max(0,1-(x/.138)**2))-.019*Math.abs(y));
  }
  const eyes=new T.Mesh(eyeBand,paintedMaterial(0xffffff,'skin'));
  eyes.position.y=.018;eyes.userData.portraitEyes=true;hood.add(eyes);
  const nose=fittedMesh(hood,skin,[[-.044,.012,.008,.137],[-.037,.023,.011,.144],[-.030,.018,.017,.149],[.002,.014,.011,.135],[.029,.011,.006,.123]],12,'skin');
  nose.rotation.x=-.025;
  round(hood,0x5a5a5a,0,-.083,.133,.024,.004,.004);
  fittedMesh(hood,hair,[[-.091,.108,.079,-.069],[-.018,.148,.119,-.054],[.074,.155,.135,-.028],
   [.142,.146,.131,-.036],[.19,.106,.094,-.034],[.215,0,0,-.039]],24,'hair');
  const locks=mantle?15:9;
  for(let i=0;i<locks;i++){
   const a=i/locks*Math.PI*2, strand=1+.19*Math.sin(i*5.1);
   const lock=fittedMesh(hood,i%4?hair:new T.Color(hair).multiplyScalar(1.8).getHex(),
    [[-.12,0,0,.046],[-.052,.017,.022,.022],[.025,.035,.027],[.073,.024,.02],[.094,0,0]],10,'hair');
   lock.position.set(Math.sin(a)*.107,.133+Math.cos(i*4)*.022,Math.cos(a)*.083);
   lock.rotation.set(Math.cos(a)*-.57,.56+a,-Math.sin(a)*.87);
   lock.scale.set(strand*.79,strand*(1.13+.24*Math.cos(a)),strand*.66);
  }
 }else{
  round(hood,skin,0,.024,0,.145,.175,.135);
  round(hood,hair,0,.141,-.04,.15,.084,.14);
  if(mantle){
   round(hood,hair,0,.084,-.047,.148,.133,.131);
   for(let i=0;i<7;i++){
    const a=i/7*Math.PI*2, lock=new T.Mesh(new T.ConeGeometry(.083,.235,5),paintedMaterial(hair,'cloth'));
    lock.position.set(Math.sin(a)*.092,.139+Math.sin(i*2)*.024,Math.cos(a)*.087);
    lock.rotation.set(Math.cos(a)*.96,.15*i,-Math.sin(a)*.9);
    hood.add(lock);
   }
  }
  if(guard)fittedMesh(hood,0x777568,[[.075,.16,.158],[.115,.171,.164],[.205,.133,.12,-.03],[.232,0,0,-.04]],10,'stone');
 }
 if(!portrait||hooded){
  round(hood,skin,0,.004,hooded?.155:.123,.027,.048,.038);
  for(const side of [-1,1])box(hood,0x382c25,side*.055,.056,hooded?.165:.134,.038,.012,.014);
 }

 const cape=new T.Group();
 let cloth,restCloth;
 if(mantle){
  cape.position.set(0,1.33,-.14);
  torso.add(cape);
  const positions=[],indices=[],uv=[];
  for(let row=0;row<=16;row++){
   for(let column=0;column<=30;column++){
    const t=row/16,a=column/30*Math.PI;
    uv.push(column/30,t);
    const w=.28+.19*t+.05*Math.sin(t*2.6);
    const fold=Math.cos(a*8+t*1.3)*(.011+t*.041)+Math.sin(a*3-t*2)*.068*t;
    const hem=1.05+.14*Math.sin(a*1.6)-.073*Math.sin(a*10);
    positions.push(Math.cos(a)*w-t*t*.25,-t*hem,.05-Math.sin(a)*(.13+t*.34)+fold);
    if(row&&column){
     const p=row*31+column;indices.push(p-32,p-1,p-31,p-1,p,p-31);
    }
   }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const fabric=paintedMaterial(0x353535,'cloth').clone();
  fabric.side=T.DoubleSide;
  fabric.map=null;
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  restCloth=geometry.attributes.position.array.slice();
  cloth=new T.Mesh(geometry,fabric);cloth.userData.mantle=true;
  cloth.castShadow=true;cloth.receiveShadow=true;cape.add(cloth);
  fittedMesh(torso,0x575757,[[1.28,.197,.175,-.044],[1.34,.272,.197,-.013],
   [1.39,.261,.202,-.019],[1.48,.183,.139,-.018],[1.53,.129,.113,-.012]],24);
  if(portrait){
   const positions=[],indices=[];
   for(let j=0;j<=12;j++){
    const t=j/12,y=.92+.50*t,x=-.20+.40*t;
    const width=.254+.038*t,depth=.184+.02*t;
    for(const offset of [-.028,.028]){
     const xx=x+offset;
     positions.push(xx,y,depth*Math.sqrt(Math.max(.06,1-(xx/width)**2))+.022);
    }
    if(j){const i=j*2;indices.push(i-2,i-1,i,i-1,i+1,i);}
   }
   const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   geometry.setIndex(indices);geometry.computeVertexNormals();
   torso.add(new T.Mesh(geometry,paintedMaterial(leather,'leather')));
  }
  const pouch=fittedMesh(torso,0x514c48,[[.775,0,0],[.788,.075,.046],[.875,.081,.054],[.93,.066,.04],[.941,0,0]],14,'leather');
  pouch.position.set(-.241,0,-.16);
  pouch.rotation.z=.16;
 }
 const arms=[-1,1].map(side=>{
  const arm=new T.Group();arm.position.set(side*.246,1.36,.005);torso.add(arm);
  if(portrait){
   fittedMesh(arm,shirt,[[-.235,.058,.058],[-.193,.075,.068],[-.13,.084,.080],[-.075,.093,.095],[.005,.102,.099],[.057,.078,.071],[.08,.013,.015]],18);
   const elbow=new T.Group();arm.add(elbow);elbow.position.y=-.213;
   arm.userData.elbow=elbow;
   fittedMesh(elbow,color,[[-.196,.049,.047],[-.169,.052,.046],[-.127,.064,.055],[-.078,.071,.061],[.002,.063,.065],[.028,.053,.044]],16);
   fittedMesh(elbow,leather,[[-.210,.048,.049],[-.201,.056,.053],[-.163,.057,.052],[-.155,.052,.049]],16,'leather');
   fittedMesh(elbow,skin,[[-.276,.031,.020,.016],[-.26,.049,.025,.014],[-.23,.046,.030,.012],[-.204,.033,.031]],14,'skin');
   for(let i=0;i<5;i++){
    const thumb=i===4,len=thumb?.05:.052-.009*Math.abs(i-1);
    const finger=fittedMesh(elbow,skin,[[-len,.004,.006,.020],[-len*.75,.010,.010,.015],[-len*.42,.011,.012,.006],[0,.012,.014]],8,'skin');
    finger.position.set(thumb?-side*.042:(i-1.5)*.022,thumb?-.233:-.26,.014);
    finger.rotation.z=thumb?-side*.47:(i-1.5)*.07;
   }
  }else{
   fittedMesh(arm,shirt,[[-.436,0,0],[-.413,.067,.066],[-.315,.073,.077],[-.12,.109,.104],[.035,.106,.103],[.076,0,0]]);
   round(arm,skin,0,-.421,.017,.066,.080,.061);
  }
  if(staff&&side===-1){
   const ash=tube(arm,0x60442d,-.065,-.365,.045,.027,1.57);
   ash.rotation.z=-.10;
   round(arm,trim,.015,.425,.045,.057,.108,.051);
  }
  return arm;
 });
 const legs=[-1,1].map(side=>({side,hip:new T.Vector3(),ankle:new T.Vector3(),knee:new T.Vector3(),
  thigh:portrait?fittedMesh(root,0x555555,[[0,.072,.068],[.16,.085,.076],[.37,.093,.084],[.69,.116,.101],[1,.098,.091]],16):tube(root,0x4f4537,0,0,0,.096,1),shin:portrait?fittedMesh(root,boots,[[0,.060,.062],[.22,.073,.069],[.61,.090,.081],[.88,.077,.079],[.92,.091,.088],[1,.088,.086]],18,'leather'):tube(root,0x45382d,0,0,0,.076,1),
  foot:portrait?round(root,boots,0,0,0,.085,.069,.146):box(root,boots,0,0,0,.166,.127,.28)
 }));
 if(portrait)for(const leg of legs){leg.thigh.geometry.translate(0,-.5,0);leg.shin.geometry.translate(0,-.5,0);}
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
  castingHand(target){const joint=arms[0].userData.elbow;return (joint||arms[0]).localToWorld(target.set(0,joint?-.28:-.475,.018));},
  update(heading,walking,time,reach=0,breeze=0){
   const dt=lastTime===undefined?0:T.MathUtils.clamp(time-lastTime,0,.07);lastTime=time;
   const dx=parent.position.x-world.x,dz=parent.position.z-world.y;world.set(parent.position.x,parent.position.z);
   const travelled=Math.hypot(dx,dz),moving=walking&&dt>0&&travelled>.0001&&travelled<1.5;
   const blend=1-Math.exp(-dt*18);
   const yawBefore=yaw??heading;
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
   if(portrait)for(const [i,arm] of arms.entries())arm.userData.elbow.rotation.x=-.18-.21*Math.abs(swing)-(i===0?reach*.27:0);
   arms[0].rotation.x=T.MathUtils.lerp(arms[0].rotation.x,-1.49,reach);
   arms[0].rotation.z-=reach*.24;
   cape.rotation.z=-swing*.085+reach*.085+breeze*.045;
   cape.rotation.x=-strength*.12-reach*.12-Math.abs(breeze)*.055;
   if(cloth&&portrait){
    const position=cloth.geometry.attributes.position;
    const turn=T.MathUtils.clamp((yaw-yawBefore)/Math.max(.008,dt),-3,3);
    cape.userData.lag=T.MathUtils.lerp(cape.userData.lag||0,turn,1-Math.exp(-dt*5));
    for(let i=0;i<position.count;i++){
     const t=Math.floor(i/31)/16, across=(i%31)/30, weight=t*t;
     const ripple=Math.sin(time*5.2-t*5+across*3)*(strength*.055+Math.abs(breeze)*.030);
     position.setXYZ(i,restCloth[3*i]+weight*(breeze*.12+cape.userData.lag*.085),
      restCloth[3*i+1]+weight*(strength*.08+Math.abs(ripple)),
      restCloth[3*i+2]-weight*(strength*.26+reach*.16+ripple));
    }
    position.needsUpdate=true;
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
