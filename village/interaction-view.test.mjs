import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {createAmbience,localSound} from './ambience.mjs';
import {doorwayMarker,enteredBuilding,setupInteriors} from './interiors.mjs';
import {pointerAction,pointerModes,setupPointer,tabThroughPause} from './pointer.mjs';
import {castNotice,setupFieldHud} from './field-hud.mjs';

test('only a short primary click performs the selected action',()=>{
 assert.deepEqual(pointerModes,['select','cast','explore']);
 assert.equal(pointerAction('select',0,0),'select');
 assert.equal(pointerAction('cast',0,1),'cast');
 for(const mode of pointerModes){
  assert.equal(pointerAction(mode,0,6),null);
  assert.equal(pointerAction(mode,2,6),null);
 }
 assert.equal(pointerAction('select',2,0),null);
 assert.equal(pointerAction('cast',2,0),null);
 assert.equal(pointerAction('explore',2,0),null);
 assert.equal(pointerAction('explore',0,0),null);
});

test('the cast notice separates low reserve from targeting errors',()=>{
 const recovery='Draw aether from the standing stone.';
 assert.deepEqual(castNotice({code:'insufficient-aether',required:5,available:0},recovery),{
  title:'Not enough aether',detail:'5 ae needed · 0 ae available. Draw aether from the standing stone.',low:true
 });
 assert.deepEqual(castNotice(Error('Aim at a movable object.'),recovery),{
  title:'Cast failed',detail:'Aim at a movable object.',low:false
 });
});

