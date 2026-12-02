import test from 'node:test';import assert from 'node:assert/strict';
import '../compiler.js';
import '../engine.js';
import * as T from '../node_modules/three/build/three.module.js';
import {townLayout,buildTown,forest,residents} from './town.mjs';import {blocked,lineBlocked} from './world.mjs';
import {enemies,flashReach,newProgress,objective,restoreProgress} from './adventure.mjs';
import {lowerSluice,millrace} from './high-river.mjs';
import {sluiceSite} from './sluice.mjs';
import {openSealInquiry,sealDecision,wardResidents} from './town-story.mjs';
import {waterfront} from './ward-art.mjs';
import {bookGate,bookLandmarks,bookResidents,bookWaystone,bookWorkPoints} from './book-town.mjs';
import {agePlates,finishAgeOpening} from './age-opening.mjs';
test('the town has distinct trades, accessible doorways and a clear east gate',()=>{
 const buildings=townLayout(7),scene=new T.Scene(),walls=[];buildTown(scene,buildings,(x,z,w,d)=>walls.push({x,z,w,d}));
 assert.ok(buildings.length>=13);for(const id of ['guild','smith','apothecary','goldsmith','tavern','inn','manor','farm'])assert.ok(buildings.some(b=>b.id===id));
 for(const b of buildings)assert.equal(blocked(b.x,b.z+b.d/2,walls),false,b.name+' doorway must stay open');
 assert.equal(blocked(45,0,walls),false);assert.equal(blocked(45,15,walls),true);
 const bounds=new T.Box3().setFromObject(scene);assert.ok(bounds.max.x<50&&bounds.min.x>-50,'wall battlements must not stretch across the town');
 assert.ok(residents.some(r=>r.id==='orin'&&r.inside));
});
test('every town landmark, the fair, and the quay can be reached on foot',()=>{
 for(const seed of [7,113007,20261130]){
  const buildings=townLayout(seed),scene=new T.Scene(),walls=[],barrier=(x,z,w,d)=>walls.push({x,z,w,d});
  buildTown(scene,buildings,barrier);waterfront(scene,barrier);
  const queue=[[0,8]],seen=new Set(['0,8']);
  for(let i=0;i<queue.length;i++){
   const [x,z]=queue[i];
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const a=x+dx,b=z+dz,key=a+','+b;
    if(Math.abs(a)>64||Math.abs(b)>67||seen.has(key)||blocked(a,b,walls,.33))continue;
    seen.add(key);queue.push([a,b]);
   }
  }
  for(const b of buildings){
   const x=Math.round(b.x),z=Math.ceil(b.z+b.d/2+1.6);
   assert.ok(seen.has(x+','+z),b.name+' must connect to the square');
  }
  for(const resident of wardResidents.filter(r=>r.x!==undefined))assert.ok(seen.has(resident.x+','+resident.z),resident.name);
  assert.ok(seen.has('-62,0'),'a pier should be walkable');
  assert.ok(!seen.has('-58,5'),'the canal should stop players between piers');
 }
});

test('each Book I landmark has an open entrance and a daylight walking approach from the east gate',()=>{
 for(const seed of [7,26120221,26120232]){
  const buildings=townLayout(seed,{book:true}),scene=new T.Scene(),walls=[];
  const barrier=(x,z,w,d)=>walls.push({x,z,w,d});
  buildTown(scene,buildings,barrier,{book:true});bookWaystone(scene,barrier);
  const queue=[[bookGate.x,bookGate.z]],seen=new Set([queue[0].join(',')]);
  const margin=.32;
  assert.equal(blocked(bookGate.x,bookGate.z,walls,margin),false);
  for(let i=0;i<queue.length;i++){
   const [x,z]=queue[i];
   for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){
    const a=x+dx,b=z+dz,key=[a,b].join(',');
    if(a<2||a>46||b<-24||b>25||seen.has(key)||blocked(a,b,walls,margin))continue;
    seen.add(key);queue.push([a,b]);
   }
  }
  for(const b of buildings.filter(place=>bookLandmarks[place.id])){
   const approach=[Math.round(b.x*2)/2,Math.round((b.z+b.d/2+1.6)*2)/2];
   assert.equal(blocked(b.x,b.z+b.d/2,walls,margin),false,b.name+' has an open doorway');
   assert.ok(seen.has(approach.join(',')),b.name+' is connected to the east gate');
  }
  const {x,z}=bookResidents.sage;
  assert.equal(blocked(x,z,walls,margin),false,'Maeron stands outside the building walls');
  assert.ok(seen.has([Math.round(x*2)/2,Math.round(z*2)/2].join(',')),'Maeron is connected to the east gate');
  const points=bookWorkPoints(buildings.find(b=>b.id==='smith'),buildings.find(b=>b.id==='mill'));
  for(const [name,point] of Object.entries(points)){
   assert.equal(blocked(point.x,point.z,walls,.1),false,`${name} stands clear of the walls`);
   assert.ok(queue.some(([x,z])=>Math.hypot(x-point.x,z-point.z)<2.6&&!lineBlocked({x,z},point,walls)),`${name} can be used from the town paths`);
  }
 }
});

