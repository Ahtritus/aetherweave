import test from 'node:test';
import assert from 'node:assert/strict';
import {finishBridge} from './bridge.mjs';
import {finishOpening,finishTownJob,hearNightBell,releaseObjective} from './book-jobs.mjs';
import {createRun,prepareTownArrival} from './run-session.mjs';

test('a public run starts on the road and carries the same in-memory adventure into town once',()=>{
 const first=createRun(),{progress}=first;
 assert.equal(first.publicRun,true);assert.equal(first.write,undefined);
 assert.equal(progress.chapter,'book-one');assert.equal(progress.checkpoint,'road');
 assert.equal(prepareTownArrival(first,{mana:0,hp:100}),false);
 progress.flags.bridgeHandoff=true;progress.flags.ageOpeningSeen=true;
 progress.words.push('KETH','TORR','TOV');progress.dialogue.push({id:'caravan-note'});
 assert.equal(finishBridge(progress),true);
 const ready={source:'Keth Torr Tov'};
 assert.equal(prepareTownArrival(first,{mana:2,hp:80,ready}),true);
 assert.strictEqual(first.progress,progress);assert.strictEqual(first.ready,ready);
 assert.equal(progress.checkpoint,'town');assert.equal(progress.mana,2);assert.equal(progress.hp,80);
 assert.equal(progress.gold,24);assert.ok(progress.flags.ageOpeningSeen);assert.equal(progress.words.length,3);
 assert.equal(progress.dialogue[0].id,'caravan-note');
 assert.equal(prepareTownArrival(first,{mana:50,hp:100}),false);assert.equal(progress.mana,2);
 const fresh=createRun();
 assert.equal(fresh.progress.checkpoint,'road');assert.equal(fresh.progress.mana,10);
 assert.equal(fresh.progress.flags.ageOpeningSeen,undefined);assert.deepEqual(fresh.progress.words,[]);
 assert.notStrictEqual(fresh.progress,progress);
});

test('each of the three town jobs supports the complete ending without the other jobs',()=>{
 for(const [job,result] of [['forge',/forge is warm/],['cellar',/winter cider/],['mill',/millwheel turns/]]){
  const {progress}=createRun();
  assert.equal(releaseObjective(progress).target,'innkeeper');
  progress.flags.willowVisited=true;
  assert.equal(releaseObjective(progress).title,'Help someone in Alderwick');
  assert.equal(hearNightBell(progress),false);assert.equal(finishOpening(progress),null);
  assert.ok(finishTownJob(progress,job));
  assert.equal(releaseObjective(progress).title,'Rest at the Willow Inn');
  assert.ok(hearNightBell(progress));assert.equal(releaseObjective(progress).target,'chaplain');
  assert.equal(finishOpening(progress),null);
  progress.flags.bookNightWitness=true;
  assert.equal(releaseObjective(progress).title,'Return to Elara');
  assert.match(finishOpening(progress),result);assert.equal(finishOpening(progress),null);
  assert.equal(releaseObjective(progress).title,'Alderwick is yours to explore');
 }
});

test('the local development storage adapter can retry a failed town transition',()=>{
 const run=createRun();run.progress.bridge.repaired=true;
 run.write=()=>{throw Error('local write failed');};
 assert.throws(()=>prepareTownArrival(run,{mana:3,hp:100}),/failed/);
 assert.equal(run.progress.checkpoint,'road');
 let writes=0;run.write=()=>writes++;
 assert.ok(prepareTownArrival(run,{mana:3,hp:100}));assert.equal(writes,1);
});
