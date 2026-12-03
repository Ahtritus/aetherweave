import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';import '../engine.js';import '../field.js';
import {newProgress,prepareCast,restoreProgress,saveRecipe} from './adventure.mjs';
import {advanceInscription,bridgeBlocked,bridgeSite,drawRoadCharge,finishBridge,observeBridge,reachAlderwick,repairDuration,repairPose} from './bridge.mjs';
import {caravanNotes,roadConversation} from './road-story.mjs';
import {recordTopic} from './dialogue.mjs';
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
 assert.deepEqual(push('pebble',.8,6),['practice']);
 assert.equal(p.bridge.pebbleMoved,true);assert.equal(p.bridge.repaired,false);
 assert.equal(restoreProgress(JSON.stringify(p)).bridge.pebbleMoved,true);
 assert.equal(bridgeBlocked(0,-5,.3,false),true);assert.equal(reachAlderwick(p),false);
 assert.deepEqual(push('beam',-.85,3),['handoff']);
 assert.equal(field.objects.self.props.AETHER,0);
 assert.equal(p.gold,18);assert.equal(p.bridge.repaired,false);assert.equal(reachAlderwick(p),false);
 assert.equal(finishBridge(p),true);assert.equal(finishBridge(p),false);
 assert.equal(bridgeBlocked(0,-5,.3,true),false);
 assert.equal(bridgeBlocked(2,-5,.3,true),true);
 assert.equal(reachAlderwick(p),true);
 const loaded=restoreProgress(JSON.stringify(p));
 assert.equal(loaded.checkpoint,'town');assert.equal(loaded.gold,24);
 assert.equal(reachAlderwick(loaded),false);assert.equal(observeBridge(loaded,field.objects),'');assert.equal(loaded.gold,24);
});

test('reload resumes a pending handoff with the reward still unclaimed',()=>{
 const p=newProgress(7,'book-one'),field=bridgeField();
 const [x,z]=bridgeSite.handoff;
 Object.assign(field.objects.beam,{x,z});p.bridge.pebbleMoved=true;p.mana=0;
 assert.equal(observeBridge(p,field.objects),'handoff');
 const loaded=restoreProgress(JSON.stringify(p));
 assert.equal(loaded.flags.bridgeHandoff,true);assert.equal(loaded.mana,0);assert.equal(loaded.gold,18);
 assert.equal(observeBridge(loaded,field.objects),'');assert.equal(finishBridge(loaded),true);
 assert.deepEqual(loaded.receipts,['bridge-payment']);assert.equal(loaded.gold,24);
 assert.equal(finishBridge(restoreProgress(JSON.stringify(loaded))),false);
});

test('the repair lifts and settles the beam before the deck and rails are complete',()=>{
 const [x,z]=bridgeSite.handoff,origin={x,z};
 assert.equal(repairPose(0,origin).z,z);
 assert.equal(repairPose(0,origin).lift,0);
 assert.ok(repairPose(1.8,origin).lift>.9);
 const finished=repairPose(repairDuration,origin);
 assert.equal(finished.lift,0);assert.equal(finished.settle,1);assert.equal(finished.angle,Math.PI/2);
 assert.ok(repairDuration>finished.deckStart+16*finished.boardInterval);assert.equal(finished.rails,1);
});

test('Halden gives a cargo lead, a bell witness and the inn after the repair',()=>{
 const p=newProgress(7,'book-one');
 assert.ok(roadConversation(p,'halden').choices.some(([,topic])=>topic==='cargo'));
 assert.match(roadConversation(p,'halden','cargo').line,/Mereth.*Elara/);
 assert.match(roadConversation(p,'halden','stone').line,/three times.*again/);
 assert.equal(roadConversation(p,'halden','willow').reply,null);
 assert.equal(roadConversation(p,'halden','repaired').reply,null);
 p.flags.caravanBell=true;
 assert.match(caravanNotes(restoreProgress(JSON.stringify(p)))[0],/three bell strokes twice/);
 p.bridge.repaired=true;
 assert.match(roadConversation(p,'halden','repaired').line,/deck holds.*six crowns.*east gate.*Willow Inn.*Elara/s);
});