test('the opening has four captions and finishing or skipping records only the same opening flag',()=>{
 assert.equal(agePlates.length,4);
 assert.equal(new Set(agePlates.map(plate=>plate.position)).size,4);
 assert.ok(agePlates.every(plate=>plate.caption.length>40&&plate.image&&plate.duration>=8000));
 const watched=newProgress(7,'book-one'),skipped=newProgress(7,'book-one');
 assert.equal(finishAgeOpening(watched,false),true);
 assert.equal(finishAgeOpening(skipped,false),true);
 assert.equal(finishAgeOpening(skipped,true),false);
 assert.deepEqual(watched,skipped);
 assert.deepEqual({...watched,flags:{}},newProgress(7,'book-one'));
});
test('the seal hearing requires its evidence and saves either ruling without repeat rewards',()=>{
 const p=newProgress();p.trackedQuest='town';
 assert.equal(objective(p).target,'reeve');
 openSealInquiry(p);assert.equal(objective(p).target,'chaplain');
 p.flags.charter=true;assert.equal(objective(p).target,'wharfinger');
 p.flags.tallies=true;assert.equal(objective(p).target,'ringmaster');
 p.flags.dogRumor=true;assert.equal(objective(p).target,'puppet_tin');
 assert.match(sealDecision(p,'public'),/missing seal/);
 p.flags.townSeal=true;assert.equal(objective(p).target,'justice');
 for(const [choice,flag,reward] of [['public','sealPublic',8],['escrow','sealEscrow',12]]){
  const candidate=restoreProgress(JSON.stringify(p));
  sealDecision(candidate,choice);
  const loaded=restoreProgress(JSON.stringify(candidate));
  assert.equal(loaded.flags[flag],true);
  assert.equal(objective(loaded).target,'hall_notice');
  assert.equal(loaded.gold,p.gold+reward);
  sealDecision(loaded,choice==='public'?'escrow':'public');
  assert.equal(loaded.gold,p.gold+reward);
 }
});
test('the lookout shelters the keeper’s note and a gap leads into flash range and up to the stone',()=>{
 const sentry=enemies.find(enemy=>enemy.sentry),lookout={x:97,z:1.4};
 const path=[lookout,{x:97,z:-2.6},{x:101,z:-2.6},{x:104,z:-2.6},{x:107,z:-3.5},{x:109,z:-4}];
 for(const seed of [7,113007,20261130]){
  const scene=new T.Scene(),walls=[];
  forest(scene,seed,(x,z,w,d)=>walls.push({x,z,w,d}),enemies);
  assert.equal(lineBlocked(lookout,sentry,walls),true);
  assert.equal(lineBlocked(path[2],sentry,walls),false);
  assert.ok(Math.hypot(path[2].x-sentry.x,path[2].z-sentry.z)<flashReach(800));
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i];
   for(let s=0;s<=20;s++)assert.equal(blocked(a.x+(b.x-a.x)*s/20,a.z+(b.z-a.z)*s/20,walls),false);
  }
 }
});
test('a previously restored river makes a fresh scene show a flowing millrace',()=>{
 const save={version:2,seed:7,flags:{millAwake:true,riverReturned:true}};
 const progress=restoreProgress(JSON.stringify(save));
 const scene=new T.Scene(),update=millrace(scene);
 const water=scene.children[0].children[0];
 update(0,false);
 assert.equal(water.visible,false);
 update(0,progress.flags.riverReturned);
 assert.equal(water.visible,true);
 const x=water.children[1].position.x;
 update(.5,progress.flags.riverReturned);
 assert.notEqual(water.children[1].position.x,x);
});

test('the lower sluice has a clear approach and firing lane and redraws either saved outcome',()=>{
 const approach=[{x:sluiceSite.trail[0].x,z:0},...sluiceSite.trail,sluiceSite.windlass];
 for(const seed of [7,113007,20261130]){
  const walls=[];
  forest(new T.Scene(),seed,(x,z,w,d)=>walls.push({x,z,w,d}),enemies);
  for(let i=1;i<approach.length;i++){
   const a=approach[i-1],b=approach[i];
   for(let step=0;step<=15;step++)assert.equal(blocked(a.x+(b.x-a.x)*step/15,a.z+(b.z-a.z)*step/15,walls),false);
  }
  for(const vent of sluiceSite.vents)assert.equal(lineBlocked(vent,sluiceSite.windlass,walls),false);
 }
 const scene=new T.Scene(),draw=lowerSluice(scene);
 const water=scene.children.find(mesh=>mesh.material?.color?.getHex()===0x3ba1a5);
 const gate=scene.children.find(group=>group.isGroup);
 for(const choice of ['open','sealed']){
  const save=restoreProgress({version:2,seed:7,flags:{sluiceSecured:true},sluiceOutcome:choice});
  draw(2,null,save.sluiceOutcome);
  assert.equal(water.visible,choice==='open');
  assert.equal(gate.position.y>0,choice==='open');
  assert.equal(gate.children.at(-1).visible,choice==='sealed');
 }
});
