import * as T from '../node_modules/three/build/three.module.js';
import {newProgress,learnedRecipes,prepareCast,saveRecipe} from './adventure.mjs';
import {advanceInscription,bridgeBlocked,bridgeSite as site,bridgeWords,drawRoadCharge,observeBridge,reachAlderwick} from './bridge.mjs';
import {buildBridgeScene} from './bridge-scene.mjs';
import {openAdventure,saveSelection} from './saves.mjs';
import {createPresentation} from './presentation.mjs';
import {createSpellEffects} from './effects.mjs';
import {aethariPhrase} from './live-magic.mjs';
import {setupPalette} from './palette.mjs';
import {eventCastingKey} from './casting-keys.mjs';
import {setupQuickWeave} from './quick-weave.mjs';
import {glyphImage} from './glyphs.mjs';
import {walkingInput} from './camera.mjs';
import {blocked,lineBlocked} from './world.mjs';
import {soundscape} from './audio.mjs';
import {setupAgeOpening} from './age-opening.mjs';
import {setupPointer} from './pointer.mjs';

const $=id=>document.getElementById(id);
const {chapter,seed}=saveSelection(location.search);
let session,saveError,leaving=false;
try{session=openAdventure(localStorage,chapter,seed);}catch(error){saveError=error;}
const progress=session?.progress??newProgress(seed,chapter);
document.body.classList.add('bridge-road');
const sound=soundscape($('sound'),$('ageSound'));
const roadSounds=[{id:'road-river',kind:'water',x:0,z:-5.4},{id:'caravan-birds',kind:'birds',x:-5,z:9}];
const view=$('view');
view.setAttribute('aria-label','Forest road and bridge');
const scene=new T.Scene();
scene.background=new T.Color(0x657b74);scene.fog=new T.FogExp2(0x81917e,.009);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}
catch(error){$('loading').querySelector('p').textContent='This adventure needs WebGL 2. Enable hardware acceleration, then reload.';throw error;}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const canvas=renderer.domElement;
view.append(canvas);
const presentation=createPresentation(renderer);
const sun=new T.DirectionalLight(0xffe0ab,2.8);
sun.position.set(-14,23,-12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-17,right:17,top:21,bottom:-21,far:75});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0002;sun.shadow.normalBias=.04;
scene.add(sun,sun.target,new T.HemisphereLight(0xcde5df,0x6a5c45,1.85));
const siteView=buildBridgeScene(scene,seed);
const spellEffects=createSpellEffects(scene);
const field=Field.create(),player=field.objects.self;
Object.assign(player,{x:site.start[0],z:site.start[1],name:'You'});
Object.assign(field,{objects:{self:player,pillar:siteView.pillar,pebble:siteView.pebble,beam:siteView.beam},
 regen:0,bounds:[-7,7,-17,16],emptyAetherMessage:'Not enough aether. Draw aether from the standing stone.'});
player.props.AETHER=progress.mana;player.props.HEALTH=progress.hp;
function collision(x,z,margin,id){
 return bridgeBlocked(x,z,margin,progress.bridge.repaired)||blocked(x,z,siteView.boxes.filter(box=>box.id!==id&&(!progress.bridge.repaired||box.id!=='beam')),margin);
}
field.obstructed=(x,z,o)=>collision(x,z,.13,o.id);
field.lineBlocked=(a,b)=>lineBlocked(a,b,siteView.boxes.filter(box=>!progress.bridge.repaired||box.id!=='beam'));
const handoffPin=document.createElement('span'),gatePin=document.createElement('span'),notice=document.createElement('button');
for(const pin of [handoffPin,gatePin]){pin.className='road-sign';view.append(pin);}
handoffPin.textContent='Crew handoff';gatePin.textContent='Alderwick';
notice.type='button';notice.className='near-pin';notice.hidden=true;view.append(notice);
const camera=new T.OrthographicCamera(-15,15,8,-8,.1,100);
const viewOffset=new T.Vector3(11,22,17),cameraHeading=Math.atan2(-viewOffset.x,-viewOffset.z);
const cameraFocus=new T.Vector3(),pointer=new T.Vector2(),pinPoint=new T.Vector3(),ray=new T.Raycaster(),pressed=new Set();
const roadPan=new T.Vector2();
let zoom=9.8,aiming=true,renderDirty=true,lastFrame=performance.now(),heading=Math.PI,nearby=null,selected=0,castReady=0,equipped=null;
cameraFocus.set(player.x,0,player.z-2);

