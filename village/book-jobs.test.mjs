import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';
import '../engine.js';
import '../field.js';
import {drawAether,engagedEnemy,know,learn,newProgress,prepareCast,restAtInn,restoreProgress,spawnEnemy,tradeCharge} from './adventure.mjs';
import {bookObjective,checkCellar,checkForge,checkMill,combustible,finishTownJob,hearNightBell,townJobReport,townJobRewards,wheelShaft} from './book-jobs.mjs';
import {musicStep} from './audio.mjs';
import {recordTopic} from './dialogue.mjs';

function setup(){
 const progress=newProgress(4,'book-one'),field=Field.create();field.regen=0;
 field.objects.self.x=2;field.objects.self.z=2;
 const coals={id:'forge_coals',name:'Forge coals',x:5,z:2,y:0,...combustible({embers:true})};
 field.objects={self:field.objects.self,[coals.id]:coals};
 know(progress,'VAEL','DRAEV','TOV','NYR');learn(progress,'rekindle');
 const cast=args=>{
  const [node]=prepareCast(progress,field.objects,coals.id,{...args,aimProjectiles:true}).body;
  return Field.cast(field,node,{dx:1,dy:0,dz:0});
 };
 const tick=()=>{for(let i=0;i<20;i++)Field.tick(field,.02);};
 return {progress,field,coals,cast,tick};
}

test('an authored bolt and the inherited ember working independently heat the forge and pay once',()=>{
 for(const selection of [{source:'Vael Draev Tov'},{id:'rekindle'}]){
  const {progress,coals,cast,tick}=setup();
  assert.equal(checkForge(progress,coals),false);
  assert.throws(()=>cast({source:'Vael Velis Tov'}),/VELIS/);
  cast(selection);tick();
  assert.ok(coals.props.TEMPERATURE>=coals.materialState.ignition);
  assert.equal(checkForge(progress,coals),true);
  assert.equal(checkForge(progress,coals),false);
  const loaded=restoreProgress(JSON.stringify(progress));
  assert.equal(loaded.gold,18+townJobRewards.forge);
  const restored=combustible({working:loaded.flags.bookForgeLit});
  assert.equal(restored.props.BURNING,true);assert.equal(checkForge(loaded,restored),false);
 }
});

test('wetting hot kindling cools and extinguishes it, creating vapour without teaching Steam',()=>{
 const {progress,field,coals,cast,tick}=setup();
 cast({source:'Vael Draev Tov'});tick();
 const before=coals.props.TEMPERATURE;assert.ok(coals.props.BURNING);
 cast({source:'Nyr Draev Tov'});tick();
 assert.ok(coals.props.TEMPERATURE<before);assert.ok(coals.props.MOISTURE>.5);
 assert.equal(coals.props.BURNING,false);
 assert.ok(field.impacts.some(impact=>impact.resource==='VAPOUR'));
 assert.equal(progress.words.includes('VANYR'),false);
});

test('lit jobs track their report until its dialogue is read, including after reload',()=>{
 for(const [job,speaker,topic] of [['forge','odo','forge-lit'],['cellar','innkeeper','cellar-lit']]){
  const {progress}=setup();
  progress.bookTracked=job;progress.flags.bookForgeLesson=true;
  assert.equal(townJobReport(progress,job),false);
  assert.equal(finishTownJob(progress,job),true);
  const loaded=restoreProgress(progress);
  assert.equal(bookObjective(loaded).target,speaker);
  assert.equal(townJobReport(loaded,job),true);
  recordTopic(loaded,speaker,topic,speaker,'Report','Thank you.');
  assert.equal(townJobReport(restoreProgress(loaded),job),false);
  assert.equal(bookObjective(loaded).target,undefined);
  assert.equal(finishTownJob(loaded,job),false);
  assert.equal(loaded.gold,18+townJobRewards[job]);
 }
});

test('Push moves an engaged wolf during its windup and its health display eligibility ends at sanctuary',()=>{
 const progress=newProgress(),field=Field.create(),player=field.objects.self;
 Object.assign(player,{x:49,z:4});field.bounds=[-60,80,-60,80];
 const wolf=spawnEnemy({id:'wolf',name:'Wolf',type:'wolf',x:51,z:4,hp:40});field.objects.wolf=wolf;wolf.ai='windup';
 assert.ok(engagedEnemy(player,wolf));know(progress,'KETH','TORR','TOV');
 const [push]=prepareCast(progress,field.objects,wolf.id,{source:'Keth Torr Tov'}).body;
 Field.cast(field,push);Field.tick(field,.08);
 assert.ok(wolf.x>51);assert.equal(wolf.ai,'recover');assert.equal(wolf.props.HEALTH,40);
 player.x=46;assert.equal(engagedEnemy(player,wolf),false);
 player.x=49;wolf.props.HEALTH=0;assert.throws(()=>Field.cast(field,push),/movable object/);
});

test('music fades fast into combat and leaves ambience space in town and while reading',()=>{
 const fade=(scene,track,volume,quiet)=>{for(let i=0;i<100;i++)volume=musicStep(volume,scene,track,100,quiet);return volume;};
 assert.ok(musicStep(0,'combat','combat',100)>musicStep(0,'town','town',100));
 assert.ok(fade('town','town',0,false)<fade('greywood','greywood',0,false));
 assert.ok(fade('town','town',.15,true)<.08);
 assert.ok(fade('combat','town',.34,false)<.001);
});