test('the field input listeners separate pan, selection, cast and interrupted gestures',t=>{
 const oldPointer=globalThis.PointerEvent;globalThis.PointerEvent=Event;
 t.after(()=>{if(oldPointer)globalThis.PointerEvent=oldPointer;else delete globalThis.PointerEvent;});
 const canvas=new EventTarget(),attrs=new Map(),captures=new Set(),pan=[],casts=[];
 const buttons=pointerModes.map(mode=>({dataset:{mode},setAttribute(name,value){attrs.set(mode+name,value);}}));
 const label={textContent:''},reading={hidden:true,querySelector:()=>label};
 const modeToggle={textContent:'',setAttribute(name,value){attrs.set(name,value);}};
 const elements={pointerModes:{dataset:{},querySelectorAll:()=>buttons},pointerModeToggle:modeToggle,pointerReading:reading,selectedReading:{...reading}};
 canvas.setPointerCapture=id=>captures.add(id);
 canvas.hasPointerCapture=id=>captures.has(id);
 canvas.releasePointerCapture=id=>captures.delete(id);
 const doc=new EventTarget();
 Object.assign(doc,{getElementById:id=>elements[id],body:{dataset:{},classList:{add(){},remove(){}}}});
 globalThis.document=doc;globalThis.innerWidth=1000;globalThis.innerHeight=800;
 t.after(()=>{delete globalThis.document;delete globalThis.innerWidth;delete globalThis.innerHeight;});
 const subject={name:'Loose beam',kind:'Object'};
 let enabled=true;
 const turns=[],points=[],wheelMoves=[];
 let unlocks=0;
 const lock=element=>{doc.pointerLockElement=element;doc.dispatchEvent(new Event('pointerlockchange'));};
 canvas.requestPointerLock=()=>lock(canvas);doc.exitPointerLock=()=>lock(null);
 const mouse=setupPointer({canvas,enabled:()=>enabled,point:({clientX,clientY})=>points.push([clientX,clientY]),pick:()=>({entity:subject}),cast:()=>casts.push('cast'),
  pan:(...delta)=>pan.push(delta),look:(...delta)=>turns.push(delta),wheelMove:(...delta)=>wheelMoves.push(delta),onUnlock:()=>unlocks++,recenter(){},redraw(){},focus(){}});
 const send=(type,button,x,y=0)=>canvas.dispatchEvent(Object.assign(new Event(type),{pointerId:1,button,clientX:x,clientY:y}));
 const toggle=(options={})=>mouse.key({key:'q',code:'KeyQ',preventDefault(){},...options});
 assert.equal(modeToggle.textContent,'Q · Select');
 send('pointerdown',0,10);send('pointerup',0,10);
 assert.equal(mouse.selected,subject);assert.equal(casts.length,0);
 assert.equal(toggle(),true);assert.equal(modeToggle.textContent,'Q · Cast');
 assert.equal(toggle({repeat:true}),false);assert.equal(toggle({shiftKey:true}),false);
 send('pointerdown',0,10);send('pointermove',0,12);send('pointerup',0,12);
 assert.deepEqual(casts,['cast']);assert.deepEqual(pan,[]);
 send('pointerdown',0,10);send('pointermove',0,12);send('pointermove',0,20);send('pointermove',0,24);send('pointerup',0,24);
 assert.deepEqual(pan,[[10,0],[4,0]]);assert.equal(casts.length,1);
 send('pointerdown',2,10);send('pointerup',2,10);assert.equal(casts.length,1);
 send('pointerdown',2,10);send('pointermove',2,21);send('pointerup',2,21);
 assert.deepEqual(pan.at(-1),[4,0]);assert.equal(casts.length,1);
 assert.equal(canvas.dispatchEvent(new Event('contextmenu',{cancelable:true})),true);
 send('pointerdown',0,10);toggle();send('pointerup',0,10);
 assert.equal(casts.length,1);assert.equal(mouse.mode,'select');
 modeToggle.onclick();assert.equal(mouse.mode,'cast');
 send('pointerdown',0,10);mouse.suspend();send('pointerup',0,10);
 assert.equal(casts.length,1);assert.equal(captures.size,0);
 enabled=false;assert.equal(toggle(),false);assert.equal(mouse.mode,'cast');enabled=true;
 buttons[2].onclick();send('pointerdown',0,10);send('pointerup',0,10);
 assert.equal(casts.length,1);
 mouse.leaveExplore();assert.equal(mouse.mode,'select');assert.equal(attrs.get('selectaria-pressed'),'true');
 mouse.setFollowView(true);assert.equal(modeToggle.hidden,true);
 canvas.parentElement={};
 assert.equal(mouse.key({key:'ArrowUp',target:canvas.parentElement}),false);
 assert.equal(mouse.locked,true);
 mouse.suspend();
 send('pointermove',0,30,8);send('pointermove',0,35,11);
 assert.deepEqual(turns,[]);assert.deepEqual(points.at(-1),[500,400]);
 send('pointerdown',0,35,11);send('pointerup',0,35,11);assert.equal(casts.length,1);
 assert.equal(mouse.locked,true);
 assert.equal(doc.body.dataset.look,'locked');
 const move=(dx,dy)=>doc.dispatchEvent(Object.assign(new Event('pointermove'),{movementX:dx,movementY:dy}));
 doc.dispatchEvent(Object.assign(new Event('pointerrawupdate'),{movementX:0,movementY:0,getCoalescedEvents:()=>[{movementX:5,movementY:3}]}));
 assert.deepEqual(turns,[[5,3]]);move(5,3);assert.deepEqual(turns,[[5,3]]);
 send('pointerdown',0,15);assert.equal(casts.length,2);
 assert.equal(mouse.key({key:'Alt',preventDefault(){}}),false);
 assert.deepEqual(points.at(-1),[500,400]);
 mouse.suspend(true);enabled=false;
 move(32,4);assert.deepEqual(wheelMoves,[[32,4]]);assert.equal(mouse.locked,true);
 send('pointerdown',0,15);assert.equal(casts.length,2);
 enabled=true;mouse.resume();move(2,3);assert.deepEqual(turns,[[5,3],[2,3]]);
 lock(null);assert.equal(unlocks,1);
 assert.equal(doc.body.dataset.look,'idle');
 canvas.requestPointerLock=()=>{throw Error('Capture refused');};
 send('pointerdown',0,490,400);send('pointerup',0,490,400);
 assert.equal(doc.body.dataset.look,'idle');assert.equal(unlocks,2);
 send('pointermove',0,999,400);move(100,0);
 assert.equal(turns.length,2);assert.equal(casts.length,2);
 canvas.requestPointerLock=()=>{};
 mouse.capture();doc.dispatchEvent(new Event('pointerlockerror'));assert.equal(unlocks,3);
 mouse.capture();mouse.suspend();lock(canvas);assert.equal(mouse.locked,false);
 canvas.requestPointerLock=()=>lock(canvas);
 mouse.capture();assert.equal(mouse.locked,true);assert.equal(casts.length,2);
 send('pointerdown',0,15);assert.equal(casts.length,3);
 mouse.suspend();doc.hasFocus=()=>true;
 canvas.requestPointerLock=()=>{throw Error('Needs a fresh gesture');};
 mouse.restore();assert.equal(unlocks,3);assert.equal(mouse.locked,false);
 canvas.requestPointerLock=()=>lock(canvas);
 canvas.parentElement={};
 assert.equal(mouse.key({key:'Enter',target:canvas.parentElement,preventDefault(){}}),true);
 assert.equal(mouse.locked,true);assert.equal(casts.length,3);
 doc.exitPointerLock=()=>{};
 mouse.suspend();mouse.restore();
 assert.equal(mouse.locked,true);
 lock(null);assert.equal(mouse.locked,true);assert.equal(unlocks,3);
 doc.exitPointerLock=()=>lock(null);
 mouse.setFollowView(false);assert.equal(mouse.mode,'select');
});

