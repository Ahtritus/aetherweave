import {mangaEdition,bookInk} from './book-ink.mjs';
import {movePlants} from './stillwater-plants.mjs';
import * as T from '../node_modules/three/build/three.module.js';
import {learnedRecipes,prepareCast,saveRecipe} from './adventure.mjs';
import {advanceInscription,bridgeBlocked,bridgeSite as site,bridgeWords,drawRoadCharge,finishBridge,observeBridge,repairDuration} from './bridge.mjs';
import {buildBridgeScene} from './bridge-scene.mjs';
import {activeRun as run,prepareTownArrival} from './run-session.mjs';
import {createPresentation} from './presentation.mjs';
import {createSpellEffects} from './effects.mjs';
import {aethariPhrase} from './live-magic.mjs';
import {setupGrimoire} from './palette.mjs';
import {setupSpellWheel} from './spell-wheel.mjs';
import {magnitudeScroll} from './magnitude.mjs';
import {eventCastingKey} from './casting-keys.mjs';
import {setupQuickWeave} from './quick-weave.mjs';
import {glyphImage} from './glyphs.mjs';
import {walkingInput} from './camera.mjs';
import {createWalkKeys,createWalkMotor} from './walking.mjs';
import {updateWind} from './vegetation.mjs';
import {createFollowCamera} from './road-camera.mjs';
import {cameraMeshBounds,createCameraSightlines,sceneObjectVisible} from './camera-geometry.mjs';
import {blocked,lineBlocked} from './world.mjs';
import {setupAgeOpening} from './age-opening.mjs';
import {setupPointer,tabThroughPause} from './pointer.mjs';
import {createWorkingSet,inspectWorking,renderReadied,setupPrepared,workingGlyph} from './working-set.mjs';
import {caravanNotes,hasRoadConversation,roadConversation} from './road-story.mjs';
import {recordTopic,renderDialogueLog} from './dialogue.mjs';
import {setupFieldHud} from './field-hud.mjs';
import {createDodge} from './dodge.mjs';

const $=id=>document.getElementById(id);
const {progress,sound}=run,{seed}=progress;
const lifetime=new AbortController(),options={signal:lifetime.signal};
let leaving=false,frameId;
document.body.classList.add('bridge-road');
const roadSounds=[{id:'road-river',kind:'water',x:0,z:-5.4},{id:'caravan-birds',kind:'birds',x:-5,z:9}];
const view=$('view');
view.setAttribute('aria-label','Forest road and bridge');
const fieldHud=setupFieldHud({focus:()=>view.focus({preventScroll:true}),recovery:'Draw aether from the standing stone.',...options});
const scene=new T.Scene();
scene.background=new T.Color(0x657b74);scene.fog=new T.FogExp2(0xa5b5ac,.012);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}
catch(error){$('loading').querySelector('p').textContent='This adventure needs WebGL 2. Enable hardware acceleration, then reload.';throw error;}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const canvas=renderer.domElement;
view.append(canvas);
const presentation=createPresentation(renderer);
const inkEdition=bookInk(renderer);
const sun=new T.DirectionalLight(0xffe0ab,2.8);
sun.position.set(-14,23,-12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-17,right:17,top:21,bottom:-21,far:75});sun.shadow.camera.updateProjectionMatrix();sun.shadow.radius=3.1;sun.shadow.bias=-.0002;sun.shadow.normalBias=.04;
scene.add(sun,sun.target,new T.HemisphereLight(0xcde5df,0x696674,1.85));
const spellEffects=createSpellEffects(scene,{inkFire:mangaEdition});
const siteView=buildBridgeScene(scene,seed,spellEffects.groundWaves);
const field=Field.create(),player=field.objects.self;
Object.assign(player,{x:site.start[0],z:site.start[1],name:'You'});
Object.assign(field,{objects:{self:player,pillar:siteView.pillar,pebble:siteView.pebble,beam:siteView.beam},
 regen:0,bounds:[-7,7,-17,16],emptyAetherMessage:'Not enough aether. Draw aether from the standing stone.'});
