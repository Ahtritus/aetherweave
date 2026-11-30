import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';import '../engine.js';import '../field.js';
import {drawAether,restAtInn,advanceRiver,reportRiver,tideObjective,objective,bakery,buyBread,newProgress,restoreProgress,recipes,prepareCast,saveRecipe,know,guild,apothecary,familyQuest,buyPint,sellParts,spawnEnemy,stepEnemies,collectLoot,enemies} from './adventure.mjs';
function arena(){const s=Field.create();s.regen=0;s.objects.self.props.HEALTH=100;s.objects.self.combat=true;s.objects.self.invulnerable=0;s.objects.wolf=spawnEnemy({id:'wolf',name:'Wolf',type:'wolf',x:12,z:7,hp:80,drop:{fang:1}});return s;}
function advance(s,seconds){for(let t=0;t<seconds;t+=.02)Field.tick(s,.02);}
test('learned recipes work before their words; editing requires character knowledge',()=>{
 const s=arena(),p=newProgress();assert.equal(prepareCast(p,s.objects,'wolf',{id:'missile'}).body[0].op,'PROJECT');
 assert.throws(()=>prepareCast(p,s.objects,'wolf',{source:recipes.missile.formula}),/PROJECT, AETHER/);
 assert.throws(()=>prepareCast(p,s.objects,'wolf',{id:'fire'}),/not learned/);
 know(p,'PROJECT','AETHER');assert.deepEqual(prepareCast(p,s.objects,'wolf',{source:recipes.missile.formula}),prepareCast(p,s.objects,'wolf',{id:'missile'}));
});
test('named and authored shots resolve the current target with equal cost and impact',()=>{
 const a=arena(),b=arena(),p=newProgress();know(p,'PROJECT','AETHER');
 const id=saveRecipe(p,'My missile',recipes.missile.formula,a.objects);
 const n=prepareCast(p,a.objects,'wolf',{id:'missile'}).body[0],m=prepareCast(p,b.objects,'wolf',{id}).body[0];
 assert.deepEqual(n,m);assert.equal(Field.quote(a,n).cost,Field.quote(b,m).cost);
 Field.cast(a,n);Field.cast(b,m);advance(a,.8);advance(b,.8);
 assert.equal(a.objects.wolf.props.HEALTH,60);assert.equal(a.objects.wolf.props.HEALTH,b.objects.wolf.props.HEALTH);assert.equal(a.objects.self.props.AETHER,b.objects.self.props.AETHER);
 const other=spawnEnemy({id:'other',name:'Other wolf',type:'wolf',x:10,z:7,hp:80});a.objects.other=other;
 assert.equal(prepareCast(p,a.objects,'other',{id}).body[0].id,'other');
});
test('blocked and unaffordable casts spend nothing; fast shots cannot pass through walls',()=>{
 const s=arena(),p=newProgress(),n=prepareCast(p,s.objects,'wolf',{id:'missile'}).body[0],mana=s.objects.self.props.AETHER;
 s.lineBlocked=()=>true;assert.throws(()=>Field.cast(s,n),/blocked/);assert.equal(s.objects.self.props.AETHER,mana);
 s.lineBlocked=()=>false;s.objects.self.props.AETHER=0;assert.throws(()=>Field.cast(s,n),/charge/);assert.equal(s.shots.length,0);
 s.objects.self.props.AETHER=mana;s.shotBlocked=x=>x>=9;Field.cast(s,n);Field.tick(s,.5);assert.equal(s.objects.wolf.props.HEALTH,80);assert.equal(s.shots.length,0);
});
test('water interrupts windups, extinguishes fire, and heat has shared area impact',()=>{
 const s=arena(),p=newProgress();p.learned.push('water','fire');const wolf=s.objects.wolf;
 wolf.ai='windup';wolf.timer=.7;wolf.burning=3;Field.cast(s,prepareCast(p,s.objects,'wolf',{id:'water'}).body[0]);advance(s,.8);
 assert.equal(wolf.burning,0);assert.equal(wolf.ai,'recover');assert.ok(wolf.vx>0);
 const other=spawnEnemy({id:'other',name:'Other',type:'wolf',x:12,z:8,hp:80});s.objects.other=other;
 Field.cast(s,prepareCast(p,s.objects,'wolf',{id:'fire'}).body[0]);advance(s,.8);assert.ok(other.props.HEALTH<80);
});
test('Force Ring pushes in every direction, respects cover, and spends one cast',()=>{
 const s=arena(),p=newProgress(),caster=s.objects.self;
 p.learned.push('ring');
 delete s.objects.wolf;
 for(const [id,x,z] of [['left',5.8,7],['right',8.2,7],['near',7,5.8],['blocked',7,8.2],['far',7,9.4]]){
  s.objects[id]=spawnEnemy({id,name:id,type:'wolf',x,z,hp:80});
 }
 s.lineBlocked=(from,to)=>to.id==='blocked';
 const spell=prepareCast(p,s.objects,undefined,{id:'ring',aimProjectiles:true}).body[0];
 const before=caster.props.AETHER,cost=Field.quote(s,spell).cost;
 Field.cast(s,spell);
 assert.equal(caster.props.AETHER,before-cost);
 assert.equal(caster.props.HEALTH,100);
 assert.ok(s.objects.left.vx<0&&s.objects.right.vx>0&&s.objects.near.vz<0);
 assert.equal(s.objects.blocked.props.HEALTH,80);
 assert.equal(s.objects.far.props.HEALTH,80);
 assert.equal(s.shots.length,0);
});
test('windups give time to evade; dodging prevents an otherwise valid strike',()=>{
 const s=arena(),p=newProgress();Object.assign(s.objects.self,{x:55,z:0});Object.assign(s.objects.wolf,{x:57,z:0,home:{x:57,z:0}});
 stepEnemies(s,p,.02);assert.equal(s.objects.wolf.ai,'windup');assert.equal(s.objects.self.props.HEALTH,100);
 s.objects.self.invulnerable=2;for(let i=0;i<40;i++)stepEnemies(s,p,.02);assert.equal(s.objects.self.props.HEALTH,100);
 const s2=arena();Object.assign(s2.objects.self,{x:55,z:0});Object.assign(s2.objects.wolf,{x:57,z:0,home:{x:57,z:0}});
 for(let i=0;i<40;i++)stepEnemies(s2,newProgress(),.02);assert.equal(s2.objects.self.props.HEALTH,88);
});
test('defeat creates collectible loot once and its word survives a reload',()=>{
 const s=arena(),p=newProgress(),e=s.objects.wolf;e.word='FORCE';e.props.HEALTH=0;
 stepEnemies(s,p,.02);stepEnemies(s,p,.02);assert.equal(p.loot.length,1);assert.equal(p.bag.fang,undefined);
 const restored=restoreProgress(JSON.stringify(p));collectLoot(restored,'loot_wolf');assert.equal(restored.bag.fang,1);assert.ok(restored.words.includes('FORCE'));assert.equal(collectLoot(restored,'loot_wolf'),'');
});
test('the full contract chain awards separate spells and words exactly once',()=>{
 const p=newProgress();guild(p);p.bag.fang=2;guild(p);assert.ok(p.learned.includes('water'));assert.ok(p.words.includes('PROJECT'));
 p.bag.spore=1;apothecary(p);assert.ok(p.words.includes('WATER'));p.bag.core=1;guild(p);assert.ok(p.learned.includes('fire'));assert.ok(p.words.includes('HEAT'));
 const gold=p.gold;guild(p);apothecary(p);assert.equal(p.gold,gold);assert.equal(p.bag.core,0);
});
test('tavern and family rewards are reusable knowledge, and cannot be claimed twice',()=>{
 const p=newProgress();buyPint(p);assert.equal(p.gold,15);assert.ok(p.learned.includes('ember'));buyPint(p);assert.equal(p.gold,15);
 p.bag.herbs=3;familyQuest(p);assert.ok(p.words.includes('FORCE'));const gold=p.gold;familyQuest(p);assert.equal(p.gold,gold);
});
test('guild trade protects future contract supplies and sells spare drops',()=>{
 const p=newProgress();Object.assign(p.bag,{fang:4,spore:2,core:1,hide:2});sellParts(p);
 assert.equal(p.bag.fang,2);assert.equal(p.bag.spore,1);assert.equal(p.bag.core,1);assert.equal(p.bag.hide,0);assert.equal(p.gold,18+8+7+12);
});
test('save restores prepared custom spells, bindings, quests and uncollected loot',()=>{
 const s=arena(),p=newProgress();know(p,'PROJECT','AETHER');const id=saveRecipe(p,'Small bolt','PROJECT AETHER AT TARGET WITH 12 J FOR 0.2 s WITHIN 20 m',s.objects);
 p.slots[0]=id;p.bindings.PROJECT='P';p.flags.contract=true;p.defeated=[enemies[0].id];p.loot=[{id:'loot_wolf_a',x:58,z:4,items:{fang:1}}];
 const r=restoreProgress(JSON.stringify(p));assert.equal(r.slots[0],id);assert.equal(r.bindings.PROJECT,'P');assert.equal(r.flags.contract,true);assert.equal(r.loot[0].items.fang,1);assert.equal(prepareCast(r,s.objects,'wolf',{id}).body[0].strength,12);
 assert.equal(restoreProgress('not json').version,2);
});
test('projectile shorthand respects remapped words and authoring permissions',()=>{
 const p=newProgress(),s=arena();know(p,'PROJECT','AETHER');p.bindings.PROJECT='X';
 const n=prepareCast(p,s.objects,'wolf',{source:'XA'}).body[0];assert.equal(n.resource,'AETHER');assert.equal(n.strength,20);
 assert.throws(()=>prepareCast(p,s.objects,'wolf',{source:'XH'}),/HEAT/);
 assert.throws(()=>SpellCompiler.compile('PROJECT AETHER AT TARGET WITH 61 J FOR 0.3 s',s.objects,'wolf'),/1–60/);
});

