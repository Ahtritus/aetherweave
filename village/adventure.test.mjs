import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';import '../engine.js';import '../field.js';
import {drawAether,restAtInn,objective,bakery,buyBread,newProgress,restoreProgress,recipes,prepareCast,saveRecipe,know,guild,apothecary,familyQuest,buyPint,sellParts,spawnEnemy,stepEnemies,collectLoot,enemies} from './adventure.mjs';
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
 const p=newProgress();guild(p);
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

test('the high river responds to measured light and displacement and keeps feeding the mill after reload',async()=>{
 const {advanceRiver,tideObjective}=await import('./adventure.mjs');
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
 assert.equal(tideObjective(loaded).title,'Water under Alderwick');
 assert.equal(advanceRiver(loaded,50,3),undefined);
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
