import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {createAmbience,localSound} from './ambience.mjs';
import {enteredBuilding,setupInteriors} from './interiors.mjs';
import {pointerAction,pointerModes} from './pointer.mjs';

test('only short left gestures select or cast in their matching mode',()=>{
 assert.deepEqual(pointerModes,['select','cast','explore']);
 assert.equal(pointerAction('select',0,0),'select');
 assert.equal(pointerAction('cast',0,1),'cast');
 for(const mode of pointerModes){
  assert.equal(pointerAction(mode,0,6),null);
  assert.equal(pointerAction(mode,2,0),null);
 }
 assert.equal(pointerAction('explore',0,0),null);
});

test('door threshold keeps an open room stable until the traveller clears the boundary',()=>{
 const inn={b:{x:0,z:0,w:8,d:8}},buildings=[inn];
 const at=(z,y=0)=>({x:0,y,z});
 assert.equal(enteredBuilding(buildings,at(4.01),null),null);
 assert.equal(enteredBuilding(buildings,at(3.94),null),null);
 assert.equal(enteredBuilding(buildings,at(3.85),null),inn);
 assert.equal(enteredBuilding(buildings,at(3.85,2),null),null);
 assert.equal(enteredBuilding(buildings,at(4.10,2),inn),inn);
 assert.equal(enteredBuilding(buildings,at(4.21),inn),null);
});

test('the room has its own model and moves live actors back to the street on exit',()=>{
 const street=new T.Scene(),g=new T.Group(),shell=new T.Group(),roomFrame=new T.Group();
 const table=new T.Group(),actor=new T.Group(),resident=new T.Group(),outsider=new T.Group();
 g.position.set(8,0,4);shell.name='exterior';table.name='table';roomFrame.name='walls';
 g.add(shell,table);street.add(g,actor,resident,outsider);
 const building={g,shell,roomFrame},rooms=setupInteriors(street);
 rooms.sync(building,[actor,resident]);
 const copy=rooms.scene.getObjectByName('table');
 assert.ok(copy&&copy!==table);
 assert.equal(rooms.scene.getObjectByName('walls').parent,copy.parent);
 assert.equal(rooms.scene.getObjectByName('exterior'),undefined);
 assert.equal(shell.parent,g);
 assert.equal(actor.parent,rooms.scene);
 assert.equal(outsider.parent,street);
 rooms.sync(null,[]);
 assert.equal(rooms.scene.getObjectByName('table'),undefined);
 assert.equal(actor.parent,street);
 assert.equal(resident.parent,street);
 rooms.sync(building,[actor]);
 assert.equal(rooms.scene.getObjectByName('table'),copy);
});

test('ambient loops start in range, pan, muffle indoors and fade when the source or sound is off',()=>{
 const gainValues=[],panValues=[],started=[];
 const context={state:'running',currentTime:0,sampleRate:8000,
  createBuffer(_channels,length,rate){
   const samples=new Float32Array(length);
   return {duration:length/rate,getChannelData:()=>samples};
  },
  createBufferSource(){return {connect(){},start(){started.push(this);}};},
  createGain(){return {connect(){},gain:{setTargetAtTime(value){gainValues.push(value);}}};},
  createStereoPanner(){return {connect(){},pan:{setTargetAtTime(value){panValues.push(value);}}};}
 };
 const mix=createAmbience(context,{}),water={id:'river',kind:'water',x:0,z:0};
 const here={x:0,z:0},far={x:25,z:0},right={x:-9,z:0};
 const update=(source,listener,inside,active)=>{mix([source],listener,inside,active);context.currentTime+=.1;};
 update(water,far,false,true);
 update(water,here,false,false);
 assert.equal(started.length,0);
 update(water,right,false,true);
 assert.equal(started.length,1);
 assert.ok(started[0].loop&&started[0].buffer.getChannelData(0).some(n=>n!==0));
 assert.equal(gainValues.at(-1),.13);
 assert.equal(panValues.at(-1),.5);
 update(water,right,true,true);
 assert.ok(Math.abs(gainValues.at(-1)-.13*.27)<1e-10);
 update({...water,active:false},right,false,true);
 assert.equal(gainValues.at(-1),0);
 update(water,right,false,false);
 assert.equal(gainValues.at(-1),0);
 assert.equal(localSound(water,far,false).level,0);
});