test('the medicine cart and charge market survive a reload and restock the next morning',async()=>{
 const {market,insureCart,tradeCharge,villageClock}=await import('./adventure.mjs');
 const p=newProgress(),caster={props:{AETHER:20}};
 assert.equal(market(p).tonic,6);insureCart(p);assert.equal(p.gold,12);
 insureCart(p);assert.equal(p.gold,12);assert.equal(market(p).tonic,4);
 tradeCharge(p,caster);assert.equal(caster.props.AETHER,30);assert.equal(p.gold,10);
 tradeCharge(p,caster,true);assert.equal(p.gold,11);assert.equal(caster.props.AETHER,20);
 const loaded=restoreProgress(JSON.stringify(p));assert.deepEqual(market(loaded),market(p));
 p.flags.fangs=true;p.playTime=719;assert.equal(market(p).lots,3);p.playTime++;
 assert.deepEqual(villageClock(p),{day:2,hour:8,minute:0});assert.equal(market(p).lots,8);
});

test('missing the medicine run records a lasting consequence and leaves the contract playable',async()=>{
 const {checkMedicineDeadline,insureCart}=await import('./adventure.mjs');
 const p=newProgress();guild(p);assert.equal(p.cartDeadline,300);
 p.playTime=299;assert.equal(checkMedicineDeadline(p),false);
 const restored=restoreProgress(JSON.stringify(p));restored.playTime=300;
 assert.equal(checkMedicineDeadline(restored),true);assert.equal(checkMedicineDeadline(restored),false);
 restored.bag.fang=2;guild(restored);assert.ok(restored.flags.fangs&&restored.flags.missedCart);
 insureCart(p);p.playTime=301;assert.equal(checkMedicineDeadline(p),false);
});