function say(message){$('feedback').textContent=message;}
function refreshStory(){
 const {inscription,pebbleMoved,repaired}=progress.bridge;
 $('objectiveTitle').textContent=repaired?'Cross to Alderwick':inscription!=='attuned'?'Read the standing stone':pebbleMoved?'Push the loose beam':'Try Push on the pebble';
 $('objectiveHint').textContent=repaired?'Follow the repaired crossing to the town gate.':inscription!=='attuned'?'Halden waits by the wagon. The carved stone stands at the edge of the road.':pebbleMoved?'Stand on the uphill side of the beam and push it toward the marked handoff.':'Prepare Keth Torr Tov in the Grimoire (G). Choose Cast and click the pebble.';
 $('objectiveHint').hidden=false;
}
function refreshVitals(){
 const mana=player.props.AETHER;$('mana').value=mana;$('manaText').textContent=mana.toFixed(1)+' / 50';
 $('health').value=player.props.HEALTH;$('healthText').textContent=player.props.HEALTH+' / 100';
 $('wealth').textContent=progress.gold+' crowns';$('tonics').textContent=(progress.bag.tonic||0)+' tonics';
}
function save(){
 if(leaving)return true;
 progress.mana=player.props.AETHER;progress.hp=player.props.HEALTH;
 try{
  if(saveError)throw saveError;
  session.write();$('saveStatus').textContent='Adventure saved on this device';$('saveStatus').classList.remove('save-error');return true;
 }catch(error){$('saveStatus').textContent=error.message||'Storage unavailable.';$('saveStatus').classList.add('save-error');return false;}
}

function pick(accept=()=>true){
 ray.setFromCamera(pointer,camera);
 const hit=ray.intersectObjects(siteView.pickables.filter(g=>g.visible&&accept(g.userData.entity)),true)[0];
 if(!hit)return null;
 let target=hit.object;
 while(target&&!target.userData.entity)target=target.parent;
 return target?{entity:target.userData.entity}:null;
}
function targetObject(){
 const eligible=e=>e?.props&&e.g.visible;
 const aimed=mouse.over?pick(eligible)?.entity:null,selected=eligible(mouse.selected)?mouse.selected:null;
 return mouse.mode==='select'?selected||aimed:aimed||selected;
}
const prepare=args=>prepareCast(progress,field.objects,targetObject()?.id,{...args,aimProjectiles:true});
const quote=node=>Field.quote(field,node,undefined,{checkAether:false});
function cast(plan){
 if(field.time<castReady)throw Error('Your focus needs a moment before the next cast.');
 if(plan.body.length!==1||plan.body[0].op!=='IMPULSE')throw Error('Use an aimed object working on the road.');
 const message=Field.cast(field,plan.body[0]);
 sound.cue('FORCE');sound.cue('hit');castReady=field.time+.24;
 say(message);refreshVitals();save();renderDirty=true;
}
function activate(){
 const use=equipped?.selection||{id:progress.slots[selected]};
 if(!use.id&&!use.source){say('Prepare a working in the Grimoire (G), then choose its slot.');return;}
 try{cast(prepare(use));weave.remember(use);}catch(error){say(error.message);}
}
function selectSlot(index){
 selected=index;equipped=null;refreshBar();
}
function refreshBar(){
 const bar=$('hotbar');
 const spells=learnedRecipes(progress);
 bar.replaceChildren();
 for(const [i,id] of progress.slots.entries()){
  const recipe=spells.find(r=>r.id===id),button=document.createElement('button'),key=document.createElement('kbd'),name=document.createElement('span');
  key.textContent=progress.castingKeys[i];name.className='spell-name';name.textContent=recipe?.name||'Empty';
  button.style.setProperty('--spell',recipe?.color||'#adbcaa');button.type='button';
  button.classList.toggle('locked',!recipe);button.classList.toggle('equipped',!equipped&&i===selected);button.setAttribute('aria-pressed',String(!equipped&&i===selected));
  button.setAttribute('aria-label',`Slot ${i+1}: ${name.textContent}`);
  if(recipe&&aethariPhrase(recipe.formula))button.append(key,glyphImage('torr'),name);else button.append(key,name);
  button.onclick=()=>{selectSlot(i);if(aiming)view.focus({preventScroll:true});};bar.append(button);
 }
 $('weaveActive').hidden=!equipped;$('weaveActive').textContent=equipped?.selection.source||equipped?.name||'';
}
function resume(){aiming=true;view.focus({preventScroll:true});syncInput();}
function suspend(){aiming=false;pressed.clear();mouse.suspend();mouse.update(()=>true);weave.reset();syncInput();}
function syncInput(){
 const modal=!!document.querySelector('dialog[open]');
 $('reticle').hidden=!aiming||modal;$('resume').hidden=aiming||modal;renderDirty=true;
}
function recoverFocus(){resume();}
const palette=setupPalette({getObjects:()=>field.objects,getTarget:()=>targetObject()?.id,quote,flashReach:()=>0,cast,
 getProgress:()=>progress,getRecipes:()=>learnedRecipes(progress),prepare,save:(name,source,id)=>saveRecipe(progress,name,source,field.objects,id,targetObject()?.id),
 onOpen:suspend,onClose:recoverFocus,onChange:()=>{save();refreshBar();},getRecents:()=>weave.recents()});