test('Hearth Light follows movement, exposes the cask, and ends on release, anchor loss or empty reserve',()=>{
 const {progress,field}=setup(),player=field.objects.self;
 learn(progress,'cellar_lamp');
 const reading={id:'cask',name:'Cask',x:8,z:2,y:0,props:{BRIGHTNESS:12}};field.objects.cask=reading;
 const [light]=prepareCast(progress,field.objects,undefined,{id:'cellar_lamp'}).body;
 const messages=[];field.onRelease=text=>messages.push(text);
 Field.cast(field,light);Field.tick(field,.5);
 assert.equal(reading.props.BRIGHTNESS,12);assert.ok(player.props.AETHER<40-Field.quote(field,light,{},{checkAether:false}).cost);
 player.x=7;Field.tick(field,.5);assert.ok(reading.props.BRIGHTNESS>14);
 assert.ok(checkCellar(progress,reading));assert.equal(checkCellar(progress,reading),false);
 assert.equal(Field.release(field),true);Field.tick(field,.1);assert.equal(reading.props.BRIGHTNESS,12);
 Field.cast(field,light);player.props.AETHER=.07;Field.tick(field,.2);
 assert.equal(player.props.AETHER,0);assert.equal(field.effects.length,0);assert.match(messages.at(-1),/ran out/);
 player.props.AETHER=10;Field.cast(field,light);player.props.HEALTH=0;Field.tick(field,.1);
 assert.equal(field.effects.length,0);assert.match(messages.at(-1),/anchor was lost/);
 assert.equal(restoreProgress(progress).gold,18+townJobRewards.cellar);
});

test('a temporary light learned from Maeron exposes the cask before Elara teaches Hearth Light',()=>{
 const {progress,field}=setup(),player=field.objects.self;
 const cask={id:'cask',name:'Cask',x:6,y:0,z:2,props:{BRIGHTNESS:12}};field.objects.cask=cask;
 know(progress,'LUMA','ORBIS','MIN');
 const castLight=source=>{
  const [light]=prepareCast(progress,field.objects,undefined,{source}).body;
  Field.cast(field,light);Field.tick(field,.02);
 };
 castLight('Luma Orbis');
 assert.equal(checkCellar(progress,cask),false);
 Field.tick(field,8);player.x=4.5;castLight('Luma Min Orbis');
 assert.ok(cask.props.BRIGHTNESS>12&&cask.props.BRIGHTNESS<14);
 assert.equal(checkCellar(progress,cask),false);
 Field.tick(field,8);castLight('Luma Orbis');
 assert.equal(field.effects.some(effect=>effect.upkeep),false);
 assert.equal(checkCellar(progress,cask),true);
 assert.equal(progress.flags.bookCellarLesson,undefined);
 const loaded=restoreProgress(JSON.stringify(progress));
 assert.equal(checkCellar(loaded,cask),false);
 assert.equal(loaded.gold,18+townJobRewards.cellar);
 assert.equal(hearNightBell(loaded),true);
});

test('water flow and Miller’s Turn independently move the shaft, then the restored flow survives reload',()=>{
 for(const route of ['headgate','working']){
  const {progress,field,coals}=setup(),shaft=wheelShaft();
  Object.assign(coals,{shaft});learn(progress,'mill_turn');
  if(route==='headgate')shaft.flow=.86;
  else{
   const [turn]=prepareCast(progress,field.objects,coals.id,{id:'mill_turn'}).body;
   Field.cast(field,turn);
  }
  Field.tick(field,.6);assert.ok(shaft.angle>.4);assert.ok(checkMill(progress,coals));
  assert.equal(checkMill(progress,coals),false);
  const loaded=restoreProgress(progress);assert.equal(loaded.gold,18+townJobRewards.mill);
  assert.ok(wheelShaft(loaded.flags.bookMillRepaired).flow>0);
  const plant={id:'beans',x:3,y:0,z:2,name:'Beans',props:{GROWTH:.12},plant:true};field.objects.beans=plant;
  learn(progress,'garden_growth');const [grow]=prepareCast(progress,field.objects,'beans',{id:'garden_growth'}).body;
  Field.cast(field,grow);assert.ok(plant.props.GROWTH>.6);
 }
});

test('empty pockets allow hearth rest and a refreshed well, with job and night tracking independent',()=>{
 const {progress,field}=setup(),player=field.objects.self;
 progress.gold=4;player.props.AETHER=0;
 assert.match(tradeCharge(progress,player),/10 aether/);assert.equal(progress.gold,0);assert.equal(player.props.AETHER,10);
 assert.match(tradeCharge(progress,player),/crowns/);assert.equal(player.props.AETHER,10);
 assert.match(restAtInn(progress,player,true),/5 crowns/);assert.equal(progress.playTime,0);
 assert.match(drawAether(progress,player,'well'),/Recovered/);assert.match(drawAether(progress,player,'well'),/cold/);
 assert.match(restAtInn(progress,player,false),/hearth/);assert.match(drawAether(progress,player,'well'),/Recovered/);
 assert.equal(hearNightBell(progress),false);assert.equal(finishTownJob(progress,'forge'),true);assert.equal(hearNightBell(progress),true);
 progress.bookTracked='forge';assert.equal(bookObjective(progress).target,'odo');
 progress.bookTracked='night';const loaded=restoreProgress(progress);
 assert.equal(bookObjective(loaded).target,'chaplain');assert.ok(loaded.flags.bookForgeLit);assert.equal(hearNightBell(loaded),false);
});