test('grain survives a save in transit and only reaches shop shelves after baking',()=>{
 let p=newProgress();bakery(p);p.playTime=20;
 assert.equal(bakery(p).cargo,1);p=restoreProgress(JSON.stringify(p));
 p.playTime=90;assert.deepEqual(bakery(p),{tick:9,grain:4,cargo:0,flour:1,loaves:4});
 p.playTime=100;assert.equal(bakery(p).loaves,6);assert.equal(bakery(p).flour,0);
 p.flags.cartMended=true;p.playTime=180;assert.equal(bakery(p).cargo,3);
 p.playTime=260;assert.equal(bakery(p).loaves,12);
 const player={props:{HEALTH:99}};buyBread(p,player);
 assert.equal(p.gold,16);assert.equal(player.props.HEALTH,100);assert.equal(p.bakery.loaves,11);
 buyBread(p,player);assert.equal(p.bakery.loaves,11);assert.equal(p.gold,16);
 p.bakery.loaves=0;player.props.HEALTH=60;buyBread(p,player);
 assert.equal(player.props.HEALTH,60);assert.equal(p.gold,16);
});

test('early kills, uncollected spoils, trading and legacy saves lead to the final reward',()=>{
 const p=newProgress();guild(p);p.trackedQuest='guild';
 for(const row of enemies){
  p.defeated.push(row.id);
  p.loot.push({id:'loot_'+row.id,x:row.x,z:row.z,items:row.drop});
 }
 assert.equal(objective(p).target,'loot_wolf_a');
 for(const l of [...p.loot])collectLoot(p,l.id);
 sellParts(p);guild(p);assert.equal(objective(p).target,'ada');
 p.bag.core=0;
 const loaded=restoreProgress(JSON.stringify(p));
 apothecary(loaded);assert.equal(objective(loaded).target,'sera');
 guild(loaded);assert.equal(objective(loaded).target,'lord');
 assert.ok(loaded.learned.includes('fire'));
});

