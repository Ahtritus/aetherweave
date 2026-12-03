import test from 'node:test';
import assert from 'node:assert/strict';
import '../compiler.js';
import '../engine.js';
import '../field.js';
import {know,learnedRecipes,newProgress,prepareCast,restoreProgress,saveRecipe} from './adventure.mjs';
import {createWorkingSet} from './working-set.mjs';
import {weaveCandidate} from './quick-weave.mjs';
import {restoreWheel,setupSpellWheel,wheelEntry} from './spell-wheel.mjs';
import {magnitudeScroll,setupMagnitudeLesson} from './magnitude.mjs';
import {setupAgeOpening} from './age-opening.mjs';

test('Quick Weave creates a temporary named extension and enforces attunement for Greater and Seek',()=>{
 const p=newProgress(7,'book-one'),field=Field.create();know(p,'VAEL','DRAEV','TOV');
 const id=saveRecipe(p,'Fire Bolt','Vael Draev Tov',field.objects);p.slots[1]=id;
 const recipes=()=>learnedRecipes(p),base=recipes()[0];
 const candidate=query=>weaveCandidate(query,recipes());
 const greater=candidate('Fire Bolt + Greater + Greater').selection;
 assert.equal(greater.source,'Vael Ghar Ghar Draev Tov');assert.throws(()=>prepareCast(p,field.objects,'crate',greater),/GHAR/);
 const seek=candidate('Fire Bolt + Seek').selection;
 assert.throws(()=>prepareCast(p,field.objects,'crate',seek),/KYREN/);
 know(p,'GHAR','KYREN');
 const [heavy]=prepareCast(p,field.objects,'crate',{...greater,aimProjectiles:true}).body;
 const [seeking]=prepareCast(p,field.objects,'crate',{...seek,aimProjectiles:true}).body;
 assert.equal(heavy.strength,96);assert.equal(seeking.seek,true);
 assert.ok(Field.quote(field,seeking,{dx:0,dy:0,dz:-1,target:'crate'}).cost>2.52);
 assert.ok(candidate('Fire Bolt + Greater + Lesser').error);
 assert.ok(candidate('Fire Bolt + Seek + Seek').error);
 assert.equal(base.formula,'Vael Draev Tov');assert.equal(p.slots[1],id);
});

test('Seek keeps its original target and bends within normal range as that target moves',()=>{
 const p=newProgress(),field=Field.create(),player=field.objects.self;Object.assign(player,{x:2,z:4});
 know(p,'VAEL','DRAEV','TOV','KYREN');
 const target=field.objects.crate;Object.assign(target,{x:9,z:4,movable:false,projectileTarget:true});
 const [seeking]=prepareCast(p,field.objects,'crate',{source:'Vael Draev Tov Kyren',aimProjectiles:true}).body;
 const charge=player.props.AETHER;
 assert.throws(()=>Field.cast(field,seeking,{dx:1,dy:0,dz:0}),/clear target/);assert.equal(player.props.AETHER,charge);
 Field.cast(field,seeking,{dx:1,dy:0,dz:0,target:'crate'});target.z=5.5;
 const shot=field.shots[0];assert.equal(shot.seekTarget,'crate');
 for(let i=0;i<25;i++)Field.tick(field,.02);
 assert.ok(shot.dz>0);assert.ok(shot.travel<=seeking.reach);assert.equal(field.shots.length,0);
 assert.ok(field.impacts.some(e=>e.resource==='HEAT'&&e.z>4.8));
});

