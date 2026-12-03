import {riverPaint} from './river-paint.mjs';
import * as T from '../node_modules/three/build/three.module.js';
import {box,groundStones,meadowGrass,paintedMaterial,round,tube,woods} from './art.mjs';
import {actorSprite} from './sprites.mjs';
import {random} from './world.mjs';
import {bridgeSite as site,bridgeWords,repairPose} from './bridge.mjs';
import {paintGlyphs} from './glyphs.mjs';

function group(parent,[x,z]){
 const model=new T.Group();model.position.set(x,0,z);parent.add(model);return model;
}
function surface(scene,x,y,z,w,d,color,kind){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),paintedMaterial(color,kind));
 if(mesh.material.map){
  const tex=mesh.material.map.clone();
  const metres=kind==='grass'?4.5:3;
  tex.repeat.set(w/metres,d/metres);tex.needsUpdate=true;
  mesh.material=mesh.material.clone();mesh.material.map=tex;mesh.material.bumpMap=tex;
 }
 mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);mesh.receiveShadow=true;scene.add(mesh);return mesh;
}
function plank(scene,color,x,y,z,w,h,d){
 const mesh=box(scene,color,x,y,z,w,h,d);mesh.material=paintedMaterial(color,'wood');return mesh;
}
function slate(scene,color,x,y,z,w,h,d){
 const mesh=box(scene,color,x,y,z,w,h,d);mesh.material=paintedMaterial(color,'stone');return mesh;
}
function wheel(wagon,x,z){
 const frame=group(wagon,[x,z]);frame.position.y=.7;
 const rim=new T.Mesh(new T.TorusGeometry(.62,.058,8,24),paintedMaterial(0x574034,'wood'));
 rim.rotation.y=Math.PI/2;frame.add(rim);
 for(let i=0;i<6;i++)plank(frame,0x896442,0,0,0,.08,1.16,.075).rotation.x=i*Math.PI/6;
 tube(frame,0x4e4941,0,0,0,.16,.22).rotation.z=Math.PI/2;
}