test('the high river responds to measured light and displacement and keeps feeding the mill after reload',()=>{
 const s=arena(),p=newProgress(),stone=s.objects.stone;
 stone.props.MASS=48;
 assert.equal(advanceRiver(p,12,2),undefined);
 const light=prepareCast(p,s.objects,'self',{id:'lantern'}).body[0];
 Field.cast(s,light);advance(s,.04);
 assert.ok(advanceRiver(p,s.objects.self.props.BRIGHTNESS,0));
 p.playTime=20;assert.equal(bakery(p).cargo,2);
 know(p,'MOVE','UP');
 Field.cast(s,prepareCast(p,s.objects,'stone',{source:'MOVE TARGET UP'}).body[0]);
 advance(s,1.5);assert.ok(advanceRiver(p,12,stone.y));
 const loaded=restoreProgress(JSON.stringify(p));
 assert.equal(loaded.flags.riverReturned,true);
 assert.equal(tideObjective(loaded).target,'miller');
 assert.equal(advanceRiver(loaded,50,3),undefined);
 const gold=loaded.gold;
 assert.match(reportRiver(loaded),/wheel can turn on water/);
 reportRiver(loaded);
 assert.equal(loaded.gold,gold);
 assert.equal(tideObjective(restoreProgress(JSON.stringify(loaded))).title,'Water under Alderwick');
});

test('river and Guild tracking can be switched without losing contract or expedition progress',()=>{
 const p=newProgress();advanceRiver(p,20,0);p.learned.push('lift');guild(p);
 assert.equal(objective(p).target,'keeper_note');
 p.flags.keeperNote=true;p.trackedQuest='guild';
 const loaded=restoreProgress(JSON.stringify(p));
 assert.equal(objective(loaded).target,'wolf_a');
 loaded.trackedQuest='river';
 assert.equal(objective(loaded).target,'headstone');
 assert.equal(loaded.flags.contract,true);
});

function watchtower(distance=5){
 const field=Field.create(),progress=newProgress();field.regen=0;field.bounds=[48,150,-40,40];
 const row=enemies.find(e=>e.sentry),wisp=field.objects[row.id]=spawnEnemy(row);
 Object.assign(field.objects.self,{x:wisp.x-distance,z:wisp.z,combat:true,invulnerable:0});
 const tick=dt=>{Field.tick(field,dt);stepEnemies(field,progress,dt);};
 const cast=(args,aim)=>Field.cast(field,prepareCast(progress,field.objects,null,{...args,aimProjectiles:!!aim}).body[0],aim);
 tick(.02);
 assert.equal(wisp.ai,'windup');
 return {field,progress,wisp,tick,cast};
}
const pulse={source:'EMIT LIGHT AT SELF WITH 800 lm FOR 0.25 s'};
test('a bright pulse interrupts a sporewisp only in range, in front and with clear sight',()=>{
 for(const [distance,blocked,facing,interrupted] of [[5,false,-Math.PI/2,true],[8,false,-Math.PI/2,false],[5,true,-Math.PI/2,false],[5,false,Math.PI/2,false]]){
  const {field,wisp,tick,cast}=watchtower(distance);
  field.lineBlocked=()=>blocked;wisp.facing=facing;
  cast(pulse);tick(.02);
  assert.equal(wisp.ai,interrupted?'recover':'windup');
  if(interrupted){assert.equal(wisp.stun,2.4);assert.ok(wisp.flashReady>field.time);}
 }
});

