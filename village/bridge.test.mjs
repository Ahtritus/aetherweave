import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';import '../engine.js';import '../field.js';
import {newProgress,prepareCast,restoreProgress,saveRecipe} from './adventure.mjs';
import {advanceInscription,bridgeBlocked,bridgeSite,drawRoadCharge,observeBridge,reachAlderwick} from './bridge.mjs';
import {defaultCastingKeys,restoreCastingKeys,restoreQuickWeaveKey} from './casting-keys.mjs';
import {shiftTaps,weaveCandidate} from './quick-weave.mjs';

function bridgeField(){
 const field=Field.create();field.regen=0;field.objects.self.props.AETHER=10;field.bounds=[-7,7,-17,16];
 for(const [id,mass] of [['pebble',1],['beam',3]]){
  const [x,z]=bridgeSite[id];field.objects[id]={id,name:id,x,y:0,z,vx:0,vy:0,vz:0,movable:true,props:{MASS:mass}};
 }
 return field;
}

test('reading, deciphering and attuning unlocks words in order and survives reload',()=>{
 let p=newProgress(7,'book-one');
 assert.equal(advanceInscription(p),'read');assert.deepEqual(p.words,[]);
 assert.equal(advanceInscription(p),'deciphered');assert.deepEqual(p.words,[]);
 p=restoreProgress(JSON.stringify(p));
 assert.equal(advanceInscription(p),'attuned');assert.deepEqual(p.words,['KETH','TORR','TOV']);
 assert.equal(advanceInscription(p),'attuned');assert.equal(p.words.length,3);
});

test('the authored bridge phrase advances practice and repairs the crossing by beam position',()=>{
 const p=newProgress(7,'book-one'),field=bridgeField();
 for(let i=0;i<3;i++)advanceInscription(p);
 const id=saveRecipe(p,'Handoff','Keth Torr Tov',field.objects);
 const named=prepareCast(p,field.objects,'beam',{id});
 assert.deepEqual(prepareCast(p,field.objects,'beam',{source:'Keth Torr Tov'}),named);
 function push(target,x,z){
  Object.assign(field.objects.self,{x,z});
  Field.cast(field,prepareCast(p,field.objects,target,{id}).body[0]);
  const messages=[];
  for(let i=0;i<60;i++){Field.tick(field,.02);const msg=observeBridge(p,field.objects);if(msg)messages.push(msg);}
  return messages;
 }
 assert.match(push('pebble',.8,6).join(' '),/pebble moved/);
 assert.equal(p.bridge.pebbleMoved,true);assert.equal(p.bridge.repaired,false);
 assert.equal(restoreProgress(JSON.stringify(p)).bridge.pebbleMoved,true);
 assert.equal(bridgeBlocked(0,-5,.3,false),true);assert.equal(reachAlderwick(p),false);
 assert.match(push('beam',-.85,3).join(' '),/6 crowns/);
 assert.equal(field.objects.self.props.AETHER,0);
 assert.equal(bridgeBlocked(0,-5,.3,true),false);
 assert.equal(bridgeBlocked(2,-5,.3,true),true);
 assert.equal(reachAlderwick(p),true);
 const loaded=restoreProgress(JSON.stringify(p));
 assert.equal(loaded.checkpoint,'town');assert.equal(loaded.gold,24);
 assert.equal(reachAlderwick(loaded),false);assert.equal(observeBridge(loaded,field.objects),'');assert.equal(loaded.gold,24);
});

test('the standing stone restores the retry reserve without oversupply',()=>{
 const p=newProgress(7,'book-one');p.mana=0;
 assert.equal(drawRoadCharge(p),true);assert.equal(p.mana,10);assert.equal(drawRoadCharge(p),false);
});

test('eight-slot migration preserves old bindings even when a default collides',()=>{
 const old=['5','2','3','4','Shift+6','Shift+2','Shift+3','Shift+4'];
 const keys=restoreCastingKeys(old);
 assert.deepEqual(keys.slice(0,4),old.slice(0,4));
 assert.deepEqual(keys.slice(8,12),old.slice(4));
 assert.equal(keys.length,16);assert.equal(new Set(keys).size,16);assert.equal(defaultCastingKeys[7],'8');
 assert.equal(restoreQuickWeaveKey('B',keys),'B');
});

test('Quick Weave completes names, preserves raw phrases and distinguishes Shift taps from sprint',()=>{
 const recipes=[{id:'a',name:'Bridge Hand'}];
 assert.equal(weaveCandidate('Brid',recipes).suggestion,'Bridge Hand');
 assert.deepEqual(weaveCandidate('bRiDgE hAnD',recipes).selection,{id:'a'});
 assert.deepEqual(weaveCandidate('Keth Torr Tov',recipes).selection,{source:'Keth Torr Tov'});
 let opened=0;const gesture=shiftTaps(()=>opened++),shift={key:'Shift'};
 gesture.down(shift,0);gesture.up(shift,600);gesture.down(shift,700);gesture.up(shift,780);assert.equal(opened,0);
 gesture.down(shift,900);gesture.up(shift,960);assert.equal(opened,1);
 gesture.down(shift,1000);gesture.down({key:'w'},1050);gesture.up(shift,1090);assert.equal(opened,1);
});
