import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';
import '../engine.js';
import '../field.js';
import * as T from 'three';
import {know,newProgress,prepareCast,restoreProgress,saveRecipe} from './adventure.mjs';
import {bookObjective} from './book-jobs.mjs';
import {canAttuneResearch,newTrial,recordResearchApplication,recordResearchProof,research,researchFlag,trialReading} from './research.mjs';
import {drawResearchUse,drawTrial} from './research-art.mjs';

function tick(field,seconds){
 for(let i=0;i<seconds*50;i++)Field.tick(field,.02);
}

function cast(field,progress,target,selection){
 const [node]=prepareCast(progress,field.objects,target.id,{...selection,aimProjectiles:true}).body;
 Field.cast(field,node,{dx:1,dy:0,dz:0,target:target.id});
 tick(field,.45);
}

for(const [key,trial] of Object.entries(research))test(`${trial.nameOfEssence} research accepts either order and a saved working affects its own repair`,()=>{
 const phrase=word=>`${word} Draev Tov`;
 for(const order of [trial.words,[...trial.words].reverse()]){
  const p=newProgress(7,'book-one'),field=Field.create(),self=field.objects.self;
  Object.assign(self,{x:0,z:0});
  const sample=newTrial(trial),station={id:trial.station,x:4,y:0,z:0,projectileTarget:true,props:{},researchTrial:sample};
  const bench=new T.Group(),paint=drawTrial(bench,key,trial.word.toLowerCase());
  const surface=bench.getObjectByName('Forming sample');
  const crystals=bench.getObjectByName('Frost crystals');
  const stream=bench.getObjectByName('Molten channel');
  paint(sample);
  assert.equal(surface.visible,false);
  const repair={id:trial.application,x:26,y:0,z:0,projectileTarget:true,props:{},researchUse:{resource:trial.resource,done:false}};
  const props=new T.Group(),paintRepair=drawResearchUse(props,key);
  const repairCue=props.getObjectByName(key==='ice'?'Ice plug':'Filled socket');
  paintRepair(repair.researchUse.done);
  assert.equal(repairCue.visible,false);
  const other={...repair,id:'other_repair',researchUse:{resource:key==='ice'?'MAGMA':'ICE',done:false}};
  field.objects={self,[station.id]:station,[repair.id]:repair};
  p.bookTracked=key;
  assert.equal(bookObjective(p).target,trial.teacher);
  assert.match(trialReading(p,trial,sample),new RegExp(trial.teacherName));
  p.flags[researchFlag(trial,'clue')]=true;
  know(p,order[0],'DRAEV','TOV','MIN');
  assert.throws(()=>cast(field,p,station,{source:phrase(order[1])}),new RegExp(order[1]));
  const missingIndex=trial.words.indexOf(order[1]);
  assert.ok(trialReading(p,trial,sample).includes(trial.parentNames[missingIndex]));
  know(p,order[1]);
  assert.throws(()=>saveRecipe(p,'Before Attunement',trial.phrase,field.objects),new RegExp(trial.word));
  cast(field,p,station,{source:phrase(order[0])});
  paint(sample);
  assert.equal(surface.visible,false,'one parent stays readable without drawing a completed sample');
  if(stream&&order[0]==='DHOR')assert.equal(bench.getObjectByName('Crucible charge').material.emissive.getHex(),0);
  assert.equal(trialReading(p,trial,sample),trial.missing[missingIndex]);
  cast(field,p,station,{source:`${order[1]} Min Draev Tov`});
  tick(field,3.1);
  assert.equal(sample.latched,false,'a lesser cast cannot hold the sample');
  Object.assign(sample,newTrial(trial));
  for(const word of order)cast(field,p,station,{source:phrase(word)});
  assert.ok(sample.elapsed>0&&sample.elapsed<sample.hold);
  paint(sample);
  assert.equal(surface.visible,true);
  const formingLeft=surface.position.x-surface.scale.x/2;
  if(crystals)assert.ok(crystals.count>0&&crystals.count<crystals.instanceMatrix.count);
  if(stream)assert.equal(stream.visible,true);
  assert.equal(recordResearchProof(p,trial,sample),false);
  tick(field,3.1);
  assert.equal(trialReading(p,trial,sample),trial.proven);
  assert.equal(recordResearchProof(p,trial,sample),true);
  assert.equal(recordResearchProof(p,trial,sample),false);
  const loaded=restoreProgress(JSON.stringify(p));
  assert.equal(loaded.bookTracked,key);
  assert.equal(canAttuneResearch(loaded,trial),true);
  paint(newTrial(trial,loaded.flags[researchFlag(trial,'proven')]));
  assert.ok(Math.abs(formingLeft-(surface.position.x-surface.scale.x/2))<.000001);
  if(crystals)assert.equal(crystals.count,crystals.instanceMatrix.count);
  if(stream){assert.equal(stream.visible,false);assert.equal(surface.material.emissive.getHex(),0);}
  paint(newTrial(trial));
  assert.equal(surface.visible,false);
  if(crystals)assert.equal(crystals.count,0);
  know(loaded,trial.word);
  assert.equal(canAttuneResearch(loaded,trial),false);
  assert.equal(bookObjective(loaded).target,repair.id);
  const id=saveRecipe(loaded,'Field Repair',trial.phrase,field.objects);
  const resumed=restoreProgress(JSON.stringify(loaded));
  self.x=22;
  cast(field,resumed,repair,{source:phrase(order[0])});
  assert.equal(recordResearchApplication(resumed,trial,repair.researchUse),false);
  field.objects={[self.id]:self,[other.id]:other};
  cast(field,resumed,other,{id});
  assert.equal(other.researchUse.done,false);
  field.objects={[self.id]:self,[repair.id]:repair};
  cast(field,resumed,repair,{id});
  assert.equal(recordResearchApplication(resumed,trial,repair.researchUse),true);
  paintRepair(repair.researchUse.done);
  assert.equal(repairCue.visible,true);
  if(key==='ice')assert.equal(props.getObjectByName('Tank leak').visible,false);
  else assert.equal(props.getObjectByName('Shrine marker').rotation.z,0);
  assert.equal(recordResearchApplication(resumed,trial,repair.researchUse),false);
  assert.equal(bookObjective(restoreProgress(resumed)).hint,trial.result);
 }
});