const weave=setupQuickWeave({getObjects:()=>field.objects,getProgress:()=>progress,getRecipes:()=>learnedRecipes(progress),prepare,quote,
 equip:candidate=>{equipped=candidate;refreshBar();},onOpen:suspend,onClose:recoverFocus});

const readings={unread:'Three signs are cut into the stone. Follow the marks from left to right.',read:'The wear on the cut edges reveals the reading order.',deciphered:'The whole line asks Force to push the selected object away from its caster.',attuned:'The three words are attuned. You can now put them into a working.'};
function updateInscription(){
 const state=progress.bridge.inscription,list=$('inscriptionWords');list.replaceChildren();
 const visibleNames=state!=='unread',visibleMeaning=state==='deciphered'||state==='attuned';
 for(const id of bridgeWords){
  const word=SpellCompiler.aethariWords[id],item=document.createElement('li'),label=document.createElement('strong'),meaning=document.createElement('small');
  label.textContent=visibleNames?word.spokenName:'Unknown glyph';meaning.textContent=visibleMeaning?word.translation:'';
  item.append(glyphImage(id),label,meaning);list.append(item);
 }
 $('inscriptionReading').textContent=readings[state];$('inscriptionNext').textContent={unread:'Read glyphs',read:'Decipher phrase',deciphered:'Attune words'}[state]||'';
 $('inscriptionNext').hidden=state==='attuned';$('inscriptionGrimoire').hidden=state!=='attuned';
 $('inscriptionCharge').hidden=state!=='attuned'||player.props.AETHER>=10;
}
function openInscription(){
 suspend();updateInscription();$('inscription').showModal();syncInput();
 ($('inscriptionNext').hidden?$('inscriptionGrimoire'):$('inscriptionNext')).focus();
}
$('inscriptionNext').onclick=()=>{
 if(advanceInscription(progress)==='attuned'){
  sound.cue('discovery');say('Keth, Torr and Tov are ready in your Grimoire.');
 }
 updateInscription();refreshStory();save();
 if($('inscriptionNext').hidden)$('inscriptionGrimoire').focus();
};
$('inscriptionGrimoire').onclick=()=>{$('inscription').close('grimoire');palette.glossary();};
$('inscriptionCharge').onclick=()=>{
 if(drawRoadCharge(progress)){
  player.props.AETHER=progress.mana;refreshVitals();updateInscription();save();sound.cue('discovery');
  say('The stone restores your reserve to 10 aether.');$('inscriptionGrimoire').focus();
 }
};
$('inscription').addEventListener('close',()=>{if(!$('glossary').open)recoverFocus();});

