import * as T from '../node_modules/three/build/three.module.js';
import {box,groundStones,round,tube,house,table,person,woods,riverbank,paintedMaterial} from './art.mjs';
import {random} from './world.mjs';
import {townPlaces,wardResidents} from './town-story.mjs';
import {jailCell,wardLandmark,streetSign} from './ward-art.mjs';
import {bookLandmarks,dressBookLandmark} from './book-town.mjs';
import {furnishBookRoom} from './room-furnishings.mjs';
import {streetCorridor} from './camera-geometry.mjs';

export const establishments=[
 ['tavern','The Crooked Hart','Tavern',-15,13,10,8],
 ['guild','Adventurers’ Guild','Contracts & monster parts',15,13,12,9],
 ['smith','The Iron Bell','Blacksmith',-30,-6,10,8],
 ['apothecary','Foxglove & Flint','Apothecary',-15,-14,9,7],
 ['goldsmith','The Golden Finch','Goldsmith',15,-14,9,7],
 ['exchange','Alderwick Exchange','Merchant',30,-6,10,8],
 ['bakery','Elin’s Bakehouse','Baker',-30,15,9,7],
 ['inn','The Wayfarer’s Rest','Inn',30,15,10,9],
 ['provisions','Northroad Outfitters','Provisions',-15,30,10,7],
 ['weaver','The Red Thread','Clothier',15,30,9,7],
 ['herbalist','Bram’s Garden House','Herbalist',-30,-27,8,7],
 ['manor','House Ashcombe','Lord’s manor',0,-33,16,11],
 ['farm','Eastfield Farm','Farmstead',31,-29,10,8],
 ...townPlaces
];
export function townLayout(seed,{book=false}={}){
 const r=random(seed),list=book?[...establishments,['mill','Alderwick Mill','Grain mill',23.8,5.1,5.3,5.3]]:establishments;
 return list.map(([id,name,role,x,z,w,d])=>{
  const landmark=book&&bookLandmarks[id];
  if(landmark)({name,x,z}=landmark);
  if(book&&id==='goldsmith'){x=-30;z=-6;}
  return {id,name,role,x:x+(r()-.5)*.5,z:z+(r()-.5)*.5,w,d,roof:r()};
 });
}
export const residents=[
 {id:'sage',name:'Elowen',role:'Wandering magician',x:-3,z:5,color:0x556c90,style:'mage',story:'Magic has a grammar, traveller. But you needn’t learn every word before your first adventure.'},
 {id:'miller',name:'Anwen',role:'Miller',x:3.2,z:5.3,color:0x8c7358,story:'We’ve turned this wheel with aether as long as I can remember.'},
 {id:'sera',name:'Sera',role:'Guild registrar',x:10,z:21,color:0x697e70,story:'The Greywood road has teeth again. Sign on with the guild; there’s honest coin and useful magic in it.'},
 {id:'marta',name:'Marta',role:'Publican',building:'tavern',inside:true,color:0x986a55,story:'The Hart has beds, hot stew, and a wizard who owes me three weeks’ rent. Buy him an ale; perhaps he’ll tell you something useful.'},
 {id:'orin',name:'Orin the Unhurried',role:'Wizard at leisure',building:'tavern',inside:true,offset:3,zOffset:2.6,color:0x77769b,style:'mage',story:'A spell is much like a good ale. Someone else can make it; you may still enjoy it. A pint for a working, perhaps?'},
 {id:'ada',name:'Ada',role:'Apothecary',building:'apothecary',color:0x74865e,story:'A sporecap makes a good tonic, provided you get it before it gets you.'},
 {id:'odo',name:'Odo',role:'Blacksmith',building:'smith',color:0x786659,story:'The guards keep me busy. I can reinforce your coat, or buy good iron.'},
 {id:'elin',name:'Elin',role:'Baker',building:'bakery',color:0xb1976c,story:'Bread for the living, breadcrumbs for the foolish. Eat before you go into that wood.'},
 {id:'ivo',name:'Ivo',role:'Merchant',building:'exchange',color:0x586e80,story:'Monster parts go to the guild. Charge, ore, herbs? Those I can trade.'},
 {id:'goldsmith',name:'Ysabet',role:'Goldsmith',building:'goldsmith',color:0x9c854f,story:'A fine focus steadies the hand. I can set your first silver focus for twelve crowns.'},
 {id:'innkeeper',name:'Tomas',role:'Innkeeper',building:'inn',color:0x886356,story:'A bed and a hot meal, five crowns. The road can wait until morning.'},
 {id:'outfitter',name:'Fen',role:'Outfitter',building:'provisions',color:0x718169,story:'Never leave the gate without a tonic. And never drink one after the wolf has already eaten you.'},
 {id:'lise',name:'Lise',role:'Weaver',building:'weaver',color:0x9e6473,story:'Ysabet wants a silver clasp for this sash. Everyone in Alderwick owes someone a favour.'},
 {id:'bram',name:'Bram',role:'Farmer & keeper of old things',x:-26,z:-18,color:0x8b8558,story:'Grandmother said that little stone held a word of power. I’ve never understood it. Help with the garden and it’s yours.'},
 {id:'carrier',name:'Kit',role:'Grain carrier',x:36,z:-17,color:0xb57d49,story:'Merrit fills the sacks. I take them across town to Elin. She mills the grain and fires the oven.'},
 {id:'farmer',name:'Merrit',role:'Farmer',x:35,z:-17,color:0x8b7653,story:'The manor takes a tenth, the crows take another. Those beasts had best leave me the rest.'},
 {id:'lord',name:'Lord Ashcombe',role:'Warden of Alderwick',x:0,z:-24,color:0x6f6887,story:'This town stands because the road stays open. Sera speaks for me in matters of the Greywood.'},
 {id:'knight',name:'Dame Rhos',role:'Knight of the watch',x:5,z:-23,color:0x87959e,style:'guard',story:'The old watchtower has woken. When its guardian lifts its antlers, move. Courage is knowing when to step aside.'},
 {id:'guard_a',name:'Watchman Hal',role:'East gate guard',x:42,z:4,color:0x7b8d95,style:'guard',story:'The watch holds this gate. Out on the road, use C to dodge when you see a beast draw back for a strike.'},
 {id:'guard_b',name:'Watchwoman Nell',role:'East gate guard',x:42,z:-4,color:0x7b8d95,style:'guard',story:'Duskfangs close in quickly. Push them back while they wind up, then let a missile fly.'},
 ...wardResidents
];