test('named extensions accept notes, plus signs in spell names, and saved Push with an inferred target',()=>{
 const p=newProgress(7,'book-one'),field=Field.create();know(p,'KETH','TORR','TOV','GHAR','VAEL','DRAEV','KYREN');
 const push='Keth Torr # select at release',fire='Vael Draev Tov # dry kindling';
 const pushId=saveRecipe(p,'Push',push,field.objects,undefined,'crate');
 saveRecipe(p,'Flint',fire,field.objects);saveRecipe(p,'Flint + Steel',fire,field.objects);
 const choices=learnedRecipes(p);
 assert.deepEqual(weaveCandidate('Flint + Steel + Seek',choices).selection,{source:'Vael Draev Tov Kyren'});
 assert.deepEqual(weaveCandidate('Push + Ghar',choices).selection,{source:'Keth Ghar Torr Tov'});
 assert.match(weaveCandidate('Push + constructor',choices).error,/Add Greater, Lesser or Seek/);
 assert.deepEqual(weaveCandidate('Flint + Steel',choices).selection,{id:choices.find(recipe=>recipe.name==='Flint + Steel').id});
 assert.throws(()=>prepareCast(p,field.objects,undefined,{id:pushId}),/Add Tov/);
 assert.match(choices.find(recipe=>recipe.id===pushId).formula,/# select at release/);
});

test('Alt scroll walks five tiers at the quoted cost without changing a prepared slot',()=>{
 const p=newProgress(7,'book-one'),field=Field.create();know(p,'KETH','TORR','TOV','MIN','GHAR');
 const id=saveRecipe(p,'Practice Push','Keth Torr Tov',field.objects);p.slots[0]=id;
 const readings=[],costs=[],workings=createWorkingSet(p,()=>learnedRecipes(p));
 const scroll=magnitudeScroll({getWorking:()=>workings.ready,prepare:selection=>prepareCast(p,field.objects,'crate',selection),
  reading:plan=>Field.quote(field,plan.body[0],undefined,{checkAether:false}).cost,apply:workings.adjust,notify:cost=>readings.push(cost)});
 const event=(deltaY,altKey=true)=>({altKey,deltaY,deltaMode:0,timeStamp:50});
 assert.equal(scroll(event(45,false)),false);
 for(const delta of [-60,-60,60,60,60,60]){assert.equal(scroll(event(delta)),true);costs.push(Number(readings.at(-1).split(' · ')[1]));}
 assert.deepEqual(costs,[3,2,3,5,9,17]);assert.equal(workings.ready.slot,0);assert.equal(p.slots[0],id);
 assert.equal(p.custom[0].formula,'Keth Torr Tov');workings.select(0);assert.equal(workings.ready.formula,'Keth Torr Tov');
});

test('wheel loadouts persist both prepared-slot references and library recipes as independent choices',()=>{
 const p=newProgress(7,'book-one'),field=Field.create();know(p,'KETH','TORR','TOV','GHAR');
 const id=saveRecipe(p,'Push','Keth Torr Tov',field.objects),greater=saveRecipe(p,'Heavy Push','Keth Ghar Torr Tov',field.objects);
 p.slots[3]=id;
 p.wheel=restoreWheel({binding:'Backslash',active:1,slow:true,loadouts:[null,{name:'Woodland',entries:[3,greater,'stale-id']}]},learnedRecipes(p));
 const loaded=restoreProgress(p),config=loaded.wheel,refs=config.loadouts[config.active].entries;
 assert.equal(config.binding,'Backslash');assert.equal(config.slow,true);assert.equal(config.loadouts[1].name,'Woodland');
 assert.equal(wheelEntry(refs[0],loaded.slots,learnedRecipes(loaded)).slot,3);
 assert.equal(wheelEntry(refs[1],loaded.slots,learnedRecipes(loaded)).recipe.id,greater);
 assert.equal(refs[2],null);loaded.slots[3]=greater;
 assert.equal(wheelEntry(refs[0],loaded.slots,learnedRecipes(loaded)).recipe.id,greater);
});

function fakeDialog(t,dialogId,ids){
 const nodes={};
 function make(tag='div'){
  const node=new EventTarget();
  Object.assign(node,{tag,children:[],classList:{add(){}},style:{setProperty(){}},dataset:{},setAttribute(){},removeAttribute(){},
   append(...items){for(const item of items)if(typeof item==='object')item.parent=this;this.children.push(...items);},
   replaceChildren(...items){this.children=[];this.append(...items);},add(item){this.append(item);},
   remove(){this.parent.children=this.parent.children.filter(item=>item!==this);},
   querySelectorAll(selector){return this.children.filter(item=>'.'+item.className===selector);},
   focus(){globalThis.document.activeElement=this;this.onfocus?.();},matches(selector){return selector.split(',').includes(this.tag);},
   click(){if(!this.disabled)this.onclick?.();},show(){this.open=true;},showModal(){this.show();},
   close(){this.open=false;this.dispatchEvent(new Event('close'));}});
  return node;
 }
 for(const id of [dialogId,...ids.split(' ')])nodes[id]=make();
 globalThis.document={getElementById:id=>nodes[id],querySelector:()=>nodes[dialogId].open?nodes[dialogId]:null,
  createElement:tag=>make(tag),createElementNS:(_,tag)=>make(tag)};
 globalThis.Option=class {constructor(text,value){Object.assign(this,{text,value});}};
 t.after(()=>{delete globalThis.document;delete globalThis.Option;});
 return nodes;
}

test('the wheel handlers cancel at center and equip through pointer release, click or number without spending',t=>{
 const nodes=fakeDialog(t,'spellWheel','wheelRing wheelCenter wheelLoadout wheelEditor wheelName wheelSlow wheelBinding wheelKey wheelCurrent wheelEntries openWheel wheelEdit');
 const p=newProgress(),recipes=()=>learnedRecipes(p),workings=createWorkingSet(p,recipes),field=Field.create();
 const wheel=setupSpellWheel({getProgress:()=>p,getRecipes:recipes,getReady:()=>workings.ready,equip:(s,slot)=>slot===undefined?workings.equip(s):workings.select(slot),onOpen(){},onClose(){},onChange(){}});
 assert.equal(restoreWheel(null,recipes()).binding,'ShiftQ');
 p.wheel=restoreWheel({binding:'Space'},recipes());
 assert.equal(restoreProgress(p).wheel.binding,'Space');
 const space={code:'Space',preventDefault(){}},entries=()=>nodes.wheelRing.querySelectorAll('.wheel-entry');
 const initial=workings.ready.selection.id,charge=field.objects.self.props.AETHER;
 assert.ok(wheel.down(space));entries()[1].onpointerenter();nodes.wheelCenter.onpointerenter();wheel.up(space);
 assert.equal(nodes.spellWheel.open,false);assert.equal(workings.ready.selection.id,initial);
 assert.ok(wheel.down(space));entries()[1].onpointerenter();wheel.up(space);assert.equal(workings.ready.selection.id,'push');
 p.wheel.slow=true;nodes.openWheel.click();assert.ok(wheel.slowdown);
 entries()[0].click();assert.equal(workings.ready.selection.id,'missile');
 nodes.openWheel.click();nodes.spellWheel.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key:'2'}));
 assert.equal(workings.ready.selection.id,'push');assert.equal(field.objects.self.props.AETHER,charge);
});

