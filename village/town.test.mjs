import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../node_modules/three/build/three.module.js';
import {townLayout,buildTown,residents} from './town.mjs';import {blocked} from './world.mjs';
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
