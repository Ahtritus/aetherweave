import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';
import '../engine.js';
import '../field.js';
import {learn,know,newProgress,objective,prepareCast,restoreProgress,saveRecipe} from './adventure.mjs';
import {beginSluice,fillWaterskin,resolveSluiceBolt,sluiceOutcome,sluiceSite,startSluiceDefense,stepSluiceDefense,waterWallFormula} from './sluice.mjs';

test('authored walls use the named working’s costs and validate litres, duration and aim',()=>{
 const progress=newProgress(),field=Field.create(),{objects}=field;
 assert.throws(()=>prepareCast(progress,objects,null,{source:waterWallFormula,aimProjectiles:true}),/WARD, WATER/);
 learn(progress,'ward');
 const learned=prepareCast(progress,objects,null,{id:'ward',aimProjectiles:true}).body[0];
 know(progress,'WARD','WATER');
 const id=saveRecipe(progress,'My flood screen',waterWallFormula,objects);
 assert.deepEqual(prepareCast(progress,objects,null,{id,aimProjectiles:true}).body[0],learned);
 for(const [from,to,reason] of [['4 L','1 L',/2–6 L/],['4 s','8 s',/1–7 seconds/],['8 m','12 m',/Maximum reach/],['TARGET','SELF',/in front of you/]]){
  assert.throws(()=>prepareCast(progress,objects,null,{source:waterWallFormula.replace(from,to),aimProjectiles:true}),reason);
 }
 const aim={dx:4,dz:0},cost=Field.quote(field,learned,null,{checkAether:false}).cost;
 field.shotBlocked=()=>true;
 assert.throws(()=>Field.cast(field,learned,aim),/open ground/);
 field.shotBlocked=()=>false;field.water=3;
 assert.throws(()=>Field.cast(field,learned,aim),/waterskin needs 4 L/);
 assert.equal(objects.self.props.AETHER,40);
 field.water=10;objects.self.props.AETHER=2;
 assert.throws(()=>Field.cast(field,learned,aim),/Insufficient/);
 assert.equal(field.water,10);
 assert.equal(field.wards.length,0);
 objects.self.props.AETHER=40;
 Field.cast(field,learned,aim);
 assert.equal(objects.self.props.AETHER,40-cost);
 assert.equal(field.water,6);
 assert.equal(field.wards[0].width,2.8);
 assert.equal(field.wards[0].end,4);
});

test('a water wall blocks both sides and lets shots around, above and through after expiry',()=>{
 const field=Field.create(),outcomes=[];
 field.onShotEnd=(shot,outcome)=>outcomes.push([shot.id,outcome]);
 const [ward]=SpellCompiler.compile(waterWallFormula,field.objects,null,{aimProjectiles:true}).body;
 Field.cast(field,ward,{dx:4,dz:0});
 const shot=(id,owner,x,z,y,dx)=>({id,owner,x,z,y,dx,dy:0,dz:0,speed:52,range:12,travel:0,resource:'AETHER'});
 const {x,z}=field.wards[0];
 field.shots.push(shot('incoming','spore',x+2,z,1,-1),shot('outgoing','self',x-2,z,1,1),shot('around','self',x-2,z+2,1,1),shot('above','self',x-2,z,2.5,1));
 Field.tick(field,.1);
 assert.deepEqual(outcomes,[['incoming','ward'],['outgoing','ward']]);
 assert.deepEqual(field.shots.map(shot=>shot.id),['around','above']);
 Field.tick(field,3.88);
 field.shots.push(shot('late','self',x-2,z,1,1));
 Field.tick(field,.1);
 assert.equal(field.wards.length,0);
 assert.equal(field.shots[0].id,'late');
 assert.equal(field.water,6);
});

test('the experimental workbench can cast immediately after WARD and spend the same water',()=>{
 const state=SpellEngine.world();
 const plan=SpellCompiler.compile('WARD WATER AT @stone WITH 4 L FOR 4 s THEN PROJECT HEAT AT @crate WITH 24 J FOR 0.2 s',state.objects);
 const result=SpellEngine.execute(plan,state);
 assert.equal(result.failures,0);
 assert.match(result.log[1],/water wall caught the shot/);
 assert.equal(state.water,6);
 assert.equal(state.objects.crate.burning,undefined);
});