export function buildTown(scene,buildings,addBarrier,{book=false}={}){
 const shells=[];
 // Old slate treads follow the two footpaths through the common.
 const paving=new T.Group();scene.add(paving);
 const tread=new T.SphereGeometry(1,14,7);
 const rng=random(84);
 const stones=new T.InstancedMesh(tread,paintedMaterial(0x939391,'brush'),68);
 const pose=new T.Object3D();
 for(let i=0;i<68;i++){
  const t=(i%34-16.5)*.93,side=i<34;
  const cross=1.65*Math.sin(t*.24)+(rng()-.5)*.45;
  pose.position.set(side?t:cross,.085,side?cross:t);
  pose.scale.set(.39+rng()*.27,.055+rng()*.045,.32+rng()*.25);
  pose.rotation.y=rng()*3;pose.updateMatrix();stones.setMatrixAt(i,pose.matrix);
 }
 stones.receiveShadow=true;paving.add(stones);
 for(const b of buildings){
  const g=new T.Group();g.position.set(b.x,0,b.z);scene.add(g);
  const {x,z,w,d}=b;
  const shallow={front:streetCorridor(buildings,{x,z:z+d/2+.4})==='x',back:streetCorridor(buildings,{x,z:z-d/2-.4})==='x',
   west:streetCorridor(buildings,{x:x-w/2-.4,z})==='z',east:streetCorridor(buildings,{x:x+w/2+.4,z})==='z'};
  const houseViews=house(g,b,{book,shallow});shells.push({b,g,...houseViews});
  wardLandmark(houseViews.shell,b);
  if(book&&bookLandmarks[b.id])dressBookLandmark(houseViews.shell,b);
  if(b.id==='jail'){
   jailCell(g);
   addBarrier(b.x+2.6,b.z+.12,3.25,.14,'ferryman');
   addBarrier(b.x+.98,b.z-1.7,.14,3.6,'ferryman');
  }
  const roof=houseViews.shell,crest=b.id==='manor'?8:7;
  streetSign(roof,b.name,0,3.35,b.d/2+.3);
  if(['guild','manor','exchange'].includes(b.id)){
   const x=b.id==='manor'?0:-b.w*.23,z=-b.d*.22;
   box(roof,0xb8a783,x,crest-.65,z,1.65,2,1.65);
   for(const side of [-1,1]){box(roof,0x554737,x+side*.73,crest-.25,z,.13,1.2,1.55);box(roof,0x554737,x,crest-.1,z+side*.78,1.54,.18,.1);}
   const cap=new T.Mesh(new T.ConeGeometry(1.55,2.35,4),paintedMaterial(b.id==='guild'?0x3d586d:0x547a74,'roof'));
   cap.rotation.y=Math.PI/4;cap.position.set(x,crest+1.36,z);roof.add(cap);
   tube(roof,0xbba165,x,crest+2.7,z,.045,.75);box(roof,0xb75e4d,x+.36,crest+2.85,z,.72,.31,.045);
  }
  if(['tavern','apothecary','bakery','smith'].includes(b.id)){
   const signX=b.w*.29,signZ=b.d/2+.65;
   box(roof,0x68513d,signX,2.8,signZ,.13,.14,1.3);
   for(const x of [-.43,.43])tube(roof,0x574b47,signX+x,2.53,signZ+.46,.025,.45);
   box(roof,0xd1af79,signX,2.08,signZ+.46,1.27,.78,.12);
   box(roof,0x5d4747,signX,2.08,signZ+.54,1.13,.66,.06);
   const face=signZ+.61,gold=0xf1cf8a;
   if(b.id==='tavern'){
    box(roof,gold,signX,2.05,face,.32,.34,.04);
    for(const k of [-1,1]){const horn=box(roof,gold,signX+k*.19,2.25,face,.08,.33,.04);horn.rotation.z=-k*.5;}
   }else if(b.id==='apothecary'){box(roof,0xa1c8a0,signX,2.18,face,.13,.22,.05);round(roof,0xa1c8a0,signX,1.99,face,.24,.17,.035);}
   else if(b.id==='smith'){box(roof,gold,signX,2.2,face,.5,.16,.05);box(roof,gold,signX,2.0,face,.09,.35,.05);}
   else round(roof,gold,signX,2.06,face,.36,.19,.04);
  }
  const half=(b.w-1.65)/2;
  for(const s of [-1,1]){addBarrier(b.x+s*b.w/2,b.z,.22,b.d);addBarrier(b.x+s*(half/2+.825),b.z+b.d/2,half,.22);}
  addBarrier(b.x,b.z-b.d/2,b.w,.22);
  box(g,0xb9ab8c,0,.04,b.d/2+1,2.2,.06,2.5);
  if(book){furnishBookRoom(houseViews.roomFrame,b,addBarrier);continue;}
  const furniture=new T.Group();furniture.position.set(-2,0,-1.5);g.add(furniture);table(furniture);addBarrier(b.x-2,b.z-1.5,2.5,.85);
  if(b.id==='smith'){
   box(g,0x696b66,2,.6,-1,2,1.2,2);box(g,book?0x333636:0xeb733e,2,1.23,-1,1.5,.09,1.5);
   if(!book)g.add(new T.PointLight(0xff8844,10,8));
   box(g,0x545d60,-1,1.1,2,1,.2,.35);box(g,0x545d60,-1,.85,2,.35,.5,.35);
   for(let i=0;i<3;i++){const blade=box(g,0xb3c4c3,-3+i*.6,1.8,-b.d/2+.3,.09,1.4,.08);blade.rotation.z=.2;box(g,0x785b3f,-3+i*.6,1.2,-b.d/2+.3,.4,.08,.1);}
  }else if(b.id==='guild'){
   box(g,0x556f64,0,2.3,b.d/2+.16,1,.85,.12);box(g,0xddc98e,0,2.3,b.d/2+.24,.15,.65,.04);
   box(g,0x76533b,3,1.6,b.d/2+.2,1.5,1.7,.12);
   for(let i=0;i<3;i++)box(g,0xe7d8ae,2.6+i*.4,1.7,b.d/2+.29,.3,.7,.04);
  }else if(b.id==='tavern'||b.id==='inn'){
   const mat=box(g,0x873f48,.45,.115,.4,2.35,.035,3.6);
   for(const end of [-1,1])box(g,0xd0a364,mat.position.x,.14,.4+end*1.57,2.2,.02,.11);
   box(g,0x735b50,-b.w/2+.54,.66,-1.7,.85,1.32,1.7);
   addBarrier(b.x-b.w/2+.54,b.z-1.7,.85,1.7);
   box(g,0x40343b,-b.w/2+1,.45,-1.7,.12,.74,1.12);
   for(let i=0;i<3;i++)round(g,[0xe38445,0xffbb5e,0xf0994b][i],-b.w/2+1.08,.32,-2+i*.28,.16,.24+i%2*.12,.19);
   const hearth=new T.PointLight(0xff993f,7,6);hearth.position.set(-b.w/2+1.25,1,-1.7);g.add(hearth);
   for(const x of [-2,2])for(const z of [-2,1]){
    if(x===-2&&z===-2)continue;
    tube(g,0x866446,x,.65,z,.5,1.3);tube(g,0x4d4840,x,.2,z,.52,.09);tube(g,0x4d4840,x,1.1,z,.52,.09);
    addBarrier(b.x+x,b.z+z,.9,.9);
   }
   for(let i=0;i<4;i++)tube(furniture,0xbbc6b1,-.8+i*.5,1.15,0,.08,.22);
  }else if(['apothecary','herbalist'].includes(b.id)){
   for(let i=0;i<7;i++){tube(furniture,[0x9aaf8d,0x799692,0xbea26b][i%3],-.95+i*.3,1.17,0,.09,.3);round(g,0x82965e,-3+i*.4,2.1,-b.d/2+.4,.15,.35,.14);}
  }else if(b.id==='manor'){
   for(const x of [-b.w/2-1,b.w/2+1]){
    tube(g,0x99978a,x,2,0,1.5,4);tube(g,0x6c7976,x,4.3,0,1.65,.6);box(g,0x6a596e,x,2.8,1.55,.7,1.4,.05);
    addBarrier(b.x+x,b.z,3,3);
   }
   for(const x of [-4,4]){tube(g,0x8d8470,x,1.4,b.d/2+1,.2,2.8);box(g,0x6a596e,x,2.7,b.d/2+1.03,.7,1.2,.06);}
  }else if(b.id==='bakery')for(let i=0;i<6;i++)round(furniture,0xc99857,-1+i*.36,1.08,0,.17,.12,.18);
  else if(b.id==='goldsmith')for(let i=0;i<5;i++)tube(furniture,0xd7b65b,-.7+i*.32,1.06,0,.1,.06);
  else for(let i=0;i<5;i++)box(furniture,[0xb5a47b,0x839174,0x937b5c][i%3],-.8+i*.4,1.1,0,.3,.25,.35);
 }
 // Market awnings frame the square without covering its paths.
 for(const [x,z,c] of [[-8,-4,0xa46859],[8,-4,0x6e8c87],[-8,5,0x9f8a58]]){
  box(scene,0x84694b,x,.6,z,3.4,1.2,1.6);
  for(const s of [-1,1])tube(scene,0x705640,x+s*1.6,1.5,z,.06,3);
  for(let i=0;i<8;i++){
   const vertices=[],uv=[],indices=[];for(let j=0;j<=8;j++)for(const side of [0,1]){const t=j/8;vertices.push(x-1.8+(i+side)*.45,2.9-.38*Math.sin(t*Math.PI),z-1.4+t*2.8);uv.push(side,t);}
   for(let j=0;j<8;j++){const n=j*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();const mat=paintedMaterial(i%2?0x435250:0x485655).clone();mat.side=T.DoubleSide;const fabric=new T.Mesh(geo,mat);fabric.castShadow=true;fabric.userData.canopy=true;scene.add(fabric);
  }
  for(let i=0;i<5;i++)round(scene,i%2?0xa58352:0x81955a,x-1.1+i*.55,1.27,z,.21,.15,.24);
  addBarrier(x,z,3.4,1.6);
 }
 // Low curtain wall, a broad east gate, and a south entrance.
 for(const [x,z,w,d] of [[-45,-25,1.2,40],[-45,25,1.2,40],[0,-45,90,1.2],[-25,45,40,1.2],[25,45,40,1.2],[45,-25,1.2,40],[45,25,1.2,40]]){
  box(scene,0x8e9285,x,1.1,z,w,2.2,d);box(scene,0xa1a18e,x,2.25,z,w+.2,.2,d+.2);addBarrier(x,z,w,d);
  const len=Math.max(w,d);for(let i=0;i<len/2;i++)box(scene,0x8e9285,x+(w>d?(i+.5)*2-w/2:0),2.55,z+(d>w?(i+.5)*2-d/2:0),w>d?.7:w,.5,d>w?.7:d);
 }
 for(const x of [-45,45])for(const z of [-6,6]){box(scene,0x96988c,x,2,z,3,4,3);box(scene,0x5b6f6c,x,4.25,z,3.4,.5,3.4);addBarrier(x,z,3,3);}
 // Farm plots, garden herbs, hay stacks and split rail fencing.
 for(let row=0;row<5;row++){
  box(scene,0x6e6047,31+row*2.1,.055,-20,1.6,.1,8);
  for(let j=0;j<12;j++){const x=31+row*2.1,z=-23.5+j*.6;tube(scene,0xb7a56b,x,.5,z,.025,.85);round(scene,0xc7b67a,x,.94,z,.11,.2,.08);}
 }
 for(const x of [29,41])for(let j=0;j<6;j++)box(scene,0x897454,x,.6,-25+j*2,.12,1.2,.12);
 for(const x of [29,41])box(scene,0x897454,x,.8,-20,.12,.12,11);
 for(let i=0;i<4;i++)round(scene,0xb8a276,38+i%2*1.1,.65,-32+Math.floor(i/2)*1.2,.7,.65,.7);
 return {shells,paving};
}
export function dressResident(g,row){
 const rig=person(g,row.color);
 if(row.id==='orin'){tube(rig.arms[0],0xc3bc9b,0,-.36,.06,.085,.18);tube(rig.arms[0],0x99733d,0,-.26,.06,.066,.015);}
 if(row.style==='mage'){
  const hat=new T.Mesh(new T.ConeGeometry(.3,.65,8),new T.MeshStandardMaterial({color:row.color}));hat.position.set(0,2.04,0);g.add(hat);tube(g,0x7b6348,.42,1.05,.06,.035,2.1);round(g,0xbed4dc,.42,2.12,.06,.1,.14,.1);
  const brim=new T.Mesh(new T.TorusGeometry(.28,.06,5,16),paintedMaterial(row.color));brim.rotation.x=Math.PI/2;brim.position.y=1.77;g.add(brim);round(g,0xe3c172,.12,1.87,.22,.06,.07,.035);
 }
 if(row.style==='guard'){
  box(g,0x9ba9ad,0,1.18,.04,.47,.5,.32);round(g,0x98a7aa,0,1.76,0,.2,.12,.19);tube(g,0x7d674b,.45,1.15,0,.035,2.3);box(g,0xc5d0cc,.45,2.45,0,.1,.4,.08);box(g,0x5d707a,-.4,1.15,.12,.34,.6,.1);
  for(const s of [-1,1]){round(g,0x9cabb3,s*.35,1.44,0,.21,.12,.23);round(g,0xd1b776,s*.35,1.5,.17,.06,.05,.025);}box(g,0xd7be76,0,1.2,.22,.12,.32,.035);
 }
 return rig;
}
export function creature(g,type){
 const body=new T.Group();g.add(body);const legs=[];
 if(type==='spore'){
  round(body,0x849b83,0,.71,0,.28,.54,.25);
  for(let k=0;k<3;k++){
   const x=[0,-.43,.38][k],y=[1.45,1,.89][k],size=k?.46:.83;
   round(body,0xb4db92,x,y-.08,0,size,.12,size*.84);
   round(body,[0x507d78,0x776996,0x568478][k],x,y,0,size,.32,size*.84);
  }
  for(let k=0;k<7;k++){const a=k*.9;legs.push(round(body,0x95bc99,Math.cos(a)*.24,.29,Math.sin(a)*.23,.06,.28,.07));}
 }else{
  const stag=type==='boss',fur=stag?0x564738:0x505e67;
  body.scale.setScalar(stag?1.55:1);
  const hip=stag?1.13:.69;
  round(body,fur,0,hip,0,.37,.36,.79);
  const neck=round(body,fur,0,hip+(stag?.43:.14),.48,.3,stag?.69:.38,.33);neck.rotation.x=.35;
  const head=hip+(stag?.96:.31);
  round(body,fur,0,head,.72,.25,.27,.32);
  round(body,0x343e41,0,head-.07,1.02,.17,.13,.29);
  for(const side of [-1,1]){
   round(body,0xffb45c,side*.2,head+.06,.9,.055,.052,.06);
   const ear=round(body,fur,side*.2,head+.27,.66,.09,.2,.09);ear.rotation.z=-side*.47;
   for(const z of [-.48,.45]){
    const leg=new T.Group();leg.position.set(side*.23,hip,z);body.add(leg);legs.push(leg);
    tube(leg,fur,0,-hip*.48,0,.085,hip);round(leg,0x343e41,0,-hip+.08,.06,.12,.09,.17);
   }
   if(stag){
    const branch=box(body,0xc88c52,side*.42,head+.58,.65,.11,1.12,.13);branch.rotation.z=-side*.54;
    for(let k=0;k<3;k++){const tine=box(body,0xf3bb75,side*(.33+.13*k),head+.54+k*.23,.69,.065,.42,.08);tine.rotation.z=side*.24;}
   }
  }
  const tail=round(body,fur,0,hip,-.83,.17,.16,stag?.22:.56);tail.rotation.x=-.42;
 }
 return (e,time)=>{
  const charge=e.ai==='windup'?1-e.timer/e.windupLength:0;
  const strike=e.ai==='recover'?Math.max(0,1-((type==='boss'?1.3:.9)-e.timer)/.32):0;
  const gait=e.ai==='pursue'?Math.sin(time*(type==='wolf'?13:7)):0;
  if(type==='spore'){
   body.scale.set(1+.32*charge-.16*strike,1-.23*charge+.31*strike,1+.32*charge);
   legs.forEach((l,i)=>l.rotation.z=.24*Math.sin(time*3+i));
  }else{
   body.rotation.x=(type==='boss'?-.51:.24)*charge+(type==='boss'?.27:-.13)*strike;
   body.position.set(0,(type==='boss'?.5:-.16)*charge+.13*strike,.72*strike-.15*charge);
   legs.forEach((l,i)=>l.rotation.x=gait*(i===0||i===3?.46:-.46));
  }
 };
}
export function forest(scene,seed,addBarrier,enemyRows){
 const r=random(seed+381),trees=[];
 for(let i=0;i<950;i++){
  const x=(r()-.5)*300,z=(r()-.5)*220;
  const roadVerge=x>45&&x<114&&z>-5.5&&z<11||x>=108&&x<=136&&z>1&&z<16;
  if(Math.abs(x)<49&&Math.abs(z)<49||Math.abs(z)<3.4||Math.abs(x)<3.4||roadVerge||enemyRows.some(e=>Math.hypot(x-e.x,z-e.z)<5)||Math.hypot(x-112,z+5)<12)continue;
  trees.push({x,z,h:6+r()*6,tint:r()});addBarrier(x,z,.55,.55);
 }
 const forestView=woods(scene,trees);
 for(const bank of [[63,-14,18,9,2.3],[77,18,17,10,2.7],[90,-15,19,9,3.0],[107,22,15,8,2.1]])riverbank(scene,addBarrier,...bank);
 const stones=[];
 for(let i=0;i<25;i++){
  const x=52+r()*95,z=(r()-.5)*120;
  if(Math.abs(z)<5||x>=108&&x<=136&&z>1&&z<16)continue;
  stones.push({x,y:.3,z,w:.7+r(),h:.5+r(),d:.7+r()});
 }
 groundStones(scene,stones,seed^0x52a7);
 for(const [x,z] of [[57,5],[64,-7],[72,6]]){
  const log=tube(scene,0x554937,x,.6,z,.43,3.3);log.rotation.z=1.3;
  for(let k=0;k<3;k++){const snag=box(scene,0x827253,x+k*.46-.5,.95+k*.12,z,.13,.94,.15);snag.rotation.z=.45;}
 }
 for(let k=0;k<38;k++){
  const x=79+r()*17,z=(k%2?1:-1)*(3.8+r()*7),h=.3+r()*.65;
  tube(scene,0xa7a783,x,h*.5,z,.09,h);round(scene,k%3?0x71968b:0xa492ad,x,h,z,h*.56,.17,h*.5);
 }
 // The first dry-stone wall shelters the keeper’s note from the sentry.
 for(const [x,z,length] of [[99,.7,4.8],[103.4,-5.5,2.8]]){
  const height=2.2;
  for(let row=0;row<4;row++)for(let i=0;i<4;i++){
   const width=length/4;
   box(scene,i%2===row%2?0x879086:0x737f76,x,(row+.5)*height/4,z+(i-1.5)*width,.88-(row*.032),height/4-.02,width-.02);
  }
  addBarrier(x,z,.88,length);
 }
 for(const [x,z] of [[97,-1.8],[99,-2.6],[101,-2.8],[104,-2.6],[107,-3.5]])round(scene,0xa4a28e,x,.08,z,.76,.1,.46);
 // Broken watchtower and its accessible circular clearing.
 for(let i=0;i<10;i++){
  const a=i/10*Math.PI*2;if(i<2||i===8)continue;
  const x=112+Math.sin(a)*7,z=-5+Math.cos(a)*7,h=2+(i%3)*1.2;
  box(scene,0x8b9286,x,h/2,z,1.7,h,1.3);addBarrier(x,z,1.7,1.3);
 }
 for(let i=0;i<5;i++)box(scene,0x899183,104+i*1.5,.3,-13,1,.6,.8);
 return forestView;
}
