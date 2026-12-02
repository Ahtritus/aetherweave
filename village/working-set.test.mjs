import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';import '../engine.js';import '../field.js';
import {newProgress,learnedRecipes,prepareCast,saveRecipe} from './adventure.mjs';
import {createWorkingSet,inspectWorking} from './working-set.mjs';

test('a slot, library selection and raw phrase all ready the same Push without spending',()=>{
 const p=newProgress(7,'book-one'),field=Field.create();
 field.objects.self.props.AETHER=10;
 p.words=['KETH','TORR','TOV'];
 const source='Keth Torr Tov',id=saveRecipe(p,'Bridge hand',source,field.objects);
 p.slots[3]=id;
 const set=createWorkingSet(p,()=>learnedRecipes(p));
 assert.deepEqual(set.prepared().map(w=>w.slot),[3]);
 const plan=()=>prepareCast(p,field.objects,undefined,set.ready.selection);
 assert.equal(set.select(3),true);const named=plan();
 assert.equal(set.equip({id}),true);assert.equal(set.ready.slot,3);assert.deepEqual(named,plan());
 assert.equal(set.equip({source}),true);assert.equal(set.ready.slot,null);assert.deepEqual(named,plan());
 assert.equal(set.select(1),false);assert.deepEqual(set.ready.selection,{source});
 assert.equal(field.objects.self.props.AETHER,10);
 const reading=inspectWorking(plan(),field.objects,node=>Field.quote(field,node,undefined,{checkAether:false}));
 assert.match(reading.translation,/push the selected object away/i);assert.equal(reading.cost,'Initial cost · 5 ae');
});