player.props.AETHER=progress.mana;player.props.HEALTH=progress.hp;
const beamUnavailable=()=>progress.bridge.repaired||progress.flags.bridgeHandoff;
if(beamUnavailable())siteView.beam.movable=false;
if(progress.flags.bridgeHandoff)Object.assign(siteView.beam,{x:site.handoff[0],z:site.handoff[1]});
function collision(x,z,margin,id){
 return bridgeBlocked(x,z,margin,progress.bridge.repaired)||blocked(x,z,siteView.boxes.filter(box=>box.id!==id&&(!beamUnavailable()||box.id!=='beam')),margin);
}
field.obstructed=(x,z,o)=>collision(x,z,.13,o.id);
field.lineBlocked=(a,b)=>lineBlocked(a,b,siteView.boxes.filter(box=>!beamUnavailable()||box.id!=='beam'));
const handoffPin=document.createElement('span'),gatePin=document.createElement('span'),notice=$('fieldInteract');
for(const pin of [handoffPin,gatePin]){pin.className='road-sign';view.append(pin);}
handoffPin.textContent='Crew handoff';gatePin.textContent='Alderwick';
const interactLabel=notice.querySelector('span');
const angledCamera=new T.OrthographicCamera(-15,15,8,-8,.1,100);
const follow=createFollowCamera([],{aimed:true,sightlines:createCameraSightlines(cameraMeshBounds(scene),{volumes:siteView.canopyBounds})});
let camera=run.followView===false?angledCamera:follow.camera;
const inFollowView=()=>camera===follow.camera;
const cameraButton=document.createElement('button');
cameraButton.type='button';$('sceneryView').before(cameraButton);
function describeCamera(){
 cameraButton.textContent=inFollowView()?'Angled view':'Follow view';
 cameraButton.title='Switch to the '+(inFollowView()?'angled':'third-person')+' camera';
 view.setAttribute('aria-label',inFollowView()?'Follow view of the forest road':'Angled view of the forest road');
}
describeCamera();
const viewOffset=new T.Vector3(11,22,17),cameraHeading=Math.atan2(-viewOffset.x,-viewOffset.z);
const cameraFocus=new T.Vector3(),pointer=new T.Vector2(),pinPoint=new T.Vector3(),ray=new T.Raycaster(),pressed=createWalkKeys();
const roadPan=new T.Vector2();
const walkMotor=createWalkMotor();
const dodge=createDodge(player,walkMotor,spellEffects,sound,()=>presentation.reducedMotion);
const canWalk=(x,z)=>!collision(x,z,.29,'self');
let zoom=9.8,aiming=true,renderDirty=true,lastFrame=performance.now(),heading=Math.PI,nearby=null,castReady=0;
let repairElapsed=0,haldenWalk=0,repairCue=0;
const workings=createWorkingSet(progress,()=>learnedRecipes(progress));
cameraFocus.set(player.x,0,player.z-2);

function say(message){fieldHud.show(message);}
function needsFirstSpell(){return progress.bridge.inscription==='attuned'&&!progress.bridge.pebbleMoved&&!learnedRecipes(progress).length;}
function refreshStory(){
 const {inscription,pebbleMoved,repaired}=progress.bridge;
 const meeting=!progress.flags.caravanMet&&inscription==='unread';
 const compose=needsFirstSpell(),firstCast=inscription==='attuned'&&!pebbleMoved&&!compose;
 $('objectiveTitle').textContent=repaired?'Cross to Alderwick':progress.flags.bridgeHandoff?'The crew takes the timber':meeting?'Meet Halden Mercer':inscription!=='attuned'?'Read the standing stone':compose?'Create your first spell':pebbleMoved?'Move the loose beam':'Try Push on the pebble';
 $('firstSpellAction').hidden=!compose;
 const beamCast=pebbleMoved&&!repaired&&!progress.flags.bridgeHandoff;
 $('firstCastHint').hidden=!firstCast&&!beamCast;
 $('firstCastHint').textContent=beamCast?'Stand within 6 m, on the side away from the stakes. Aim at the beam and cast.':(inFollowView()?'Step onto the road and aim at the pebble. Click or press Enter to cast.':'Step onto the road and click the pebble in Cast mode (Q).')+' Push costs 5 aether.';
 $('objectiveHint').textContent=repaired?'Follow the repaired crossing to the town gate.':progress.flags.bridgeHandoff?'Nessa and Iven are laying the crossing.':meeting?'The caravan master waits beside the wagon.':inscription!=='attuned'?'Follow the road to the carved stone.':pebbleMoved?'Stand uphill of the beam and push it toward the two stakes.':workings.ready?'Aim at the small stone on the road with Push ready.':'In the Grimoire, choose Force, then Push, then Selected object. Inscribe and ready the working.';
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
 try{run.write?.();return true;}
 catch(error){console.warn(error);return false;}
}