test('the held Shift chord cycles distinct working choices and equips on Shift release',t=>{
 const nodes=fakeDialog(t,'spellWheel','wheelRing wheelCenter wheelLoadout wheelEditor wheelName wheelSlow wheelBinding wheelKey wheelCurrent wheelEntries openWheel wheelEdit');
 const p=newProgress(),recipes=()=>learnedRecipes(p),workings=createWorkingSet(p,recipes);
 let captured;
 const wheel=setupSpellWheel({getProgress:()=>p,getRecipes:recipes,getReady:()=>workings.ready,equip:(s,slot)=>workings.select(slot),
  isCaptured:()=>true,onOpen(value){captured=value;},onClose(){},onChange(){}});
 const press=(type,key,props={})=>Object.assign(new Event(type,{cancelable:true}),{key,preventDefault(){},...props});
 const q=press('keydown','Q',{code:'KeyQ',shiftKey:true}),shift=press('keyup','Shift',{code:'ShiftLeft'});
 const highlighted=()=>nodes.wheelRing.querySelectorAll('.wheel-entry').find(button=>button.dataset.highlighted==='true')?.dataset.index;
 assert.ok(wheel.down(q));assert.equal(captured,true);assert.equal(highlighted(),1);
 assert.equal(wheel.up(q),false);assert.equal(workings.ready.selection.id,'missile');
 nodes.spellWheel.dispatchEvent(press('keydown','Q',{code:'KeyQ',shiftKey:true,repeat:true}));
 assert.equal(highlighted(),1);
 nodes.spellWheel.dispatchEvent(press('keydown','Q',{code:'KeyQ',shiftKey:true}));
 assert.equal(highlighted(),0);
 wheel.move(30,-30);assert.equal(highlighted(),1);
 wheel.up(shift);assert.equal(workings.ready.selection.id,'push');
 assert.ok(wheel.down(q));wheel.cancel();assert.equal(wheel.up(shift),false);assert.equal(workings.ready.selection.id,'push');
});