function defense(){
 const progress=newProgress(),field=Field.create(),{windlass}=sluiceSite;
 progress.flags.riverReturned=progress.flags.riverHome=true;
 beginSluice(progress);
 Object.assign(field.objects.self,{x:117,z:8});
 field.bounds=[-150,155,-105,105];
 field.objects[windlass.id]={...windlass,y:0,radius:.34,props:{}};
 fillWaterskin(field);
 let result;
 field.onImpact=(_victim,_damage,shot)=>{result=resolveSluiceBolt(progress,field,shot,'windlass');};
 field.onShotEnd=(shot,outcome)=>{result=resolveSluiceBolt(progress,field,shot,outcome);};
 const advanceTo=time=>{while(field.time+1e-8<time){Field.tick(field,.02);stepSluiceDefense(field);}};
 const cast=(amount,duration,dz=0)=>{
  const formula=waterWallFormula.replace('4 L',amount+' L').replace('4 s',duration+' s');
  const [node]=SpellCompiler.compile(formula,field.objects,null,{aimProjectiles:true}).body;
  Field.cast(field,node,{dx:6,dz});
 };
 return {progress,field,advanceTo,cast,result:()=>result};
}

test('a missed volley resets cleanly; a timed lesson or longer authored wall saves the windlass',()=>{
 const trial=defense();
 const {progress,field,advanceTo,cast,result}=trial;
 assert.ok(startSluiceDefense(progress,field));
 assert.equal(startSluiceDefense(progress,field),null);
 cast(2,4);
 advanceTo(3.3);
 assert.match(result().message,/jams the windlass/);
 assert.equal(field.sluiceDefense,null);
 assert.equal(field.shots.length,0);
 assert.equal(progress.flags.sluiceSecured,undefined);
 advanceTo(4.2);
 startSluiceDefense(progress,field);advanceTo(5.9);cast(4,4);advanceTo(10);
 assert.equal(result().secured,true);
 assert.equal(field.water,4);
 assert.equal(startSluiceDefense(progress,field),null);

 const alternate=defense();
 startSluiceDefense(alternate.progress,alternate.field);
 alternate.advanceTo(.78);alternate.cast(5,5,.35);alternate.advanceTo(6);
 assert.equal(alternate.result().secured,true);
 assert.equal(alternate.field.water,5);
});

test('the Lower Sluice opens from a legacy river save and preserves either outcome and one reward',()=>{
 const legacy=newProgress();delete legacy.wardWater;
 legacy.flags={riverReturned:true,riverHome:true,contract:true};legacy.trackedQuest='guild';
 const restored=restoreProgress(JSON.stringify(legacy));
 assert.equal(restored.wardWater,0);
 assert.equal(restored.trackedQuest,'guild');
 assert.match(beginSluice(restored),/grandmother/);
 assert.equal(beginSluice(restored),null);
 assert.equal(objective(restored).target,sluiceSite.windlass.id);
 assert.equal(sluiceOutcome(restored,'open'),null);
 restored.flags.sluiceSecured=true;restored.wardWater=6;
 assert.equal(objective(restored).target,'miller');
 for(const choice of ['open','sealed']){
  const progress=restoreProgress(JSON.stringify(restored));
  assert.ok(sluiceOutcome(progress,choice));
  const loaded=restoreProgress(JSON.stringify(progress));
  assert.equal(loaded.wardWater,6);
  assert.equal(loaded.sluiceOutcome,choice);
  assert.equal(loaded.trackedQuest,'sluice');
  assert.equal(loaded.gold,legacy.gold+12);
  assert.equal(sluiceOutcome(loaded,'open'),null);
  assert.equal(loaded.gold,legacy.gold+12);
  assert.notEqual(objective(loaded).title,'Bring Anwen the ledger');
 }
});
