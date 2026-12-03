import assert from 'node:assert/strict';
import test from 'node:test';
import '../compiler.js';import '../engine.js';import '../field.js';
import {newProgress,restoreProgress} from './adventure.mjs';
import {heardTopic,recordTopic,restoreDialogue,unheardActions} from './dialogue.mjs';
import {hasRoadConversation,roadConversation} from './road-story.mjs';

function hear(progress,actor,name,topic){
 const response=roadConversation(progress,actor,topic);
 assert.ok(response.reply);
 assert.equal(recordTopic(progress,actor,response.reply,name,response.prompt,response.line),true);
 return response;
}

test('Halden moves heard topics out of the available conversation in either order and returns after the bridge',()=>{
 for(const order of [['stone','passage','cargo','crossing'],['cargo','crossing','passage','stone']]){
  let p=newProgress(7,'book-one');
  hear(p,'halden','Halden Mercer');
  for(const topic of order){
   assert.ok(roadConversation(p,'halden').choices.some(([,id])=>id===topic));
   hear(p,'halden','Halden Mercer',topic);
   p=restoreProgress(JSON.stringify(p));
   assert.ok(!roadConversation(p,'halden').choices.some(([,id])=>id===topic));
  }
  assert.equal(hasRoadConversation(p,'halden'),false);
  assert.equal(p.dialogue.length,5);
  p.bridge.repaired=true;
  assert.match(hear(p,'halden','Halden Mercer').line,/You’re a weaver/);
  assert.deepEqual(hear(p,'halden','Halden Mercer','weaver-stone').choices.map(([,id])=>id),['repaired']);
  assert.match(hear(p,'halden','Halden Mercer').line,/six crowns/);
  assert.deepEqual(roadConversation(p,'halden').choices.map(([,id])=>id),['willow']);
  assert.match(hear(p,'halden','Halden Mercer','willow').line,/east gate/);
  assert.equal(hasRoadConversation(p,'halden'),false);
  assert.equal(p.gold,18);
 }
});

test('old caravan clues stay covered and crew progress is recorded separately',()=>{
 const old=newProgress(7,'book-one');delete old.dialogue;
 Object.assign(old.flags,{caravanMet:true,caravanCargo:true,caravanBell:true});
 const p=restoreProgress(JSON.stringify(old));
 assert.equal(roadConversation(p,'halden').reply,null);
 assert.deepEqual(roadConversation(p,'halden').choices.map(([,id])=>id),['passage','crossing']);
 hear(p,'crew-a','Nessa');hear(p,'crew-a','Nessa','handoff');
 assert.equal(hasRoadConversation(p,'crew-a'),false);assert.equal(hasRoadConversation(p,'crew-b'),true);
 assert.equal(heardTopic(p,'crew-b','handoff'),false);
});

test('one-time town topics retire while services remain available and duplicate records are dropped',()=>{
 const p=newProgress(),mirror=['Ask about the mirror',()=> 'A reply.','mirror'],service=['Rent a bed',()=> 'A room.'];
 assert.equal(unheardActions(p,'innkeeper',[mirror,service]).length,2);
 assert.equal(recordTopic(p,'innkeeper','mirror','Elara',mirror[0],mirror[1]()),true);
 assert.equal(recordTopic(p,'innkeeper','mirror','Elara',mirror[0],'Different text.'),false);
 assert.deepEqual(unheardActions(p,'innkeeper',[mirror,service]),[service]);
 assert.deepEqual(restoreDialogue([null,...p.dialogue,...p.dialogue]),p.dialogue);
});