test('Push continues through the pebble and timber before Halden recognizes the weaver and introduces Alderwick',()=>{
 for(const [id,expected,x,z] of [['pebble','practice',.8,6],['beam','handoff',-.85,3]]){
  let p=newProgress(7,'book-one');const field=bridgeField();
  for(let i=0;i<3;i++)advanceInscription(p);
  Object.assign(field.objects.self,{x,z});
  const [working]=prepareCast(p,field.objects,id,{source:'Keth Torr Tov'}).body;
  field.objects.self.props.AETHER=4;
  assert.throws(()=>Field.cast(field,working),{code:'insufficient-aether'});
  assert.equal(observeBridge(p,field.objects),'');
  assert.equal(roadConversation(p,'halden','weaver').reply,null);
  assert.equal(roadConversation(p,'halden','weaver-stone').reply,null);
  field.objects.self.props.AETHER=10;
  Field.cast(field,working);
  let milestone='';
  for(let i=0;i<60&&!milestone;i++){Field.tick(field,.02);milestone=observeBridge(p,field.objects);}
  assert.equal(milestone,expected);
  const target=field.objects[id];
  for(let i=0;i<90;i++)Field.tick(field,.02);
  if(id==='pebble')assert.ok(Math.hypot(target.x-bridgeSite.pebble[0],target.z-bridgeSite.pebble[1])>1);
  assert.equal(roadConversation(p,'halden','weaver').reply,null);
  assert.equal(roadConversation(p,'halden','repaired').reply,null);
  if(id==='pebble'){
   Object.assign(field.objects.self,{x:-.85,z:3});
   const [beam]=prepareCast(p,field.objects,'beam',{source:'Keth Torr Tov'}).body;
   Field.cast(field,beam);
   for(let i=0;i<60&&!p.flags.bridgeHandoff;i++){Field.tick(field,.02);observeBridge(p,field.objects);}
  }
  assert.equal(p.flags.bridgeHandoff,true);
  assert.equal(roadConversation(p,'halden','weaver').reply,null);
  assert.equal(finishBridge(p),true);
  const first=roadConversation(p,'halden');
  assert.match(first.line,/deck holds.*You’re a weaver/);
  assert.deepEqual(first.choices.map(([,topic])=>topic),['weaver-stone','repaired']);
  assert.equal(recordTopic(p,'halden',first.reply,'Halden Mercer',first.prompt,first.line),true);
  p=restoreProgress(JSON.stringify(p));
  assert.equal(roadConversation(p,'halden','weaver').reply,null);
  assert.ok(roadConversation(p,'halden').choices.some(([,topic])=>topic==='weaver-stone'));
  const clue=roadConversation(p,'halden','weaver-stone');
  assert.match(clue.line,/cuts.*lit.*under the bridge/);
  assert.deepEqual(clue.choices.map(([,topic])=>topic),['repaired']);
  assert.equal(recordTopic(p,'halden',clue.reply,'Halden Mercer',clue.prompt,clue.line),true);
  p=restoreProgress(JSON.stringify(p));
  assert.equal(roadConversation(p,'halden','weaver-stone').reply,null);
  assert.match(caravanNotes(p).join('\n'),/from under the bridge/);
  assert.match(roadConversation(p,'halden','repaired').line,/east gate.*Willow Inn.*Elara/);
  assert.equal(field.objects.self.props.AETHER,id==='pebble'?0:5);
  assert.equal(p.gold,24);
 }
});

test('the standing stone restores the retry reserve without oversupply',()=>{
 const p=newProgress(7,'book-one');p.mana=0;
 assert.equal(drawRoadCharge(p),true);assert.equal(p.mana,10);assert.equal(drawRoadCharge(p),false);
});

test('an unaffordable Push exposes its actual cost while leaving reserve and beam unchanged',()=>{
 const p=newProgress(7,'book-one'),field=bridgeField(),{self,beam}=field.objects;
 for(let i=0;i<3;i++)advanceInscription(p);
 self.x=-.85;self.z=3;self.props.AETHER=2.5;
 const [working]=prepareCast(p,field.objects,'beam',{source:'Keth Torr Tov'}).body;
 assert.throws(()=>Field.cast(field,working),{code:'insufficient-aether',required:5,available:2.5});
 assert.equal(self.props.AETHER,2.5);assert.equal(beam.vx,0);assert.equal(beam.vz,0);assert.equal(field.impacts.length,0);
 const [unpitched]=prepareCast(p,field.objects,undefined,{source:'Keth Torr Tov'}).body;
 assert.throws(()=>Field.cast(field,unpitched),{code:'insufficient-aether',required:5,available:2.5});
 self.props.AETHER=10;
 assert.throws(()=>Field.cast(field,unpitched),/Aim at a movable object/);
 assert.equal(self.props.AETHER,10);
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