const interactions=[
 {label:'Talk to Halden',position:site.halden,run:()=>{
  $('helpHeading').textContent='Halden Mercer';
  $('help').querySelector('p').textContent='We can mend the crossing when that loose beam reaches the two stakes. The old stone bears a working. Read it, practise on the pebble, then try the timber.';
  showRoadDialog('help');
 }},
 {label:'Inspect standing stone',position:site.pillar,run:openInscription},
 {label:'Reset loose beam',position:site.handoff,active:()=>!progress.bridge.repaired&&Math.hypot(siteView.beam.x-site.beam[0],siteView.beam.z-site.beam[1])>.45,run:()=>{
  Object.assign(siteView.beam,{x:site.beam[0],z:site.beam[1],y:0,vx:0,vy:0,vz:0});say('The crew rolls the beam back into position.');
 }},
 {label:'Enter Alderwick',position:site.gate,active:()=>progress.bridge.repaired,run:()=>{
  if(!reachAlderwick(progress))return;
  if(save()){leaving=true;location.reload();}
  else{progress.checkpoint='road';say('The crossing is open. Restore local saves before entering town.');}
 }}
];
function refreshInteraction(){
 nearby=interactions.filter(item=>item.active?.()!==false).map(item=>({item,d:Math.hypot(item.position[0]-player.x,item.position[1]-player.z)}))
  .filter(entry=>entry.d<2.25).sort((a,b)=>a.d-b.d)[0]?.item??null;
 notice.hidden=!nearby||!aiming;
 if(!notice.hidden){notice.textContent='F · '+nearby.label;notice.setAttribute('aria-label',nearby.label);}
}
notice.onclick=()=>nearby?.run();
function showRoadDialog(id){suspend();$(id).showModal();syncInput();}
for(const id of ['book','help'])$(id).addEventListener('close',()=>{if(!$('ageOpening').open)recoverFocus();});
const ageOpening=setupAgeOpening({progress,sound,save,onOpen:suspend,onClose:recoverFocus});
$('readPrologue').textContent='Replay the Age of Embers';
$('readPrologue').onclick=()=>{$('help').close();ageOpening.open({again:true});};
$('helpButton').onclick=()=>{
 $('helpHeading').textContent='Forest road controls';
 $('help').querySelector('p').textContent='Move with WASD. Press F to interact. Hover to read, click in Select to pin, switch to Cast to use magic, or drag in Explore. Backtick switches modes.';
 showRoadDialog('help');
};
for(const id of ['mapButton','radarButton','switchQuest','track','workshop','openWorkshop','startLesson','trackTown','trackRiver','trackGuild','trackSluice','chronicle'])$(id).hidden=true;
for(const node of $('help').querySelectorAll('dl, p:not(:first-of-type)'))node.hidden=true;
$('objectiveHint').hidden=false;$('chapter').textContent='The Whisper Beneath';$('district').textContent='Forest road';
$('resumeAim').onclick=resume;
$('journal').onclick=()=>{
 $('entries').textContent=progress.bridge.inscription==='unread'?'Halden’s caravan is stopped at the broken crossing.':`Forest road · Standing stone\n${readings[progress.bridge.inscription]}${progress.bridge.inscription==='attuned'?'\nKeth Torr Tov · Push the selected object away.':''}`;
 showRoadDialog('book');
};
$('reset').onclick=()=>{$('confirmReset').hidden=false;};
$('confirmReset').onclick=()=>{
 try{if(saveError)throw saveError;session.reset();leaving=true;location.reload();}
 catch(error){say(error.message);}
};

function point(event){
 pointer.set(event.clientX/innerWidth*2-1,1-event.clientY/innerHeight*2);
 $('reticle').style.left=event.clientX+'px';$('reticle').style.top=event.clientY+'px';renderDirty=true;
}
const mouse=setupPointer({canvas,enabled:()=>aiming&&!document.querySelector('dialog[open]'),point,pick,cast:activate,
 focus:()=>view.focus({preventScroll:true}),redraw:()=>{renderDirty=true;},recenter:()=>roadPan.set(0,0),
 pan(dx,dy){
  const metres=2*zoom/innerHeight,forward=walkingInput(cameraHeading,{forward:1}),right=walkingInput(cameraHeading,{strafe:1});
  const vertical=dy*metres*viewOffset.length()/viewOffset.y;
  roadPan.x=T.MathUtils.clamp(roadPan.x-right.x*dx*metres+forward.x*vertical,-12,12);
  roadPan.y=T.MathUtils.clamp(roadPan.y-right.z*dx*metres+forward.z*vertical,-17,17);
 }});
canvas.addEventListener('wheel',event=>{
 event.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(T.MathUtils.clamp(event.deltaY,-200,200)*.0025),5.5,13);resize();
},{passive:false});
function resize(){
 const halfWidth=zoom*innerWidth/innerHeight;
 Object.assign(camera,{top:zoom,bottom:-zoom,left:-halfWidth,right:halfWidth});camera.updateProjectionMatrix();
 presentation.resize(innerWidth,innerHeight);renderDirty=true;
}
addEventListener('resize',resize);
document.addEventListener('keydown',event=>{
 if(document.querySelector('dialog[open]')||event.ctrlKey||event.metaKey||event.altKey)return;
 const key=event.key.toLowerCase();
 if(key==='escape'){suspend();$('resumeAim').focus();return;}
 if(event.repeat)return;
 if(key==='g'){palette.glossary();return;}
 if(key==='k'){palette.open();return;}
 if(key==='j'){$('journal').click();return;}
 if(!aiming)return;
 if(mouse.key(event))return;
 if(key==='home'){roadPan.set(0,0);renderDirty=true;return;}
 if(weave.down(event))return;
 pressed.add(key);
 if(['arrowup','arrowdown','arrowleft','arrowright'].includes(key))event.preventDefault();
 if(key==='f'&&nearby){nearby.run();return;}
 const index=progress.castingKeys.indexOf(eventCastingKey(event));
 if(index>=0&&index<progress.slots.length)selectSlot(index);
 if(index>=progress.slots.length&&mouse.mode!=='explore'){selectSlot(index-progress.slots.length);activate();}
 if(key==='enter'&&event.target===view&&mouse.mode==='cast')activate();
});
document.addEventListener('keyup',event=>{pressed.delete(event.key.toLowerCase());if(aiming)weave.up(event);});
addEventListener('blur',()=>{pressed.clear();mouse.suspend();weave.reset();});
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pressed.clear();save();}});

