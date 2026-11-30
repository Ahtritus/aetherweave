import test from 'node:test';import assert from 'node:assert/strict';
import '../compiler.js';
import * as T from '../node_modules/three/build/three.module.js';
import {townLayout,buildTown,forest,residents} from './town.mjs';import {blocked,lineBlocked} from './world.mjs';
import {enemies,flashReach,restoreProgress} from './adventure.mjs';
import {millrace} from './high-river.mjs';
test('the town has distinct trades, accessible doorways and a clear east gate',()=>{
 const buildings=townLayout(7),scene=new T.Scene(),walls=[];buildTown(scene,buildings,(x,z,w,d)=>walls.push({x,z,w,d}));
 assert.ok(buildings.length>=13);for(const id of ['guild','smith','apothecary','goldsmith','tavern','inn','manor','farm'])assert.ok(buildings.some(b=>b.id===id));
 for(const b of buildings)assert.equal(blocked(b.x,b.z+b.d/2,walls),false,b.name+' doorway must stay open');
 assert.equal(blocked(45,0,walls),false);assert.equal(blocked(45,15,walls),true);
 const bounds=new T.Box3().setFromObject(scene);assert.ok(bounds.max.x<50&&bounds.min.x>-50,'wall battlements must not stretch across the town');
 assert.ok(residents.some(r=>r.id==='orin'&&r.inside));
});
test('all shops and the manor can be reached from the square without crossing a wall',()=>{
 const buildings=townLayout(7),scene=new T.Scene(),walls=[];buildTown(scene,buildings,(x,z,w,d)=>walls.push({x,z,w,d}));
 const start=[0,8],queue=[start],seen=new Set(['0,8']);
 for(let i=0;i<queue.length;i++){const [x,z]=queue[i];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,key=a+','+b;if(Math.abs(a)>43||Math.abs(b)>43||seen.has(key)||blocked(a,b,walls,.33))continue;seen.add(key);queue.push([a,b]);}}
 for(const b of buildings){const x=Math.round(b.x),z=Math.ceil(b.z+b.d/2+1.6);assert.ok(seen.has(x+','+z),'the approach to '+b.name+' must connect to the square');}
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
