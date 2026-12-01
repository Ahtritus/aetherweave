import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../compiler.js';
import '../engine.js';
import '../field.js';
import {awardCrowns,know,prepareCast,saveRecipe} from './adventure.mjs';
import {listAdventureSeeds,openAdventure,saveSelection} from './saves.mjs';

const oldKey='aetherweave.frontier.v2.41';
const fixture=readFileSync(new URL('./fixtures/frontier-v2.json',import.meta.url),'utf8');

function browserStorage(){
 const values=new Map([[oldKey,fixture]]);
 return {get length(){return values.size;},key:index=>[...values.keys()][index]??null,
  getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
}

test('the launcher offers separate campaign seeds and opens old seed links as the prototype',()=>{
 const storage=browserStorage();
 assert.deepEqual(saveSelection(''),{chapter:null,seed:7});
 assert.deepEqual(saveSelection('?seed=41'),{chapter:'frontier',seed:41});
 assert.deepEqual(saveSelection('?chapter=book-one&seed=41'),{chapter:'book-one',seed:41});
 assert.deepEqual(listAdventureSeeds(storage),{'book-one':[],frontier:[41]});
 openAdventure(storage,'book-one',41).write();
 assert.deepEqual(listAdventureSeeds(storage),{'book-one':[41],frontier:[41]});
});

test('prototype migration preserves formulas, remaps, prepared slots, progress and the source save',()=>{
 const storage=browserStorage(),session=openAdventure(storage,'frontier',41),p=session.progress;
 assert.equal(session.migrated,true);
 assert.equal(p.trackedQuest,'guild');
 assert.equal(p.flags.contract,true);
 assert.deepEqual(p.defeated,['wolf_a']);
 assert.deepEqual(p.custom[0],{id:'custom_legacy_lift',name:'Raise the Load',formula:'MOVE TARGET UP',version:1,language:'legacy',profileVersion:1});
 assert.equal(p.slots[0],p.custom[0].id);
 assert.equal(p.bindings.MOVE,'X');
 assert.equal(p.castingKeys[0],'Z');
 assert.equal(p.runes[p.slots[0]],'RZ');
 assert.equal(prepareCast(p,Field.create().objects,'crate',{id:p.slots[0]}).body[0].op,'MOVE');
 session.write();session.write();
 const restored=openAdventure(storage,'frontier',41);
 assert.equal(restored.migrated,false);
 assert.deepEqual(restored.progress,p);
 assert.equal(storage.getItem(oldKey),fixture);
});

test('Book I snapshots keep a versioned recipe and a once-only reward with the chapter checkpoint',()=>{
 const storage=browserStorage(),session=openAdventure(storage,'book-one',41),p=session.progress;
 assert.equal(p.checkpoint,'road');assert.equal(p.mana,10);assert.deepEqual(p.learned,[]);
 know(p,'KETH','TORR','TOV');
 p.slots[1]=saveRecipe(p,'Slide the Beam','Keth Torr Tov',Field.create().objects);
 assert.equal(p.custom[0].language,'aethari');assert.equal(p.custom[0].profileVersion,1);
 p.bridge.repaired=true;p.checkpoint='town';
 assert.equal(awardCrowns(p,'bridge-payment',6),true);
 session.write();session.write();
 const loaded=openAdventure(storage,'book-one',41);
 assert.equal(loaded.progress.checkpoint,'town');
 assert.equal(loaded.progress.slots[1],p.custom[0].id);
 assert.equal(awardCrowns(loaded.progress,'bridge-payment',6),false);
 assert.equal(loaded.progress.gold,24);
 loaded.write();
 assert.equal(openAdventure(storage,'frontier',41).progress.gold,23);
});

test('a stale tab cannot overwrite a newer save and an unreadable snapshot is preserved',()=>{
 const storage=browserStorage(),first=openAdventure(storage,'book-one',41),stale=openAdventure(storage,'book-one',41);
 first.progress.gold=25;first.write();
 assert.throws(()=>stale.write(),/changed in another tab/);
 assert.equal(openAdventure(storage,'book-one',41).progress.gold,25);
 const key='aetherweave.book-one.v3.41';
 storage.setItem(key,'{"version":4}');
 assert.throws(()=>openAdventure(storage,'book-one',41),/could not be read/);
 assert.equal(storage.getItem(key),'{"version":4}');
});