test('the storyboard reader starts manually, pauses on scroll and resets scroll for the next plate',t=>{
 const nodes=fakeDialog(t,'ageOpening','agePrevious ageNext agePause ageScroll agePlate ageTitle agePosition ageCaption ageSkip');
 const progress=newProgress(3,'book-one');let saves=0;
 const opening=setupAgeOpening({progress,sound:{update(){},cue(){},roadWind(){}},save:()=>saves++,onOpen(){},onClose(){}});
 opening.open();assert.equal(nodes.agePause.textContent,'Play slides');assert.equal(nodes.ageScroll.scrollTop,0);
 nodes.agePause.click();nodes.ageScroll.scrollTop=30;nodes.ageScroll.dispatchEvent(new Event('scroll'));
 assert.equal(nodes.agePause.textContent,'Play slides');assert.equal(nodes.ageScroll.scrollTop,30);
 nodes.ageNext.click();assert.equal(nodes.ageScroll.scrollTop,0);assert.equal(nodes.ageTitle.textContent,'Radiance');
 nodes.ageSkip.click();assert.equal(saves,1);assert.ok(progress.flags.ageOpeningSeen);
 opening.open({again:true});nodes.ageSkip.click();assert.equal(saves,1);
});

test('Maeron’s bench controls quote, run, switch scope and pass the selected working to the Grimoire',t=>{
 const nodes=fakeDialog(t,'magnitudeLesson','magnitudeKind magnitudeTier magnitudeReading magnitudeResult magnitudeRig magnitudePhrase magnitudeRun magnitudeCopy magnitudeDemonstration');
 const progress=newProgress(3,'book-one');know(progress,'KETH','TORR','TOV','MIN','GHAR','LUMA','ORBIS');
 const opened=[];
 const show=setupMagnitudeLesson({prepare:(source,objects,target)=>prepareCast(progress,objects,target,{source}),openGrimoire:(...args)=>opened.push(args)});
 nodes.magnitudeKind.value='push';nodes.magnitudeLesson.showModal();show();
 assert.match(nodes.magnitudeDemonstration.textContent,/1\.65 m.*3\.29 m/);
 assert.match(nodes.magnitudeReading.textContent,/5 ae.*12 N/);
 nodes.magnitudeTier.value='4';nodes.magnitudeTier.onchange();nodes.magnitudeRun.click();
 assert.match(nodes.magnitudeResult.textContent,/6\.59 m.*17 ae/);
 nodes.magnitudeKind.value='light';nodes.magnitudeKind.onchange();nodes.magnitudeTier.value='2';nodes.magnitudeTier.onchange();nodes.magnitudeRun.click();
 assert.match(nodes.magnitudeReading.textContent,/90 lm.*4\.8 m radius/);
 assert.match(nodes.magnitudeResult.textContent,/Far glass: 0\.8 extra lux/);
 nodes.magnitudeCopy.click();assert.equal(nodes.magnitudeLesson.open,false);
 assert.deepEqual(opened,[['compose','Luma (Ghar Orbis)']]);assert.equal(progress.mana,10);
});