test('Lantern leaves a point-blank sporewisp unaffected and repeated flashes respect recovery',()=>{
 const lantern=watchtower(1);
 lantern.cast({id:'lantern'});lantern.tick(.02);
 assert.equal(lantern.wisp.ai,'windup');
 const flash=watchtower();
 flash.cast(pulse);flash.tick(.02);assert.equal(flash.wisp.ai,'recover');
 for(let i=0;i<130;i++)flash.tick(.02);
 assert.equal(flash.wisp.ai,'windup');
 flash.cast(pulse);flash.tick(.02);
 assert.equal(flash.wisp.ai,'windup');
});

test('the watchtower firing line uses the marked position and a lateral dodge avoids it',()=>{
 const {field,wisp,tick}=watchtower(5),player=field.objects.self;
 player.props.HEALTH=100;
 const marked=wisp.attackZ;
 player.z=marked-3;
 for(let i=0;i<95;i++)tick(.02);
 assert.equal(wisp.attackNo,1);
 assert.equal(player.props.HEALTH,100);
});

test('a deliberate miss spends its aether and an empty reserve can be replenished at the well',()=>{
 const {field,progress,tick,cast,wisp}=watchtower();
 const outcomes=[];
 field.onShotEnd=(shot,outcome)=>{if(shot.owner==='self')outcomes.push(outcome);};
 const caster=field.objects.self;
 caster.props.AETHER=2.5;
 cast({id:'missile'},{dx:0,dy:-1,dz:0});
 for(let i=0;i<8;i++)tick(.02);
 assert.deepEqual(outcomes,['ground']);
 assert.equal(wisp.props.HEALTH,wisp.hp);
 assert.ok(Math.abs(caster.props.AETHER-.4)<1e-8);
 assert.throws(()=>cast(pulse),/charge/i);
 assert.equal(field.effects.length,0);
 drawAether(progress,caster,'well');
 assert.ok(Math.abs(caster.props.AETHER-12.4)<1e-8);
 cast(pulse);tick(.02);
 assert.equal(wisp.ai,'recover');
});

test('three authored heat shots clear the sentry while a flash leaves time to lift the stone',()=>{
 const heat=watchtower();know(heat.progress,'PROJECT','HEAT');
 const shot='PROJECT HEAT AT TARGET WITH 24 J FOR 0.22 s WITHIN 24 m';
 const id=saveRecipe(heat.progress,'Heat barrage',Array(3).fill(shot).join(' THEN '),heat.field.objects);
 const plan=prepareCast(heat.progress,heat.field.objects,null,{id,aimProjectiles:true});
 for(const node of plan.body){
  const foe=heat.wisp,caster=heat.field.objects.self;
  Field.cast(heat.field,node,{dx:foe.x-caster.x,dy:0,dz:foe.z-caster.z});
  for(let i=0;i<11;i++)heat.tick(.02);
 }
 assert.equal(heat.wisp.props.HEALTH,0);
 assert.ok(Math.abs(heat.field.objects.self.props.AETHER-(40-7.56))<1e-8);

 const flash=watchtower();flash.progress.flags.millAwake=true;flash.progress.learned.push('lift');
 const {field,wisp,tick}=flash,stone=field.objects.stone;
 Object.assign(stone,{x:109,z:-4});stone.props.MASS=48;
 flash.cast(pulse);tick(.02);
 // Cross the gap during the interruption, then use the ordinary learned Lift.
 Object.assign(field.objects.self,{x:107,z:-3});
 Field.cast(field,prepareCast(flash.progress,field.objects,'stone',{id:'lift'}).body[0]);
 for(let i=0;i<75;i++)tick(.02);
 assert.equal(wisp.attackNo,0);
 assert.ok(wisp.props.HEALTH>0);
 assert.ok(advanceRiver(flash.progress,12,stone.y));
});

test('aether draws persist for the day and hearth rest advances to a fresh charge',()=>{
 const field=arena(),caster=field.objects.self;
 const p=newProgress();
 p.gold=0;caster.props.AETHER=0;
 advance(field,30);
 assert.equal(caster.props.AETHER,0);
 drawAether(p,caster,'well');
 assert.equal(caster.props.AETHER,12);
 const restored=restoreProgress(JSON.stringify(p));
 drawAether(restored,caster,'well');
 assert.equal(caster.props.AETHER,12);
 restAtInn(restored,caster,true);
 assert.equal(restored.playTime,0);
 restAtInn(restored,caster,false);
 assert.equal(restored.playTime,720);
 assert.equal(caster.props.AETHER,12);
 drawAether(restored,caster,'well');
 assert.equal(caster.props.AETHER,24);
});