function retireRoad(){
 lifetime.abort();cancelAnimationFrame(frameId);mouse.suspend();fieldHud.clear();
 cameraButton.remove();
 spellEffects.dispose();presentation.dispose();renderer.forceContextLoss();renderer.dispose();scene.clear();
}

function pick(accept=()=>true){
 ray.setFromCamera(pointer,camera);
 const hit=ray.intersectObjects(siteView.pickables.filter(g=>g.visible&&accept(g.userData.entity)),true).find(({object})=>sceneObjectVisible(object));
 if(!hit)return null;
 let target=hit.object;
 while(target&&!target.userData.entity)target=target.parent;
 return target?{entity:target.userData.entity}:null;
}
function targetObject(){
 const eligible=e=>e?.props&&e.g.visible&&!(e===siteView.beam&&beamUnavailable());
 const aimed=mouse.over?pick(eligible)?.entity:null,selected=eligible(mouse.selected)?mouse.selected:null;
 return inFollowView()?aimed:aimed||selected;
}
const prepare=(args,target=targetObject()?.id)=>prepareCast(progress,field.objects,target,{...args,aimProjectiles:true});
const quote=node=>Field.quote(field,node,undefined,{checkAether:false});
function cast(plan){
 if(field.time<castReady)throw Error('Your focus needs a moment before the next cast.');
 if(plan.body.length!==1||plan.body[0].op!=='IMPULSE')throw Error('Use an aimed object working on the road.');
 const message=Field.cast(field,plan.body[0]);
 const target=field.objects[plan.body[0].id];
 heading=Math.atan2(target.x-player.x,target.z-player.z);siteView.push(player,target,field.time);
 sound.cue('FORCE');sound.cue('hit',.11);castReady=field.time+.24;
 fieldHud.clear();say(message);refreshVitals();save();renderDirty=true;
}
function activate(){
 const use=workings.ready?.selection;
 if(!use){fieldHud.failed(Error('Ready a working in Prepared (K) or Quick Weave.'));return;}
 try{cast(prepare(use));weave.remember(use);}catch(error){fieldHud.failed(error);}
}
function selectSlot(index){
 if(!workings.select(index))return false;
 refreshBar();return true;
}
function refreshBar(){
 const bar=$('hotbar');
 const spells=learnedRecipes(progress);
 const ready=workings.ready;bar.replaceChildren();
 for(const [i,id] of progress.slots.entries()){
  const recipe=spells.find(r=>r.id===id);if(!recipe)continue;
  const button=document.createElement('button'),key=document.createElement('kbd'),name=document.createElement('span');
  key.textContent=progress.castingKeys[i];name.className='spell-name';name.textContent=recipe.name;
  button.style.setProperty('--spell',recipe.color||'#adbcaa');button.type='button';
  button.classList.toggle('equipped',i===ready?.slot);button.setAttribute('aria-pressed',String(i===ready?.slot));
  button.setAttribute('aria-label',`Slot ${i+1}: ${name.textContent}`);
  if(aethariPhrase(recipe.formula))button.append(key,workingGlyph(recipe.formula),name);else button.append(key,name);
  button.onclick=()=>{selectSlot(i);if(aiming)view.focus({preventScroll:true});};bar.append(button);
 }
 renderReadied($('weaveActive'),ready,progress.castingKeys);$('weaveKey').textContent=progress.quickWeaveKey;
 refreshStory();
}
function resume(){aiming=true;mouse.resume();view.focus({preventScroll:true});syncInput();}
function suspend(keepLook=false){aiming=false;pressed.clear();walkMotor.reset();mouse.suspend(keepLook);mouse.update(()=>true);weave.reset();syncInput();}
function syncInput(){
 const modal=!!document.querySelector('dialog[open]');
 $('reticle').hidden=!aiming||modal;$('resume').hidden=aiming||modal;cameraButton.disabled=modal;renderDirty=true;
}
function recoverFocus(){
 if(document.hidden||!document.hasFocus()||document.querySelector('dialog[open]'))return;
 resume();mouse.restore();
}
function pause(){
 suspend();$('resumeAim').focus({preventScroll:true});
}
function readyWorking(selection,slot){
 if(!(slot===undefined?workings.equip(selection):workings.select(slot)))return false;
 if(!progress.bridge.pebbleMoved&&aethariPhrase(workings.ready.formula)?.toLowerCase()==='keth torr tov')mouse.setCastMode();
 else mouse.leaveExplore();
 refreshBar();return true;
}
const glossary=setupGrimoire({getObjects:()=>field.objects,getTarget:()=>targetObject()?.id,quote,getReady:()=>workings.ready,ready:readyWorking,
 getProgress:()=>progress,getRecipes:()=>learnedRecipes(progress),prepare,save:(name,source,id)=>saveRecipe(progress,name,source,field.objects,id,targetObject()?.id),
 onOpen:suspend,onClose:recoverFocus,onChange:()=>{save();refreshBar();},getRecents:()=>weave.recents(),firstSpell:needsFirstSpell});
 $('firstSpellAction').onclick=()=>glossary('compose');