function pin(node,x,y,z,visible){
 pinPoint.set(x,y,z).project(camera);node.hidden=!visible||Math.abs(pinPoint.x)>.9||Math.abs(pinPoint.y)>.87;
 if(!node.hidden){node.style.left=(pinPoint.x*.5+.5)*100+'%';node.style.top=(.5-pinPoint.y*.5)*100+'%';}
}
function frame(now){
 requestAnimationFrame(frame);
 const dt=aiming&&document.hasFocus()&&!document.hidden?Math.min(.04,(now-lastFrame)/1000):0;
 lastFrame=now;
 let walking=false;
 if(dt){
  const down=(...keys)=>Number(keys.some(key=>pressed.has(key)));
  const input=walkingInput(cameraHeading,{forward:down('w','arrowup')-down('s','arrowdown'),strafe:down('d','arrowright')-down('a','arrowleft')});
  const step=dt*(pressed.has('shift')?6.2:4.25),x=player.x+input.x*step,z=player.z+input.z*step;
  if(!collision(x,player.z,.29,'self'))player.x=x;
  if(!collision(player.x,z,.29,'self'))player.z=z;
  walking=input.moving;
  if(walking)heading=Math.atan2(input.x,input.z);
  Field.tick(field,dt);
  const result=observeBridge(progress,field.objects);
  if(result){say(result);refreshStory();refreshVitals();save();sound.cue('discovery');}
 }
 const showingOpening=$('ageOpening').open;
 sound.update(showingOpening?'prologue':'greywood',!showingOpening&&(!aiming||Math.hypot(player.x-site.pillar[0],player.z-site.pillar[1])<2.25));
 sound.ambient(roadSounds,player,false,!showingOpening);
 if(!dt&&!renderDirty)return;
 refreshInteraction();
 const blend=presentation.reducedMotion||mouse.mode==='explore'?1:dt?1-Math.exp(-9*dt):0;
 cameraFocus.x=T.MathUtils.lerp(cameraFocus.x,player.x*.7+roadPan.x,blend);
 cameraFocus.z=T.MathUtils.lerp(cameraFocus.z,player.z-4.1+roadPan.y,blend);
 camera.position.copy(cameraFocus).add(viewOffset);camera.lookAt(cameraFocus);camera.updateMatrixWorld();scene.updateMatrixWorld(true);
 mouse.update(e=>e.g.visible);
 const target=aiming&&mouse.mode==='cast'?targetObject():null;
 let valid=false;
 if(target&&(equipped||progress.slots[selected])){
  try{valid=!quote(prepare(equipped?.selection||{id:progress.slots[selected]}).body[0]).warning;}catch{}
 }
 $('reticle').classList.toggle('on-target',valid);
 siteView.update({time:field.time,player,camera,heading,walking,repaired:progress.bridge.repaired,beamPending:progress.bridge.pebbleMoved,target,valid});
 pin(handoffPin,...[site.handoff[0],.05,site.handoff[1]],progress.bridge.pebbleMoved&&!progress.bridge.repaired);
 pin(gatePin,site.gate[0],3.07,site.gate[1],true);
 spellEffects.update(field);presentation.render(scene,camera,0,{x:0,z:0},heading);
 renderDirty=false;
}

say(progress.bridge.repaired?'The repaired bridge leads to Alderwick.':progress.bridge.pebbleMoved?'You have practised Push. The crew is waiting for the beam.':'Halden’s caravan has stopped at the river.');
refreshStory();refreshVitals();refreshBar();resize();save();$('loading').hidden=true;resume();
if(!progress.flags.ageOpeningSeen)ageOpening.open();
requestAnimationFrame(frame);
