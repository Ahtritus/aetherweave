import test from 'node:test';import assert from 'node:assert/strict';
import '../compiler.js';import '../engine.js';import '../field.js';
import {newProgress,restoreProgress,know,saveRecipe,prepareCast} from './adventure.mjs';
import {assignWordKeys,defaultKeys} from './word-keys.mjs';import {spellSource} from './palette.mjs';
test('every known word gets a unique default, and learned words and old overrides migrate',()=>{
 const p=newProgress();assert.ok(p.words.every(w=>p.bindings[w]));
 know(p,'MOVE','UP','DOWN','AWAY','FROM');assert.ok(p.words.every(w=>p.bindings[w]));
 const all=assignWordKeys(SpellCompiler.words);assert.equal(new Set(Object.values(all)).size,SpellCompiler.words.length);
 const restored=restoreProgress({...p,bindings:{MOVE:'Z',AWAY:'A'}});assert.equal(restored.bindings.MOVE,'Z');assert.equal(restored.bindings.AWAY,'A');assert.notEqual(restored.bindings.AT,'A');assert.ok(restored.words.every(w=>restored.bindings[w]));
 restored.bindings.MOVE='';assert.equal(restoreProgress(JSON.stringify(restored)).bindings.MOVE,'');
 assert.equal(defaultKeys.THEN,'TH');
});
test('spaced keys and full words create the same chain without confusing time units with SELF',()=>{
 const p=newProgress();know(p,'MOVE','UP','HOLD');
 const text=spellSource('M T U W 800N FR 2s TH H T W 800N FR 2 s',p.bindings,SpellCompiler);
 const s=Field.create(),plan=SpellCompiler.compile(text,s.objects,'self');assert.equal(plan.body.length,2);assert.equal(plan.body[0].id,'self');assert.equal(plan.body[1].op,'HOLD');
 assert.deepEqual(plan,SpellCompiler.compile('MOVE TARGET UP WITH 800 N FOR 2 s THEN HOLD TARGET WITH 800 N FOR 2 s',s.objects,'self'));
});
test('a reusable lift can target self, a person, or a beast and actually raises their height',()=>{
 for(const id of ['self','person','beast']){
  const s=Field.create();s.regen=0;s.bounds=[-100,100,-100,100];s.objects[id]??= {id,name:id,x:8,z:7,y:0,vx:0,vy:0,vz:0,movable:true,props:{MASS:65,TEMPERATURE:37,SPEED:0}};
  const p=newProgress();know(p,'MOVE','UP');const recipe=saveRecipe(p,'Rise','MOVE TARGET UP WITH 800 N FOR 2 s',s.objects);
  const plan=prepareCast(p,s.objects,id,{id:recipe});const before=s.objects.self.props.AETHER;Field.cast(s,plan.body[0]);for(let i=0;i<60;i++)Field.tick(s,.02);
  assert.ok(s.objects[id].y>1,id+' must rise, not report fixed in place');assert.ok(s.objects.self.props.AETHER<before);assert.ok(s.objects.self.props.AETHER>20);
 }
});
test('editing a spell retains its hotbar identity and does not bind it to a place',()=>{
 const p=newProgress();know(p,'MOVE','UP','AWAY','FROM');const s=Field.create();
 const id=saveRecipe(p,'levitate','MOVE TARGET AWAY FROM SELF WITH 20 N FOR 1 s',s.objects);p.slots[2]=id;
 saveRecipe(p,'levitate','MOVE TARGET UP WITH 800 N FOR 2 s',s.objects,id);
 assert.equal(p.custom.length,1);assert.equal(p.slots[2],id);assert.equal(prepareCast(p,s.objects,'self',{id}).body[0].id,'self');assert.equal(prepareCast(p,s.objects,'crate',{id}).body[0].id,'crate');
 assert.equal(restoreProgress(JSON.stringify(p)).custom[0].formula,'MOVE TARGET UP WITH 800 N FOR 2 s');
});
test('word tiles and short spaced keys chain with useful mass-aware defaults',()=>{
 const p=newProgress();know(p,'MOVE','UP','HOLD');const s=Field.create();
 const formula=spellSource('M T U TH H T',p.bindings,SpellCompiler);
 const self=SpellCompiler.compile(formula,s.objects,'self'),crate=SpellCompiler.compile(formula,s.objects,'crate');
 assert.equal(self.body[0].strength,65*12);assert.equal(crate.body[0].strength,1.5*12);assert.equal(self.body.length,2);assert.equal(self.body[1].strength,65*18);
 assert.equal(SpellCompiler.compile(spellSource('E L A S',p.bindings,SpellCompiler),s.objects).body[0].strength,80);
});
