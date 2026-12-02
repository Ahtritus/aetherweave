import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';
import '../engine.js';
import '../field.js';
import {know,newProgress,prepareCast,restoreProgress,saveRecipe} from './adventure.mjs';
import {bookObjective} from './book-jobs.mjs';
import {canAttuneSteam,recordSteamProof,steamBoiler,steamPhrase,steamReading} from './steam.mjs';

function fixture(){
 const progress=newProgress(17,'book-one'),field=Field.create(),self=field.objects.self;
 field.regen=0;field.bounds=[-40,40,-10,10];
 Object.assign(self,{x:0,z:0});
 const boiler={id:'forge_boiler',name:'Forge boiler',x:4,y:0,z:0,hitHeight:2,projectileTarget:true,boiler:steamBoiler(),props:{}};
 field.objects={self,[boiler.id]:boiler};
 know(progress,'VAEL','NYR','DRAEV','TOV');
 progress.flags.bookSteamClue=true;
 return {progress,field,boiler};
}

function fire(field,progress,target,selection){
 const [node]=prepareCast(progress,field.objects,target.id,{...selection,aimProjectiles:true}).body;
 Field.cast(field,node,{dx:1,dy:0,dz:0,target:target.id});
}

function tick(field,seconds){
 for(let i=0;i<seconds*50;i++)Field.tick(field,.02);
}

test('failed parents give distinct readings and either impact order can produce captured vapour and lift the vane',()=>{
 for(const [first,next,diagnostic] of [
  ['Vael Draev Tov','Nyr Draev Tov',/boiler is dry/],
  ['Nyr Draev Tov','Vael Draev Tov',/water.*vane is still/]
 ]){
  const {field,progress,boiler}=fixture(),vessel=boiler.boiler;
  fire(field,progress,boiler,{source:first});tick(field,.6);
  assert.match(steamReading(vessel),diagnostic);
  assert.equal(vessel.vane,0);assert.equal(recordSteamProof(progress,vessel),false);
  assert.equal(canAttuneSteam(progress),false);
  fire(field,progress,boiler,{source:next});tick(field,1.8);
  assert.ok(vessel.vane>.8);assert.ok(field.impacts.some(impact=>impact.resource==='VAPOUR'));
  assert.equal(recordSteamProof(progress,vessel),true);assert.equal(recordSteamProof(progress,vessel),false);
  assert.equal(progress.words.includes('VANYR'),false);
  const loaded=restoreProgress(progress);
  assert.equal(canAttuneSteam(loaded),true);assert.equal(steamBoiler(loaded.flags.bookSteamProven).latched,true);
 }
});

test('the Steam discovery requires a clue and both parents, then a saved authored bolt cleans the distant lantern',()=>{
 const {progress,field,boiler}=fixture(),vessel=boiler.boiler;
 const lens={id:'shrine_lens',name:'Shrine lantern',x:30,y:0,z:0,hitHeight:2,projectileTarget:true,props:{SOOT:1}};
 field.objects[lens.id]=lens;
 assert.throws(()=>saveRecipe(progress,'Glass Clear',steamPhrase,field.objects),/VANYR/);
 progress.flags.bookSteamClue=false;
 fire(field,progress,boiler,{source:'Nyr Draev Tov'});tick(field,.3);
 fire(field,progress,boiler,{source:'Vael Draev Tov'});tick(field,1.8);
 assert.equal(vessel.latched,true);assert.equal(recordSteamProof(progress,vessel),false);
 progress.flags.bookSteamClue=true;progress.words=progress.words.filter(word=>word!=='NYR');
 assert.equal(recordSteamProof(progress,vessel),false);
 know(progress,'NYR');assert.ok(recordSteamProof(progress,vessel));
 if(canAttuneSteam(progress))know(progress,'VANYR');
 const id=saveRecipe(progress,'Glass Clear',steamPhrase,field.objects);
 progress.slots[0]=id;progress.bookTracked='steam';
 const loaded=restoreProgress(progress);
 assert.equal(loaded.slots[0],id);assert.equal(bookObjective(loaded).target,lens.id);
 field.objects.self.x=26;
 fire(field,loaded,lens,{source:'Nyr Draev Tov'});tick(field,.6);assert.equal(lens.props.SOOT,1);
 fire(field,loaded,lens,{id});tick(field,.6);
 assert.equal(lens.props.SOOT,0);
 assert.ok(field.impacts.some(impact=>impact.resource==='STEAM'));
});