test('Tab stays on visible pause controls when moving in either direction',t=>{
 const doc={};
 const control=(visible=true)=>({tabIndex:0,getClientRects:()=>visible?[{}]:[]});
 const pause=control(),tools=control(),hidden=control(false);
 pause.focus=()=>{doc.activeElement=pause;};tools.focus=()=>{doc.activeElement=tools;};
 Object.assign(doc,{activeElement:pause,querySelectorAll:()=>[tools,hidden,pause]});
 globalThis.document=doc;t.after(()=>{delete globalThis.document;});
 const tab=shiftKey=>tabThroughPause({key:'Tab',shiftKey,preventDefault(){}},pause);
 assert.equal(tab(false),true);assert.equal(doc.activeElement,tools);
 assert.equal(tab(true),true);assert.equal(doc.activeElement,pause);
 pause.hidden=true;assert.equal(tab(false),false);
});

test('door guidance routes around the footprint and ends at its real entrance',()=>{
 const building={name:'New house',x:7,z:12,w:8,d:6};
 const behind=doorwayMarker(building,{x:8,z:7});
 assert.ok(behind.x>building.x+building.w/2&&behind.z<9);
 const side=doorwayMarker(building,{x:behind.x,z:12});
 assert.ok(side.z>15&&side.name.endsWith('path'));
 assert.deepEqual(doorwayMarker(building,side),{name:'New house door',x:7,z:15.55,y:-.95});
 assert.deepEqual(doorwayMarker(building,{x:7.75,z:15.05}),doorwayMarker(building,side));
});

test('the compact HUD toggles its controls and shows a low-reserve notice in scenery view',t=>{
 const makeNode=()=>{
  const classes=new Set(),attrs=new Map();
  return {textContent:'',hidden:true,classList:{
   has:name=>classes.has(name),contains:name=>classes.has(name),remove:name=>classes.delete(name),
   toggle(name,on=!classes.has(name)){if(on)classes.add(name);else classes.delete(name);return on;}
  },getAttribute:name=>attrs.get(name),setAttribute:(name,value)=>attrs.set(name,value)};
 };
 const elements=Object.fromEntries(['storyDock','fieldTools','sceneryView','fieldNotice','noticeTitle','feedback','fieldAnnounce','objectiveDetails'].map(id=>[id,makeNode()]));
 const document=new EventTarget();document.body=makeNode();document.getElementById=id=>elements[id];document.querySelector=()=>null;
 globalThis.document=document;
 let focusCount=0;
 const hud=setupFieldHud({focus:()=>focusCount++,recovery:'Draw from the stone.'});
 t.after(()=>{hud.clear();delete globalThis.document;});
 elements.fieldTools.onclick();assert.equal(elements.fieldTools.getAttribute('aria-expanded'),'true');
 const sceneryKey=()=>document.dispatchEvent(Object.assign(new Event('keydown'),{key:'F2'}));
 sceneryKey();assert.equal(focusCount,1);assert.equal(elements.fieldTools.getAttribute('aria-expanded'),'false');
 assert.equal(document.body.classList.contains('scenery-view'),true);
 hud.failed({code:'insufficient-aether',required:5,available:1.5});
 assert.equal(elements.fieldNotice.hidden,false);assert.equal(elements.noticeTitle.textContent,'Not enough aether');
 assert.equal(elements.fieldAnnounce.textContent,'Not enough aether. 5 ae needed · 1.5 ae available. Draw from the stone.');
 assert.equal(document.body.classList.contains('aether-rejected'),true);
 hud.clear();assert.equal(elements.fieldNotice.hidden,true);assert.equal(document.body.classList.contains('aether-rejected'),false);
 sceneryKey();assert.equal(document.body.classList.contains('scenery-view'),false);
});

