import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';import '../engine.js';import '../field.js';
import {know,newProgress,prepareCast,restoreProgress,saveRecipe} from './adventure.mjs';
import {magnitudeTrial,pushPhrase,reviseMagnitude} from './magnitude.mjs';

test('all five Push magnitudes quote and spend once, and move the same puck distinct distances',()=>{
 const progress=newProgress(7,'book-one');know(progress,'KETH','TORR','TOV');
 const prepare=(source,objects,target)=>prepareCast(progress,objects,target,{source});
 assert.throws(()=>magnitudeTrial(prepare,pushPhrase(1)),/MIN/);
 know(progress,'MIN','GHAR');
 const results=Array.from({length:5},(_,i)=>magnitudeTrial(prepare,pushPhrase(i),true));
 assert.deepEqual(results.map(r=>r.impulse),[3,6,12,24,48]);
 assert.deepEqual(results.map(r=>r.cost),[2,3,5,9,17]);
 assert.deepEqual(results.map(r=>r.spent),results.map(r=>r.cost));
 assert.ok(results.every((r,i)=>!i||r.travel>results[i-1].travel));
 assert.deepEqual(results.map(r=>r.speed),[1.5,3,6,12,24]);
 assert.throws(()=>SpellCompiler.normalizeAethari('Keth Min Ghar Torr Tov'),{code:'conflicting-magnitude',wordIndex:2});
 assert.throws(()=>SpellCompiler.normalizeAethari('Keth Ghar Ghar Ghar Torr Tov'),{code:'conflicting-magnitude',wordIndex:3});
});

test('essence and form magnitude change the actual light independently',()=>{
 const progress=newProgress(7,'book-one');know(progress,'LUMA','ORBIS','GHAR');
 const prepare=(source,objects,target)=>prepareCast(progress,objects,target,{source});
 const ordinary=magnitudeTrial(prepare,'Luma Orbis',true);
 const bright=magnitudeTrial(prepare,reviseMagnitude('Luma Orbis',3),true);
 const wide=magnitudeTrial(prepare,reviseMagnitude('Luma Orbis',3,'form'),true);
 assert.equal(reviseMagnitude('Luma Ghar ( Min Orbis )',4,'form'),'Luma Ghar (Ghar Ghar Orbis)');
 assert.equal(bright.node.radius,ordinary.node.radius);assert.equal(bright.node.strength,ordinary.node.strength*2);
 assert.equal(wide.node.radius,ordinary.node.radius*2);assert.equal(wide.node.strength,ordinary.node.strength);
 assert.ok(Math.abs(bright.near-ordinary.near*2)<1e-6);assert.equal(wide.near,ordinary.near);
 assert.equal(ordinary.far,0);assert.equal(bright.far,0);assert.ok(wide.far>0);
 assert.ok(bright.cost>ordinary.cost&&wide.cost>ordinary.cost);
});

test('editing a working with a new magnitude keeps its prepared slot and scope on reload',()=>{
 const progress=newProgress(15,'book-one'),field=Field.create();know(progress,'KETH','TORR','TOV','GHAR','LUMA','ORBIS');
 const id=saveRecipe(progress,'Practice Push',pushPhrase(2),field.objects);progress.slots[3]=id;
 assert.equal(saveRecipe(progress,'Measured Push',reviseMagnitude(pushPhrase(2),3),field.objects,id),id);
 const lightId=saveRecipe(progress,'Wide light',reviseMagnitude('Luma Orbis',3,'form'),field.objects);
 const loaded=restoreProgress(JSON.stringify(progress));
 assert.equal(loaded.slots[3],id);assert.equal(loaded.custom.find(recipe=>recipe.id===id).formula,'Keth Ghar Torr Tov');
 const [push]=prepareCast(loaded,field.objects,'crate',{id}).body,[light]=prepareCast(loaded,field.objects,undefined,{id:lightId}).body;
 assert.equal(Field.quote(field,push).cost,9);assert.equal(light.radius,4.8);assert.equal(light.strength,90);
});