export function buildBridgeScene(scene,seed,groundWaves=[]){
 const rng=random(seed^0xa61e23), pickables=[],boxes=[];
 const range=site.bankNear-site.bankFar, middle=(site.bankFar+site.bankNear)/2;
 surface(scene,0,-.04,(40+site.bankNear)/2,72,40-site.bankNear,0xa5a56b,'grass');
 surface(scene,0,-.045,(site.bankFar-37)/2,72,site.bankFar+37,0x909e67,'grass');
 const river=riverPaint(72,range+.2);
 const water=new T.Mesh(new T.PlaneGeometry(72,range+.2),river.material);
 water.rotation.x=-Math.PI/2;water.position.set(0,-.46,middle);water.receiveShadow=true;scene.add(water);
 const nearLength=23.5-site.bankNear,farLength=site.bankFar+28;
 surface(scene,0,.002,(23.5+site.bankNear)/2,4.6,nearLength,0x8f7c5f,'mud');
 surface(scene,0,.002,(site.bankFar-28)/2,4.6,farLength,0xa48d68,'mud');
 const stones=[];
 for(const side of [-1,1]){
  surface(scene,side*1.03,.012,(23.5+site.bankNear)/2,.225,nearLength,0x786b54,'brush');
  for(let edge=0;edge<28;edge++){
   const x=side*(2.2+rng()*.25),z=site.bankNear+.38+edge*.78;
   stones.push({x,y:.015,z,w:.11+rng()*.22,h:.06,d:.12+rng()*.29});
  }
 }
 const ripples=Array.from({length:28},(_,i)=>{
  const m=box(scene,i%4?0x8eb3a4:0xacc5b6,-22+rng()*45,-.433,middle+(rng()-.5)*range,1.1+rng()*2,.018,.024);
  return {m,x:m.position.x,speed:.25+rng()*.32};
 });
 const trees=[];
 for(let i=0;i<48;i++){
  const x=(rng()-.5)*43,z=(rng()-.5)*46;
  if(Math.abs(x)<5.6||z>site.bankFar-.5&&z<site.bankNear+.5)continue;
  const h=3+rng()*6;
  trees.push({x,z,h,tint:rng()*.64});
  // Preserve the layout sequence used for rocks and roadside plants.
  rng();rng();rng();
 }
 const {canopyBounds,updateDetail}=woods(scene,trees);
 const grassAreas=[];
 for(const side of [-1,1])for(const [z,count] of [[-14,590],[1,740],[12,840],[22,630]]){
  grassAreas.push([side*6.3,z,8,9,count,z<-5]);
  grassAreas.push([side*14.3,z,8,9,Math.round(count*.48),true]);
 }
 const grassDetail=meadowGrass(scene,random(seed^0x9873),groundWaves,(x,z)=>Math.abs(x)<2.65||z>site.bankFar-.65&&z<site.bankNear+.48||Math.abs(x-site.wagon[0])<1.65&&Math.abs(z-site.wagon[1])<2.6,grassAreas);
 const bankRng=random(seed^0x4713);
 for(const [z,inward] of [[site.bankFar,1],[site.bankNear,-1]]){
  const positions=[],colors=[],indices=[];
  for(let i=0;i<=144;i++){
   const x=i*.5-36, lip=.25+.40*bankRng()+.17*Math.sin(x*1.4);
   for(const [offset,y,shade] of [[-.18,.008,0x959768],[lip,-.22,0x807450],[lip+.34,-.48,0x605f48]]){
    positions.push(x,y,z+inward*offset);
    const c=new T.Color(shade).multiplyScalar(.87+.22*bankRng());colors.push(c.r,c.g,c.b);
   }
   if(i)for(let j=0;j<2;j++){const a=(i-1)*3+j;indices.push(a,a+3,a+1,a+1,a+3,a+4);}
  }
  const geo=new T.BufferGeometry();geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const mud=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1}));
  mud.receiveShadow=true;scene.add(mud);
  const reeds=new T.BufferGeometry(),blades=[];
  for(let patch=0;patch<58;patch++){
   const cx=(bankRng()-.5)*67;if(Math.abs(cx)<2.5)continue;
   for(let j=0;j<8;j++){
    const x=cx+bankRng()*.65,base=z+inward*(.1+bankRng()*.35);
    blades.push(x,-.15,base,x+.04,-.15,base+.02,x+.14,bankRng()*.63,base+.08);
   }
  }
  reeds.setAttribute('position',new T.Float32BufferAttribute(blades,3));
  scene.add(new T.Mesh(reeds,new T.MeshBasicMaterial({color:0x898b4c,side:T.DoubleSide})));
 }
 for(let i=0;i<98;i++){
  const x=(rng()-.5)*31,z=(rng()-.5)*37;
  if(z>site.bankFar-.25&&z<site.bankNear+.25||Math.abs(x)<2.55)continue;
  if(Math.abs(x)>5.3)stones.push({x,y:.045,z,w:.26+rng()*.7,h:.17+rng()*.33,d:.22+rng()*.73});
  else for(let j=0;j<3;j++)tube(scene,i%3?0x8b9461:0xe3c58b,x+(j-1)*.11,.12,z+j*.05,.027,.18+rng()*.23).rotation.z=(j-1)*.28;
 }
 for(const z of [site.bankNear,site.bankFar])for(let i=-10;i<=10;i++){
  if(Math.abs(i)<2)continue;
  stones.push({x:i*1.5+bankRng()*.7,y:-.17,z:z+(rng()-.5)*.9,w:.16+rng()*.56,h:.14+rng()*.23,d:.2+bankRng()*.41});
 }
 groundStones(scene,stones,seed^0x52a7);

 const wagon=group(scene,site.wagon);wagon.rotation.y=-.23;
 plank(wagon,0x72513b,0,.76,0,1.52,.19,3.3);
 for(const side of [-1,1]){
  plank(wagon,0x92623f,side*.79,1.01,0,.13,.48,3.3);
  plank(wagon,0x63513a,side*.55,.84,-2.1,.085,.13,1.8);
  for(const z of [-1.04,1.04])wheel(wagon,side*.84,z);
 }
 for(let i=0;i<5;i++)round(wagon,i%2?0xb08b56:0xa07a55,(i%2-.5)*.77,.99+i*.09,.88-i*.49,.37,.36,.53);
 for(let i=0;i<5;i++){
  const batten=new T.Mesh(new T.TorusGeometry(.8,.036,6,20,Math.PI),paintedMaterial(0x78624c,'wood'));
  batten.position.set(0,1.18,-1.25+i*.62);wagon.add(batten);
 }
 const cover=new T.Mesh(new T.CylinderGeometry(.81,.81,2.55,20,1,true,0,Math.PI),paintedMaterial(0xa69065,'brush').clone());
 cover.material.side=T.DoubleSide;cover.rotation.x=Math.PI/2;cover.position.set(0,1.22,0);wagon.add(cover);
 boxes.push({id:'wagon',x:site.wagon[0],z:site.wagon[1],w:1.9,d:3.25});

 function subject(id,name,position,draw,mass,footprint){
  const g=group(scene,position),[x,z]=position;
  draw(g);
  const entity={id,name,kind:mass>0?'Loose object':'Fixed stone',x,y:0,z,vx:0,vy:0,vz:0,movable:mass>0,props:{MASS:mass||80},g};
  g.userData.entity=entity;pickables.push(g);
  if(footprint)boxes.push({id,x,z,w:footprint[0],d:footprint[1]});
  return entity;
 }
 let inscription,attunedPlate;
 const pillar=subject('pillar','Standing stone',site.pillar,g=>{
  slate(g,0x788982,0,.15,0,1.55,.32,1.02);
  slate(g,0x6d7f76,0,1.16,0,1.16,1.96,.63).rotation.z=-.06;
  slate(g,0x748581,.03,2.088,0,.98,.35,.58).rotation.z=-.09;
  function plate(attuned){
   const canvas=document.createElement('canvas');canvas.width=108;canvas.height=45;
   paintGlyphs(canvas.getContext('2d'),bridgeWords,{attuned});
   const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
   const mesh=new T.Mesh(new T.PlaneGeometry(1.07,.45),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false,opacity:.94}));
   mesh.position.set(.035,1.52,.345);g.add(mesh);return mesh;
  }
  inscription=plate(false);attunedPlate=plate(true);attunedPlate.visible=false;
 },0,[1.26,.82]);
 const pebble=subject('pebble','Practice pebble',site.pebble,g=>{
  const m=new T.Mesh(new T.DodecahedronGeometry(.32),paintedMaterial(0xbcaa79,'stone'));m.scale.set(1,.68,.94);m.position.y=.20;m.castShadow=true;g.add(m);
 },1);
 const beam=subject('beam','Loose bridge beam',site.beam,g=>{
  plank(g,0xc38a54,0,.21,0,3.6,.39,.4);
  for(const x of [-1.55,1.55])plank(g,0x4d4c40,x,.221,0,.17,.42,.44);
  g.rotation.y=.11;
 },3,[3.55,.48]);
 const handoff=new T.Group();handoff.position.set(site.handoff[0],.015,site.handoff[1]);scene.add(handoff);
 for(const x of [-.87,.87]){tube(handoff,0xcdb97d,x,.135,0,.065,.26);plank(handoff,0xb5a16b,x,.03,0,.12,.03,.55);}
 for(let i=0;i<7;i++)box(handoff,0xe0c481,-.66+i*.22,.008,0,.105,.015,.033);
 const incomplete=new T.Group(),completed=new T.Group(),rails=new T.Group();scene.add(incomplete,completed);completed.add(rails);completed.visible=false;
 const boards=[],joists=[];
 for(const z of [site.bankNear+.14,site.bankFar-.1]){
  slate(scene,0x878571,0,-.055,z,4.04,.42,.63);
  for(const x of [-1.75,1.75])tube(scene,0x6d5442,x,.36,z,.13,.8);
 }
 for(const x of [-1.26,1.26]){
  plank(incomplete,0x81604a,x,-.09,site.bankNear-.39,.25,.26,1.19).rotation.x=.24;
  plank(incomplete,0x7e6147,x,.09,site.bankFar+.44,.22,.22,.94);
  joists.push(plank(completed,0x926b4a,x,-.19,middle,.27,.27,range+.6));
 }
 for(let i=0;i<17;i++)boards.push(plank(completed,i%3?0x9c7c57:0xac8660,0,.007,site.bankNear-i*range/16,3.6,.12,range/16-.016));
 const stack=group(scene,[-2.75,site.bankNear+1.08]);
 for(let i=0;i<5;i++)plank(stack,i%2?0x9c7c57:0xac8660,0,.08+i*.075,0,.65,.068,2.7);
 for(const side of [-1,1]){
  plank(rails,0x644d39,side*1.61,.67,middle,.12,.13,range);
  for(let i=1;i<4;i++)tube(rails,0x816047,side*1.61,.37,site.bankNear-i*range/4,.08,.75);
 }

 const gate=group(scene,site.gate);
 for(const [side,x] of [[-1,-2.4],[1,2.4]]){
  slate(gate,0x9e9a83,x,1.36,0,1.12,2.72,1.03);
  slate(gate,0x777d6f,x,2.65,0,1.32,.37,1.19);
  for(let i=0;i<9;i++)tube(gate,0x705d47,x+side*(.65+i*.44),.82,0,.11,1.7+i*.022);
 }
 plank(gate,0x72513a,0,2.82,0,5.4,.25,.38);
 plank(gate,0x9c734c,0,2.51,.24,2.01,.44,.15);
 for(const x of [-.84,.84])round(gate,0xffcb6e,x,2.39,.33,.075,.13,.08);

 function person(id,name,point,style,color){
  const g=group(scene,point),actor={id,name,kind:id==='halden'?'Caravan master':id==='crew-a'?'Roadwright':'Wagon driver',x:point[0],z:point[1],g,home:point,rotation:Math.PI*.3,rig:actorSprite(g,{id,style,color})};
  g.userData.entity=actor;pickables.push(g);return actor;
 }
 const halden=person('halden','Halden Mercer',site.halden,'guard',0x827052);
 const crew=[person('crew-a','Nessa',[-2.35,-2.15],'person',0xb07849),person('crew-b','Iven',[2.7,-1.55],'person',0x9f7765)];
 const traveller=group(scene,site.start),travellerRig=actorSprite(traveller,{id:'self',color:0x356d79});
 const cue=new T.Mesh(new T.RingGeometry(.71,.81,40),new T.MeshBasicMaterial({color:0xc6e9b8,side:T.DoubleSide,transparent:true,opacity:.9,depthWrite:false}));
 cue.rotation.x=-Math.PI/2;cue.visible=false;scene.add(cue);
 let force=null;
 const mix=T.MathUtils.lerp;
 function poseActor(actor,x,z,time,camera){
  const dx=x-actor.x,dz=z-actor.z,walking=Math.hypot(dx,dz)>.002;
  if(walking)actor.rotation=Math.atan2(dx,dz);
  actor.x=x;actor.z=z;actor.g.position.set(x,0,z);actor.rig.update(camera,actor.rotation,walking,time,1);
 }
 function update({time,player,camera,heading,walking,showTraveller=true,repaired,repair,haldenWalk,attuned,beamPending,target,valid,reduced}){
  river.update(time,reduced);
  for(const {m,x,speed} of ripples)m.position.x=-23+((x+23+(reduced?0:time)*speed)%46);
  traveller.visible=showTraveller;
  traveller.position.set(player.x,player.y,player.z);travellerRig.update(camera,heading,walking,time);
  const first=haldenWalk<1.7,t=first?haldenWalk/1.7:(haldenWalk-1.7)/2.05;
  poseActor(halden,mix(first?site.halden[0]:.15,first?.15:-2.05,t),mix(first?site.halden[1]:6.8,first?6.8:-.1,t),time,camera);
  for(const entity of [pebble,beam])entity.g.position.set(entity.x,Math.max(0,entity.y),entity.z);
  const obstacle=boxes.find(b=>b.id===beam.id);obstacle.x=beam.x;obstacle.z=beam.z;
  const building=repair!==null,pose=building?repairPose(repair,beam):null,laid=repaired||!!pose&&pose.settle>=1;
  completed.visible=repaired||building;incomplete.visible=!laid;beam.g.visible=!laid;handoff.visible=!repaired&&!building&&beamPending;
  if(pose){
   beam.g.position.set(pose.x,.65*pose.lift-.35*pose.settle,pose.z);beam.g.rotation.y=.11+pose.angle;
  }
  for(const joist of joists)joist.visible=laid;
  const deckAge=building?repair-pose.deckStart:0;
  for(const [i,board] of boards.entries()){
   const place=building?deckAge-i*pose.boardInterval:0;
   board.visible=repaired||building&&place>=0;
   board.position.y=.007+(reduced||repaired?0:Math.max(0,1-place/.2)*.38);
  }
  rails.visible=repaired||building&&pose.rails>0;rails.scale.y=repaired?1:pose?.rails||0;
  stack.visible=!repaired;stack.scale.y=building?Math.max(.04,1-deckAge/2.4):1;
  for(const [i,actor] of crew.entries()){
   const side=i?1:-1;
   let [x,z]=actor.home;
   if(repaired){x=i?1.22:-1.94;z=i?site.bankFar+.8:site.bankNear+.68;}
   else if(pose){
    const reachX=mix(actor.home[0],beam.x+side*1.75,pose.approach),reachZ=mix(actor.home[1],beam.z+.34,pose.approach);
    x=mix(reachX,i?1.22:-1.94,pose.carry);z=mix(reachZ,site.bankNear+.68,pose.carry);
    if(deckAge>.45&&i===1)z=mix(z,site.bankFar+.8,Math.min(1,(deckAge-.45)/2.2));
   }
   poseActor(actor,x,z,time,camera);
  }
  inscription.visible=!attuned;attunedPlate.visible=attuned;
  const age=force?time-force.time:1;
  if(force && age<.56 && !reduced){
   const strike=Math.sin(Math.min(1,age/.16)*Math.PI/2)*Math.exp(-age*7);
   traveller.position.x-=force.dx*strike*.20;traveller.position.z-=force.dz*strike*.20;
   travellerRig.pose(strike,force.dx*camera.matrixWorld.elements[0]+force.dz*camera.matrixWorld.elements[2]);
   if(!building){
    force.target.g.position.y+=Math.sin(Math.min(1,age/.38)*Math.PI)*.12;
    force.target.g.rotation.z=strike*.095;
   }
  }else{
   travellerRig.pose(0,0);
   if(force){force.target.g.rotation.z=0;force=null;}
  }
  cue.visible=!!target&&target.g.visible;
  if(cue.visible){cue.position.set(target.x,.04,target.z);cue.scale.setScalar(target===beam?1.65:target===pebble?.58:1);cue.material.color.setHex(valid?0xc6e9b8:0xd9ab79);}
 }
 return {pillar,pebble,beam,halden,crew,gate,boxes,canopyBounds,pickables,update,
  detail(camera,quality){updateDetail(camera,quality);grassDetail(camera,quality);},
  push(origin,target,time){if(force)force.target.g.rotation.z=0;const dx=target.x-origin.x,dz=target.z-origin.z,d=Math.hypot(dx,dz)||1;force={dx:dx/d,dz:dz/d,target,time};}};
}