const prepared=setupPrepared({getProgress:()=>progress,getReady:()=>workings.ready,getPrepared:workings.prepared,ready:readyWorking,onOpen:suspend,onClose:recoverFocus,openLibrary:()=>weave.open(),openGrimoire:glossary});
const weave=setupQuickWeave({getObjects:()=>field.objects,getProgress:()=>progress,getRecipes:()=>learnedRecipes(progress),prepare,quote,
 getReady:()=>workings.ready,equip:readyWorking,onOpen:suspend,onClose:recoverFocus,openPrepared:prepared,openGrimoire:glossary});
const wheel=setupSpellWheel({getProgress:()=>progress,getRecipes:()=>learnedRecipes(progress),getReady:()=>workings.ready,equip:readyWorking,
 onOpen:suspend,onClose:recoverFocus,onChange:save,isCaptured:()=>mouse.locked,signal:lifetime.signal});
const adjustMagnitude=magnitudeScroll({getWorking:()=>workings.ready,prepare,reading:plan=>inspectWorking(plan,field.objects,quote).cost,
 apply:source=>{workings.adjust(source);refreshBar();},notify:message=>{fieldHud.clear();say(message);}});

const readings={unread:'Three signs are cut into the stone. Follow the marks from left to right.',read:'The wear on the cut edges reveals the reading order.',deciphered:'The whole line asks Force to push the selected object away from its caster.',attuned:'The three words are attuned. You can now put them into a working.'};
const impressions={
 unread:'The birds have gone quiet. Close to the stone, you can hear water ticking from the moss between the cuts.',
 read:'Your fingers find a second groove inside the first. Before you can make sense of the marks, you know how each one sounds.',
 deciphered:'You can make out the sense of the line. Your hand is still cold against the stone. Trace the cuts a second time and see if they answer.',
 attuned:'You lift your hand. The cuts are still warm. You can feel what the words would do before you have said them.'
};
function updateInscription(){
 const state=progress.bridge.inscription,list=$('inscriptionWords');list.replaceChildren();
 const visibleNames=state!=='unread',visibleMeaning=state==='deciphered'||state==='attuned';
 for(const id of bridgeWords){
  const word=SpellCompiler.aethariWords[id],item=document.createElement('li'),label=document.createElement('strong'),meaning=document.createElement('small'),stage=document.createElement('span');
  label.textContent=visibleNames?word.spokenName:'Unknown glyph';meaning.textContent=visibleMeaning?word.translation:'';
  item.dataset.glyphState=state;stage.className='glyph-stage';stage.textContent={unread:'Unread',read:'Read',deciphered:'Deciphered',attuned:'Attuned'}[state];
  item.append(glyphImage(id),label,meaning,stage);list.append(item);
 }
 $('inscriptionReading').textContent=readings[state];$('inscriptionImpression').textContent=impressions[state];$('inscriptionReading').parentElement.scrollTop=0;
 $('inscriptionGrimoire').textContent=needsFirstSpell()?'Create your first spell':'Open Grimoire';
 $('inscriptionNext').textContent={unread:'Read glyphs',read:'Decipher phrase',deciphered:'Attune words'}[state]||'';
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
$('inscriptionGrimoire').onclick=()=>{$('inscription').close('grimoire');glossary('compose');};
$('inscriptionCharge').onclick=()=>{
 if(drawRoadCharge(progress)){
  player.props.AETHER=progress.mana;refreshVitals();updateInscription();save();sound.cue('discovery');
  say('The stone restores your reserve to 10 aether.');$('inscriptionGrimoire').focus();
 }
};
$('inscription').addEventListener('close',()=>{if(!$('glossary').open)recoverFocus();});

const roadDialogue=$('roadDialogue');
function talk(actor,topic){
 const {line,choices,reply,prompt}=roadConversation(progress,actor.id,topic),replies=$('roadReplies');
 if(!reply&&!choices.length)return false;
 if(!roadDialogue.open){
  const illustrated=actor.id==='halden'&&!progress.bridge.repaired,portrait=$('roadPortrait');
  roadDialogue.classList.toggle('illustrated',illustrated);
  if(illustrated){
   const plate=new Image(1280,853);plate.src=new URL('./assets/haldens-caravan.webp',import.meta.url).href;
   plate.alt='Halden speaks with a traveller beside the covered wagon, with the broken crossing behind them.';portrait.replaceChildren(plate);
  }else portrait.replaceChildren(actor.rig.portrait);
  $('roadSpeaker').textContent=actor.name;
  showRoadDialog('roadDialogue');
 }
 if(actor.id==='halden'){
  progress.flags.caravanMet=true;
  if(reply==='cargo')progress.flags.caravanCargo=true;
  if(reply==='stone'||reply==='weaver-stone')progress.flags.caravanBell=true;
  if(reply==='repaired'){progress.flags.caravanPaidHeard=true;progress.flags.caravanBell=true;}
 }
 if(reply)recordTopic(progress,actor.id,reply,actor.name,prompt,line);
 $('roadLine').textContent=line;$('roadLine').parentElement.scrollTop=0;replies.replaceChildren();
 for(const [label,next] of choices){
  const button=document.createElement('button');button.type='button';button.textContent=label;
  button.onclick=()=>talk(actor,next);replies.append(button);
 }
 const leave=document.createElement('button');leave.type='button';leave.textContent=choices.length?'Back to the road':'Continue';
 leave.onclick=()=>roadDialogue.close();replies.append(leave);
 replies.firstElementChild.focus();refreshStory();save();
 return true;
}
roadDialogue.addEventListener('close',recoverFocus);
const interactions=[
 ...[siteView.halden,...siteView.crew].map(actor=>({actor,label:'Talk to '+actor.name,run:()=>talk(actor),active:()=>(!progress.flags.bridgeHandoff||actor===siteView.halden)&&hasRoadConversation(progress,actor.id)})),
 {label:'Inspect standing stone',position:site.pillar,run:openInscription},
 {label:'Reset loose beam',position:site.handoff,active:()=>!beamUnavailable()&&Math.hypot(siteView.beam.x-site.beam[0],siteView.beam.z-site.beam[1])>.45,run:()=>{
  Object.assign(siteView.beam,{x:site.beam[0],z:site.beam[1],y:0,vx:0,vy:0,vz:0});say('The crew rolls the beam back into position.');
 }},
 {label:'Enter Alderwick',position:site.gate,active:()=>progress.bridge.repaired,run:()=>{
  if(leaving)return;
  try{
   if(!prepareTownArrival(run,{mana:player.props.AETHER,hp:player.props.HEALTH,ready:workings.ready?.selection}))return;
  }catch(error){console.warn(error);say('The development save could not be written.');return;}
  leaving=true;
  run.enterTown(retireRoad);
 }}
];
function refreshInteraction(){
 const withinReach=interactions.map(item=>({item,d:Math.hypot((item.actor?.x??item.position[0])-player.x,(item.actor?.z??item.position[1])-player.z)}))
  .filter(({item,d})=>d<(item.actor?2.5:2.25)&&item.active?.()!==false).sort((a,b)=>a.d-b.d);
 nearby=withinReach.find(entry=>mouse.selected&&entry.item.actor===mouse.selected)?.item??withinReach[0]?.item??null;
 notice.hidden=!nearby||!aiming;
 if(!notice.hidden)interactLabel.textContent=nearby.label;
}
notice.onclick=()=>nearby?.run();
function showRoadDialog(id){suspend();$(id).showModal();syncInput();}
for(const id of ['book','help'])$(id).addEventListener('close',()=>{if(!$('ageOpening').open)recoverFocus();});
const ageOpening=setupAgeOpening({progress,sound,save,onOpen:suspend,onClose:recoverFocus});
$('readPrologue').textContent='Replay the Age of Embers';
$('readPrologue').onclick=()=>{$('help').close();ageOpening.open({again:true});};
$('helpButton').onclick=()=>{
 $('helpHeading').textContent='Forest road controls';
 $('help').querySelector('p').textContent='Click the scene to look with the mouse. Click again or press Enter to cast at the center. WASD moves, C dodges, and F interacts. Home recenters. Esc pauses or resumes, and Enter restores mouse look if needed. Hold Shift and tap Q to cycle spells, then release Shift to equip.';
 showRoadDialog('help');
};
for(const id of ['mapButton','radarButton','switchQuest','track','workshop','openWorkshop','startLesson','trackTown','trackRiver','trackGuild','trackSluice','chronicle'])$(id).hidden=true;
for(const node of $('help').querySelectorAll('dl, p:not(:first-of-type)'))node.hidden=true;
$('objectiveHint').hidden=false;$('chapter').textContent='The Whisper Beneath';$('district').textContent='Forest road';
$('resumeAim').onclick=()=>{resume();mouse.capture();};
$('journal').onclick=()=>{
 const notes=caravanNotes(progress),state=progress.bridge.inscription;
 if(state!=='unread')notes.push('Standing stone\n'+readings[state]+(state==='attuned'?'\nKeth Torr Tov · Push the selected object away.':''));
 $('entries').textContent=notes.join('\n\n')||'A caravan is stopped at the broken crossing.';
 renderDialogueLog($('dialogueLog'),progress.dialogue);
 showRoadDialog('book');
};
function point(event){
 pointer.set(event.clientX/innerWidth*2-1,1-event.clientY/innerHeight*2);
 $('reticle').style.left=event.clientX+'px';$('reticle').style.top=event.clientY+'px';renderDirty=true;
}
const mouse=setupPointer({canvas,enabled:()=>aiming&&!document.querySelector('dialog[open]'),point,pick,cast:activate,
 focus:()=>view.focus({preventScroll:true}),redraw:()=>{renderDirty=true;describePointer();},recenter:()=>roadPan.set(0,0),
 followView:inFollowView(),look:follow.orbit,
 readCamera:()=>camera.matrixWorld.elements.slice(8,11).map(value=>value.toFixed(3)).join(' '),signal:lifetime.signal,
 wheelMove:wheel.move,onUnlock:()=>{wheel.cancel();pause();},
 pan(dx,dy){
  const metres=2*zoom/innerHeight,forward=walkingInput(cameraHeading,{forward:1}),right=walkingInput(cameraHeading,{strafe:1});
  const vertical=dy*metres*viewOffset.length()/viewOffset.y;
  roadPan.x=T.MathUtils.clamp(roadPan.x-right.x*dx*metres+forward.x*vertical,-12,12);
  roadPan.y=T.MathUtils.clamp(roadPan.y-right.z*dx*metres+forward.z*vertical,-17,17);
 }});
function describePointer(){
 $('interactionHint').textContent=inFollowView()?'Click cast · C dodge · '+$('wheelKey').textContent+' spell wheel':'Q switch click · Drag to pan';
}
describePointer();
cameraButton.onclick=()=>{
 camera=inFollowView()?angledCamera:follow.camera;
 run.followView=inFollowView();describeCamera();
 mouse.setFollowView(inFollowView());mouse.clearTarget();describePointer();refreshStory();resume();
};
canvas.addEventListener('wheel',event=>{
 event.preventDefault();if(aiming&&adjustMagnitude(event))return;
 if(!aiming)return;
 if(inFollowView())return;
 zoom=T.MathUtils.clamp(zoom*Math.exp(T.MathUtils.clamp(event.deltaY,-200,200)*.0025),5.5,13);resize();
},{passive:false});
function resize(){
 const halfWidth=zoom*innerWidth/innerHeight;
 Object.assign(angledCamera,{top:zoom,bottom:-zoom,left:-halfWidth,right:halfWidth});angledCamera.updateProjectionMatrix();
 follow.resize(innerWidth,innerHeight);mouse.resize();
 presentation.resize(innerWidth,innerHeight);renderDirty=true;
}
addEventListener('resize',resize,options);
document.addEventListener('keydown',event=>{
 if(document.querySelector('dialog[open]')||event.ctrlKey||event.metaKey)return;
 if(event.altKey)return;
 const key=event.key.toLowerCase();
 if(event.defaultPrevented||tabThroughPause(event,$('resume'))||event.repeat)return;
 if(key==='escape'){event.preventDefault();if(aiming)pause();else recoverFocus();return;}
 if(key==='f1'){event.preventDefault();$('helpButton').click();return;}
 if(key==='tab'&&aiming&&mouse.locked){
  event.preventDefault();pause();
  $(document.body.classList.contains('scenery-view')?'sceneryView':'fieldTools').focus({preventScroll:true});return;
 }
 if(key==='g'){glossary();return;}
 if(key==='k'){prepared();return;}
 if(key==='j'){$('journal').click();return;}
 if(!aiming)return;
 if(wheel.down(event))return;
 if(mouse.key(event))return;
 if(key==='home'){
  event.preventDefault();if(inFollowView()){follow.recenter();follow.update(player,0,presentation.reducedMotion);}else roadPan.set(0,0);
  renderDirty=true;return;
 }
 if(weave.down(event))return;
 pressed.add(key);
 if(key==='c'){
  event.preventDefault();
  const facing=inFollowView()?follow.heading:heading;
  dodge.start(field.time,walkingInput(inFollowView()?facing:cameraHeading,pressed.sample(0)),facing);
  return;
 }
 if(['arrowup','arrowdown','arrowleft','arrowright'].includes(key))event.preventDefault();
 if(key==='f'&&nearby){nearby.run();return;}
 const index=progress.castingKeys.indexOf(eventCastingKey(event));
 if(index>=0&&index<progress.slots.length)selectSlot(index);
 const canCast=mouse.mode!=='explore'&&(!inFollowView()||mouse.over);
 if(index>=progress.slots.length&&canCast&&selectSlot(index-progress.slots.length))activate();
 if(key==='enter'&&event.target===view&&canCast)activate();
},options);
document.addEventListener('keyup',event=>{pressed.delete(event.key.toLowerCase());if(!wheel.up(event)&&aiming)weave.up(event);},options);
addEventListener('blur',()=>{wheel.cancel();suspend();},options);
if(run.write)addEventListener('pagehide',save,options);
document.addEventListener('visibilitychange',()=>{if(document.hidden){wheel.cancel();suspend();if(run.write)save();}},options);

function pin(node,x,y,z,visible){
 pinPoint.set(x,y,z).project(camera);node.hidden=!visible||Math.abs(pinPoint.z)>1||Math.abs(pinPoint.x)>.9||Math.abs(pinPoint.y)>.87;
 if(!node.hidden){node.style.left=(pinPoint.x*.5+.5)*100+'%';node.style.top=(.5-pinPoint.y*.5)*100+'%';}
}
function advanceRepair(dt){
 const result=observeBridge(progress,field.objects);
 if(result==='practice'){refreshStory();save();}
 if(result==='handoff'){
  Object.assign(siteView.beam,{movable:false,vx:0,vy:0,vz:0});
  say('Nessa: There. Iven, take the far end.');refreshStory();save();
 }
 if(!progress.flags.bridgeHandoff)return;
 repairElapsed+=dt*(presentation.reducedMotion?2:1);
 if([.95,2.6,3.35,4.1,4.8][repairCue]<=repairElapsed){sound.cue('joinery');repairCue++;}
 if(repairElapsed>=repairDuration&&finishBridge(progress)){
  say('The crossing is open. Halden pays you six crowns.');refreshStory();refreshVitals();save();sound.cue('trade');
  talk(siteView.halden);
 }
}
function frame(now){
 frameId=requestAnimationFrame(frame);
 const dt=document.hasFocus()&&!document.hidden?Math.min(.04,(now-lastFrame)/1000)*(wheel.slowdown ? .18 : aiming?1:0):0;
 lastFrame=now;
 let walking=false;
 if(inFollowView())heading=follow.heading;
 if(dt){
  const keys=pressed.sample(dt),{forward}=keys;
  const input=walkingInput(inFollowView()?heading:cameraHeading,keys);
  if(input.moving&&mouse.mode!=='explore')roadPan.set(0,0);
  const backpedalling=inFollowView()&&forward<0;
  const speed=(pressed.has('shift')?6.2:4.25)*(backpedalling?.84:1);
  const dodging=dodge.active;
  walking=(dodging?dodge.step(field.time,dt,canWalk):walkMotor.step(player,input,speed,dt,canWalk))>.001;
  if(walking&&!inFollowView()){
   const direction=dodging?dodge.direction:input;
   heading=Math.atan2(direction.x,direction.z);
  }
  Field.tick(field,dt);
  advanceRepair(dt);
  if(progress.flags.caravanMet||progress.bridge.repaired)haldenWalk=Math.min(3.75,haldenWalk+dt);
 }
 const showingOpening=$('ageOpening').open;
 const nearStone=Math.hypot(player.x-site.pillar[0],player.z-site.pillar[1])<2.25;
 roadSounds[1].active=!nearStone;
 sound.update(showingOpening?'prologue':'greywood',!showingOpening&&(!aiming||nearStone));
 sound.ambient(roadSounds,player,false,!showingOpening);
 if(!dt&&!renderDirty)return;
 refreshInteraction();
 if(inFollowView())follow.update(player,dt,presentation.reducedMotion);
 else{
  const blend=presentation.reducedMotion||mouse.mode==='explore'?1:dt?1-Math.exp(-9*dt):0;
  cameraFocus.x=T.MathUtils.lerp(cameraFocus.x,player.x*.7+roadPan.x,blend);
  const showWork=progress.flags.bridgeHandoff&&mouse.mode!=='explore'&&!presentation.reducedMotion;
  const viewZ=player.z-4.1+roadPan.y;
  cameraFocus.z=T.MathUtils.lerp(cameraFocus.z,showWork?T.MathUtils.lerp(viewZ,-3.5,.52):viewZ,blend);
  camera.position.copy(cameraFocus).add(viewOffset);camera.lookAt(cameraFocus);camera.updateMatrixWorld();
 }
 scene.updateMatrixWorld(true);
 mouse.update(e=>e.g.visible);
 const target=aiming&&mouse.mode==='cast'&&mouse.over&&workings.ready?targetObject():null;
 let valid=false;
 if(target&&workings.ready){
  try{Field.quote(field,prepare(workings.ready.selection,target.id).body[0]);valid=true;}catch{}
 }
 $('reticle').classList.toggle('on-target',valid);
 siteView.update({time:field.time,player,camera,heading,walking,repaired:progress.bridge.repaired,repair:progress.flags.bridgeHandoff?repairElapsed:null,haldenWalk,attuned:progress.bridge.inscription==='attuned',beamPending:progress.bridge.pebbleMoved,target,valid,reduced:presentation.reducedMotion});
 pin(handoffPin,site.handoff[0],.05,site.handoff[1],progress.bridge.pebbleMoved&&!beamUnavailable());
 pin(gatePin,site.gate[0],3.07,site.gate[1],progress.bridge.repaired);
 updateWind(scene,field.time,presentation.reducedMotion);siteView.detail(camera.position,presentation.detail);
 const rush=dodge.draw(field.time,!aiming);
 spellEffects.update(field);movePlants(presentation.reducedMotion?0:field.time);inkEdition.update(scene,camera,field.time);presentation.render(scene,camera,rush,dodge.direction,heading,dt>0?now:undefined,'Forest road',field);
 renderDirty=false;
}

if(progress.bridge.repaired)haldenWalk=3.75;
refreshStory();refreshVitals();refreshBar();resize();save();$('loading').hidden=true;resume();
if(!progress.flags.ageOpeningSeen)ageOpening.open();
frameId=requestAnimationFrame(frame);