test('door threshold keeps an open room stable until the traveller clears the boundary',()=>{
 const inn={b:{x:0,z:0,w:8,d:8}},buildings=[inn];
 const at=(z,y=0)=>({x:0,y,z});
 assert.equal(enteredBuilding(buildings,at(4.01),null),null);
 assert.equal(enteredBuilding(buildings,at(3.94),null),null);
 assert.equal(enteredBuilding(buildings,at(3.85),null),inn);
 assert.equal(enteredBuilding(buildings,at(3.85,2),null),null);
 assert.equal(enteredBuilding(buildings,at(4.10,2),inn),inn);
 assert.equal(enteredBuilding(buildings,at(4.21),inn),null);
});

test('the room has its own model and moves live actors back to the street on exit',()=>{
 const street=new T.Scene(),g=new T.Group(),shell=new T.Group(),roomFrame=new T.Group();
 const table=new T.Group(),actor=new T.Group(),resident=new T.Group(),outsider=new T.Group();
 g.position.set(8,0,4);shell.name='exterior';table.name='table';roomFrame.name='walls';
 g.add(shell,table);street.add(g,actor,resident,outsider);
 const building={g,shell,roomFrame},rooms=setupInteriors(street);
 rooms.sync(building,[actor,resident]);
 const copy=rooms.scene.getObjectByName('table');
 assert.ok(copy&&copy!==table);
 assert.equal(rooms.scene.getObjectByName('walls').parent,copy.parent);
 assert.equal(rooms.scene.getObjectByName('exterior'),undefined);
 assert.equal(shell.parent,g);
 assert.equal(actor.parent,rooms.scene);
 assert.equal(outsider.parent,street);
 rooms.sync(null,[]);
 assert.equal(rooms.scene.getObjectByName('table'),undefined);
 assert.equal(actor.parent,street);
 assert.equal(resident.parent,street);
 rooms.sync(building,[actor]);
 assert.equal(rooms.scene.getObjectByName('table'),copy);
});

test('ambient loops start in range, pan, muffle indoors and fade when the source or sound is off',()=>{
 const gainValues=[],panValues=[],started=[];
 const context={state:'running',currentTime:0,sampleRate:8000,
  createBuffer(_channels,length,rate){
   const samples=new Float32Array(length);
   return {duration:length/rate,getChannelData:()=>samples};
  },
  createBufferSource(){return {connect(){},start(){started.push(this);}};},
  createGain(){return {connect(){},gain:{setTargetAtTime(value){gainValues.push(value);}}};},
  createStereoPanner(){return {connect(){},pan:{setTargetAtTime(value){panValues.push(value);}}};}
 };
 const mix=createAmbience(context,{}),water={id:'river',kind:'water',x:0,z:0};
 const here={x:0,z:0},far={x:25,z:0},right={x:-9,z:0};
 const update=(source,listener,inside,active)=>{mix([source],listener,inside,active);context.currentTime+=.1;};
 update(water,far,false,true);
 update(water,here,false,false);
 assert.equal(started.length,0);
 update(water,right,false,true);
 assert.equal(started.length,1);
 assert.ok(started[0].loop&&started[0].buffer.getChannelData(0).some(n=>n!==0));
 assert.equal(gainValues.at(-1),.13);
 assert.equal(panValues.at(-1),.5);
 update(water,right,true,true);
 assert.ok(Math.abs(gainValues.at(-1)-.13*.27)<1e-10);
 update({...water,active:false},right,false,true);
 assert.equal(gainValues.at(-1),0);
 update(water,right,false,false);
 assert.equal(gainValues.at(-1),0);
 assert.equal(localSound(water,far,false).level,0);
});
