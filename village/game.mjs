import {highRiver,lowerSluice,millrace,tideDial} from './high-river.mjs';
import {beginSluice,cancelSluiceDefense,fillWaterskin,keeperLedger,resolveSluiceBolt,sluiceObjective,sluiceOutcome,sluiceSite,sluiceWarning,startSluiceDefense,stepSluiceDefense} from './sluice.mjs';
import {advanceRiver,reportRiver,tideObjective,guildObjective,trackedQuest,drawAether,restAtInn,waitAtInnUntilNight} from './adventure.mjs';
import {dressSquare} from './square.mjs';
import {actorSprite} from './sprites.mjs';
import {bakery,buyBread,market,tradeCharge,villageClock,insureCart,checkMedicineDeadline} from './adventure.mjs';
import * as T from '../node_modules/three/build/three.module.js';
import {box,round,tube,terrain,meadowGrass,instanceScenery,paintedMaterial} from './art.mjs';
import {blocked,lineBlocked,random} from './world.mjs';
import {townLayout,residents,buildTown,creature,forest} from './town.mjs';
import {recipes,itemNames,enemies,learnedRecipes,know,learn,prepareCast,saveRecipe,collectLoot,guild,apothecary,familyQuest,buyPint,sellParts,objective,spawnEnemy,stepEnemies,engagedEnemy} from './adventure.mjs';
import {setupGrimoire} from './palette.mjs';
import {eyeHeight,walkingInput} from './camera.mjs';
import {createWalkKeys,createWalkMotor} from './walking.mjs';
import {updateWind} from './vegetation.mjs';
import {createFirstPersonCamera,createFollowCamera} from './road-camera.mjs';
import {cameraMeshBounds,createCameraSightlines,sceneObjectVisible,streetCorridor} from './camera-geometry.mjs';
import {createSpellEffects} from './effects.mjs';
import {createRegion,worldHalf} from './region.mjs';
import {createPresentation,daylightAt,exteriorLight} from './presentation.mjs';
import {outlyingPlaces,openSealInquiry,sealDecision,townChronicle,townObjective,wardStories} from './town-story.mjs';
import {streetAnimal,waterfront} from './ward-art.mjs';
import {advanceProgram,aethariPhrase,startProgram} from './live-magic.mjs';
import {eventCastingKey,slotCount} from './casting-keys.mjs';
import {setupQuickWeave} from './quick-weave.mjs';
import {setupWorkshop,vesselProps,vessels,workshopWords} from './spell-workshop.mjs';
import {activeRun as run} from './run-session.mjs';
import {bookGate,bookLandmarks,bookResidents,bookWaystone,bookWorkPoints,dressBookApproaches} from './book-town.mjs';
import {setupAgeOpening} from './age-opening.mjs';
import {setupPointer} from './pointer.mjs';
import {doorwayMarker,enteredBuilding,insideFootprint,setupInteriors} from './interiors.mjs';
import {chimneySmoke} from './chimney-smoke.mjs';
import {paintMapBase} from './map-art.mjs';
import {createWorkingSet,inspectWorking,renderReadied,setupPrepared,workingGlyph} from './working-set.mjs';
import {caravanNotes} from './road-story.mjs';
import {setupFieldHud} from './field-hud.mjs';
import {heardTopic,recordTopic,renderDialogueLog,unheardActions} from './dialogue.mjs';
import {magnitudeScroll,setupMagnitudeLesson} from './magnitude.mjs';
import {bookObjective,bookTrackLabels,bookTracks,cellarMarkVisible,checkCellar,checkForge,checkMill,combustible,finishOpening,hearNightBell,releaseObjective,townJobReport,townJobRewards,wheelShaft} from './book-jobs.mjs';
import {setupSpellWheel} from './spell-wheel.mjs';
import {canAttuneSteam,recordSteamProof,steamBoiler,steamPhrase,steamReading} from './steam.mjs';
import {canAttuneResearch,newTrial,recordResearchApplication,recordResearchProof,research,researchFlag,trialReading} from './research.mjs';
import {drawResearchUse,drawTrial} from './research-art.mjs';
const $=id=>document.getElementById(id),{progress,publicRun,sound}=run,{seed,chapter}=progress;
const bookOne=chapter==='book-one';
const releasedActions=new Set([...Object.keys(bookResidents),'ivo','outfitter','well','book_waystone','forge_coals','forge_kindling','forge_boiler','shrine_lens','cellar_hatch','cellar_cask','cellar_steps','wayfarers_tablet','book_mill_axle','book_mill_headgate','book_beans',...Object.values(research).flatMap(trial=>[trial.station,trial.application])]);
const fieldHud=setupFieldHud({focus:()=>$('view').focus({preventScroll:true}),recovery:bookOne?'Draw aether from the village well.':'Draw from the well, buy a cell from Ivo, or rest at the inn.'});
const field=Field.create(),objects=field.objects,player=objects.self;
const walkMotor=createWalkMotor();
player.name='You';
Object.assign(player,bookOne?bookGate:{x:0,z:8},{combat:true,faction:'player',invulnerable:0});player.props.HEALTH=progress.hp;player.props.AETHER=progress.mana;
field.water=progress.wardWater;field.castHeight=eyeHeight;
field.bounds=[-worldHalf,worldHalf,-worldHalf,worldHalf];field.regen=0;field.emptyAetherMessage="Not enough aether. Draw from the well, buy a cell from Ivo, or rest at the inn.";
const buildings=townLayout(progress.seed,{book:bookOne}),rng=random(progress.seed+42),scene=new T.Scene();scene.background=new T.Color(0x253f42);scene.fog=new T.FogExp2(0x405043,.013);
let renderer,needsRender=true;try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(error){$('loading').querySelector('p').textContent='This adventure needs WebGL 2. Enable hardware acceleration, then reload.';throw error;}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;$('view').append(renderer.domElement);
const presentation=createPresentation(renderer);
const skyFill=new T.HemisphereLight(0xc4d9ee,0x746949,1);
const sun=new T.DirectionalLight(0xffdfb3,2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-31,right:31,top:31,bottom:-31,far:150});sun.shadow.camera.updateProjectionMatrix();sun.shadow.radius=3.5;sun.shadow.normalBias=.04;scene.add(sun,sun.target,skyFill);terrain(scene,rng);
const boxes=[],registry=[],pickables=[],visuals=new Map(),npcVisuals=[];
const cellarSite={id:'book_cellar',name:'Willow Inn cellar',x:0,z:-115,w:8,d:7};
let inCellar=false;
const barrier=(x,z,w,d,id)=>boxes.push({x,z,w,d,id});
const outsideRelease=(x,z,r)=>publicRun&&(x<-(44-r)||x>82-r||Math.abs(z)>44-r||(x>46&&Math.abs(z)>21-r));
const obstacle=(x,z,r=.32,id)=>inCellar?(!insideFootprint(cellarSite,{x,z},-r)||blocked(x,z,cellarObstacles,r)):outsideRelease(x,z,r)||Math.abs(x)>worldHalf-r||Math.abs(z)>worldHalf-r||region.blocked(x,z,r)||(Math.abs(x)<180&&Math.abs(z)<140&&blocked(x,z,id?boxes.filter(b=>b.id!==id):boxes,r));
field.obstructed=(x,z,o)=>obstacle(x,z,.23,o.id);field.shotBlocked=(x,z)=>obstacle(x,z,.08);
field.lineBlocked=(a,b)=>lineBlocked(a,b,boxes);
const {shells}=buildTown(scene,buildings,barrier,{book:bookOne});
const grove=forest(scene,progress.seed,barrier,enemies);
if(publicRun){
 for(const [x,z,w,d] of [[-43.4,0,1,11],[0,43.4,11,1],[81.35,0,1,8]]){
  box(scene,0x615647,x,1.12,z,w,.16,d);
  box(scene,0x756650,x,.56,z,w,.18,d);
  const horizontal=w>d;
  for(let offset=-3;offset<=3;offset+=1.5)box(scene,0x615647,x+(horizontal?offset:0),.75,z+(horizontal?0:offset),.18,1.5,.18);
  barrier(x,z,w,d);
 }
}
const smoke=chimneySmoke(scene,shells.filter(({b})=>['inn','tavern','bakery','smith'].includes(b.id)).map(({b,chimney})=>({...chimney,active:()=>b.id!=='smith'||!bookOne||!!progress.flags.bookForgeLit})));
const millSite=buildings.find(b=>b.id==='mill')??{x:2,z:3};
const smithSite=buildings.find(b=>b.id==='smith');
const innSite=buildings.find(b=>b.id==='inn');
const workPoints=bookOne?bookWorkPoints(smithSite,millSite):null;
const clearPaths=bookOne?dressBookApproaches(scene,{inn:innSite,smith:smithSite,mill:millSite,temple:buildings.find(b=>b.id==='temple')}):[];
const townSounds=[{id:'mill-water',kind:'water',x:millSite.x+2,z:millSite.z},{id:'mill-axle',kind:'mill',x:millSite.x,z:millSite.z},
 {id:'quay-water',kind:'water',x:-59,z:0},{id:'bird-grove',kind:'birds',x:11,z:10},
 {id:'yard-dog',kind:'dog',x:35,z:21},{id:'forge-hammer',kind:'work',x:smithSite.x,z:smithSite.z},
 {id:'wheelwright',kind:'work',x:8,z:4}];
const arrivingSign=bookOne?bookWaystone(scene,barrier):null;
const animateCanal=waterfront(scene,barrier);
instanceScenery(scene);
const animateSluice=lowerSluice(scene);
const {cart,restock}=dressSquare(scene,barrier,seed,{keepMillSiteClear:bookOne});
// Cache fixed geometry for checking visibility under the cursor.
const staticBlockers=cameraMeshBounds(scene).filter(({mesh})=>{
 for(let parent=mesh;parent;parent=parent.parent)if(parent===cart)return false;
 return true;
});
const region=createRegion(scene,seed);
const exteriorSightlines=createCameraSightlines(staticBlockers,{volumes:grove.canopyBounds,generatedBounds:()=>region.cameraBounds});
const labels=document.createElement('div');labels.id='signs';$('view').append(labels);
const exitPin=document.createElement('span');exitPin.className='room-exit';exitPin.textContent='Door to the street';exitPin.hidden=true;$('view').append(exitPin);
const cellarPin=document.createElement('span');cellarPin.className='room-cue';cellarPin.textContent='Cider cask';cellarPin.hidden=true;$('view').append(cellarPin);
function label(text,kind='building-sign'){const e=document.createElement('button');e.className=kind;e.textContent=text;labels.append(e);return e;}
const questPin=label('Your destination','quest-pin'),nearPin=document.createElement('button');
nearPin.type='button';nearPin.onclick=()=>interact();
nearPin.className='near-pin';nearPin.hidden=true;$('view').append(nearPin);
const interactKey=document.createElement('kbd'),interactLabel=document.createElement('span');
interactKey.textContent='F';nearPin.append(interactKey,interactLabel);
function group(x,z){const g=new T.Group();g.position.set(x,0,z);scene.add(g);return g;}
function register(e,g){
 if(publicRun&&e.actions&&!releasedActions.has(e.id)&&e.kind!=='Animal'){
  delete e.actions;
  e.description='';
 }
 if(g){e.g=g;g.userData.entity=e;pickables.push(g);}
 registry.push(e);return e;
}
const distance=e=>Math.hypot(e.x-player.x,e.z-player.z);
let conversation=null,nearby=null,castReady=0,pending=null,timedWorking=null,runeInput=null,dodgeTime=0,dodgeReady=0,dodgeVector={x:0,z:-1},heading=Math.PI;
let dodgeStarted=-Infinity,dodgeDistance=0;
const dodgeFrom=new T.Vector3(),dodgeTo=new T.Vector3();
const pressed=createWalkKeys();
function say(text){fieldHud.show(text);}
function save(){
 progress.hp=player.props.HEALTH;progress.mana=player.props.AETHER;progress.wardWater=field.water;
 for(const {id} of vessels)progress.vessels[id]=objects[id].props.VOLUME;
 try{run.write?.();}catch(error){console.warn(error);}
}
function updateAfterAction(message){
 needsRender=true;save();refreshHUD();
 if(conversation){conversation.result=message;showPanel();}
 else if(message)say(message);
}
function finishJobReading(job,message){
 if(job==='mill')clearJobTracking(job);
 else if(publicRun&&(!progress.bookTracked||progress.bookTracked==='arrival'))trackTownJob(job);
 updateAfterAction(message);
}
function trackTownJob(job){progress.bookTracked=job;waypoint=null;routes.value='';}
function researchTopics(key,parentIndex){
 const trial=research[key],word=trial.words[parentIndex],clue=researchFlag(trial,'clue');
 return [
  ...(!progress.flags[clue]?[[`Ask about the ${trial.name.toLowerCase()}`,()=>{
   progress.flags[clue]=true;trackTownJob(key);return trial.clue;
  },`${key}-clue`]]:[]),
  ...(progress.flags[clue]&&!progress.words.includes(word)?[[`Learn ${trial.parentNames[parentIndex]}`,()=>{
   know(progress,word,'DRAEV','TOV');
   return `${SpellCompiler.aethariWords[word.toLowerCase()].spokenName} means ${trial.parentNames[parentIndex]}. Use Launch and Selected object to send it into the ${trial.name.toLowerCase()}.`;
  },`${key}-parent`]]:[])
 ];
}
function clearJobTracking(job){if(publicRun&&progress.bookTracked===job)trackTownJob('arrival');}
function purchase(cost,action){if(progress.gold<cost)return 'You need '+cost+' crowns.';const result=action();if(result===false)return 'You do not need that right now.';progress.gold-=cost;return result;}
function heal(amount){if(player.props.HEALTH>=100)return false;player.props.HEALTH=Math.min(100,player.props.HEALTH+amount);return 'Recovered '+amount+' vitality.';}
function buyTonic(){return purchase(market(progress).tonic,()=>{progress.bag.tonic=(progress.bag.tonic||0)+1;return 'Bought a healing tonic. Press R to drink it.';});}
function useTonic(){if(!(progress.bag.tonic>0))return say('No tonics left. Ada and Fen sell them in town.');if(player.props.HEALTH>=100)return say('Your vitality is already full.');progress.bag.tonic--;player.props.HEALTH=Math.min(100,player.props.HEALTH+45);updateAfterAction('Drank a tonic · restored 45 vitality.');}
function restAtWillow(paid){
 const before=progress.playTime,text=restAtInn(progress,player,paid);
 return progress.playTime!==before&&hearNightBell(progress)?text+' In the night you heard three strikes. A breath later the same three sounded again.':text;
}
function offerBookTrade(sell){
 const quote=market(progress),dialog=$('bookTrade');
 closeConversation();
 $('bookTradeQuote').textContent=(sell?'Sell a charged cell for 1 crown.':`Buy a sealed cell for ${quote.price} crowns. ${quote.lots} in stock.`)+` Each cell holds 10 aether. You have ${progress.gold} crowns and ${player.props.AETHER.toFixed(1)} aether.`;
 $('bookTradeConfirm').onclick=()=>{
  if(!dialog.open)return;
  const before=progress.gold,result=tradeCharge(progress,player,sell);dialog.close();updateAfterAction(result);if(before!==progress.gold)sound.cue('trade');
 };
 openDialog('bookTrade');
 return sell?'Ivo takes an empty cell from the rack.':'Ivo shows you the sealed cells.';
}
function freightReport(){
 const b=bakery(progress);
 return 'Eastfield: '+b.grain+' sacks ready. Kit: '+b.cargo+' aboard. Bakehouse: '+b.flour+' batches to bake, '+b.loaves+' loaves on the shelf.';
}
const freightStops=[[20,36,-17],[33,37,0],[48,12,0],[51,10,-2],[57,3,-2],[60,1,0],[74,-37,0],[86,-37,21],[90,-30,21]];
function carrierPosition(time){
 const phase=time%160,t=phase<=90?phase:180-phase;
 for(let i=1;i<freightStops.length;i++){
  const [start,x,z]=freightStops[i-1],[end,nx,nz]=freightStops[i];
  if(t<=end){const f=Math.max(0,(t-start)/(end-start));return {x:x+(nx-x)*f,z:z+(nz-z)*f};}
 }
 return {x:-30,z:21};
}
function millerActions(){
 const {flags}=progress;
 if(!flags.riverReturned)return [['Ask about the wheel',()=>flags.millAwake?'Anwen: The brass eye woke up, but the race still runs dry. The tower keeper shut the far sluice ages ago.':'Anwen: Set a lantern by the glass eye. The older millers swore it could still catch a light.',flags.millAwake?'wheel-awake':'wheel-idle']];
 if(!flags.riverHome)return [['Tell Anwen what was under the stone',()=>reportRiver(progress),'report-stone']];
 if(!flags.sluiceStarted)return [['Ask Anwen about the black roots',()=>{
  const message=beginSluice(progress);
  know(progress,'WARD','WATER');learn(progress,'ward');fillWaterskin(field);
  const empty=progress.slots.findIndex(id=>!id||(!id.startsWith('custom_')&&!progress.learned.includes(id)));
  if(empty>=0)progress.slots[empty]='ward';
  waypoint=null;routes.value='';
  return message+(empty>=0?' Water Wall is prepared in slot '+(empty+1)+'.':' Prepare Water Wall in G.');
 },'black-roots']];
 const refill=['Fill the waterskin',()=>fillWaterskin(field)];
 if(progress.sluiceOutcome)return [['Ask about the lower cut',()=>progress.sluiceOutcome==='open'?'Anwen: The lower channel is running and we’ve put a watch on the grate. My grandmother’s ledger stays here, where the next keeper can find it.':'Anwen: The lower gate is pinned shut. My grandmother’s ledger stays here. Who knows what we’ll learn if we leave the roots in the quiet?','lower-cut'],refill];
 if(flags.sluiceSecured)return [
  ['Read the keeper’s ledger',()=>keeperLedger,'keeper-ledger'],
  ['Open the lower cut and post a watch',()=>sluiceOutcome(progress,'open')],
  ['Seal the lower cut and study the roots',()=>sluiceOutcome(progress,'sealed')],
  refill
 ];
 return [['Ask how to hold the windlass',()=> 'Anwen: Equip Water Wall and press Q for Cast. Line up the blue outline with the bronze seam and cast when you see the first bolt. In G, try 5 seconds to give yourself time to cast as soon as a vent lights.','windlass'],refill];
}
function millerGreeting(original){
 if(progress.sluiceOutcome==='open')return 'I heard the lower cut take water this morning. The watch is at the grate.';
 if(progress.sluiceOutcome==='sealed')return 'I put a brass seal on the lower gate. My grandmother would know what it means.';
 if(progress.flags.sluiceSecured)return 'Is that the ledger? I’d know my grandmother’s stitching anywhere.';
 if(progress.flags.sluiceStarted)return 'The wall should hold if you set it across the bronze seam. There’s a catch basin by the windlass.';
 if(progress.flags.riverReturned)return 'Listen to the wheel. That’s the sound my grandmother described.';
 return original;
}
const npcActions={
 sage:()=>[
  ['Study words of power',()=>{
   const fresh=know(progress,'PROJECT','AETHER','THEN','MOVE','UP','DOWN','TOWARD','AWAY','FROM');
   learn(progress,'lift');progress.flags.sage=true;
   return (fresh.length?'Learned '+fresh.join(', ')+' and Lift. ':'')+'Elowen: Prepare Lift in G before you leave. At the tower, point at the blue stone and cast to raise it a metre. If your aether is low, draw from the well before heading east.';
  },'words-of-power'],
  ['Learn Push',()=>{
   learn(progress,'bridge_push');
   return 'Elowen teaches you Push. Prepare it in the Grimoire (G), then aim at the loose crate beside the square.';
  },'learn-push'],
  ['Read the bridge inscription',()=>{
   const {wordIds}=SpellCompiler.normalizeAethari(recipes.bridge_push.formula);
   know(progress,...wordIds.map(id=>id.toUpperCase()));
   return 'Keth means Force, Torr means Push, and Tov selects an object. Put the three words together in the Grimoire to write your own Push.';
  },'bridge-inscription'],
  ['Ask about sporewisps',()=> 'Elowen: A sporewisp bares its eye before it shoots. A lamp won’t bother it, but a bright, brief flash from the front will break its aim. The keeper left a note by the tower road.','sporewisps'],
  ...(progress.learned.includes('lift')?[['Study the word HEAT',()=>{
   const [fresh]=know(progress,'HEAT');
   return (fresh?'Learned HEAT. ':'')+'Elowen: In your grimoire, try PROJECT HEAT AT TARGET WITH 24 J FOR 0.22 s WITHIN 24 m. Use THEN to fire again. Three hits should bring down a dry sporewisp.';
  },'learn-heat']]:[]),
  ['Ask why the river hangs',()=> 'Elowen rubs green grit between her fingers. “When the valley floor split, the water took its bed with it. We call the pull between the halves aether. A word gives it a direction. A spell spends the pull you have gathered.”','high-river']
 ],
 miller:millerActions,
 sera:()=>[['Discuss guild contract',()=>guild(progress)],...(market(progress).tonic>4?[['Hire the cart an escort · 6 crowns',()=>insureCart(progress)]]:[]),['Sell spare monster parts',()=>sellParts(progress)]],
 ada:()=>[['Ask about the sporecap',()=>apothecary(progress)],['Buy tonic · '+market(progress).tonic+' crowns',buyTonic]],
 orin:()=>[[progress.flags.pint?'Talk about Ember Dart':'Buy Orin a pint · 3 crowns',()=>buyPint(progress),progress.flags.pint?'ember-dart':null]],
 marta:()=>[['Buy hot stew · 3 crowns',()=>purchase(3,()=>heal(35))],['The river rhyme',()=> 'Marta sets a cup upside down. “Rain went up and the fish went too. Little white trout in a sky of blue.” My gran sang that when the mill went dry. She still salted the nets every spring.','river-rhyme'],['Ask about Orin',()=> 'Marta: He is at the other end of the counter. Three crowns buys him a pint and you a spell.','orin']],
 odo:()=>[[progress.flags.armour?'Inspect reinforced coat':'Reinforce coat · 10 crowns',()=>progress.flags.armour?'Odo: That coat takes twenty percent off a beast’s blow.':purchase(10,()=>{progress.flags.armour=true;return 'Coat reinforced · incoming damage reduced by 20%.';})]],
 goldsmith:()=>[[progress.flags.focus?'Inspect silver focus':'Buy silver focus · 12 crowns',()=>progress.flags.focus?'Ysabet: Your focus draws five extra aether from a charged stone.':purchase(12,()=>{progress.flags.focus=true;return 'Silver focus fitted · draw five extra aether at a charged stone.';})]],
 innkeeper:()=>[['Rent a bed until 08:00 · '+(progress.flags.missedCart?8:5)+' crowns',()=>restAtInn(progress,player,true)],['Sleep by the hearth until 08:00',()=>restAtInn(progress,player,false)]],
 outfitter:()=>[['Buy tonic · '+market(progress).tonic+' crowns',buyTonic]],elin:()=>[['Buy fresh bread · 2 crowns',()=>buyBread(progress,player)],['Check the bakery shelves',freightReport]],
 bram:()=>[['Ask about grandmother’s stone',()=>familyQuest(progress)]],
 carrier:()=>[['Check the freight manifest',freightReport]],
 farmer:()=>[['Inspect the grain harvest',freightReport],['Buy meadow herbs · 2 crowns',()=>purchase(2,()=>{progress.bag.herbs=(progress.bag.herbs||0)+1;return 'Bought one bundle of meadow herbs.';})]],
 ivo:()=>[['Buy 10 aether · '+market(progress).price+' crowns ('+market(progress).lots+' cells left)',()=>tradeCharge(progress,player)],['Sell 10 aether · 1 crown',()=>tradeCharge(progress,player,true)],['Sell spare herbs',()=>{const spare=Math.max(0,(progress.bag.herbs||0)-(progress.flags.heirloom?0:3));if(!spare)return 'Bring spare meadow herbs. Three bundles are kept for Bram.';progress.bag.herbs-=spare;progress.gold+=spare*2;return 'Sold '+spare+' herb bundles for '+spare*2+' crowns.';}]],
 lise:()=>[[progress.flags.cloak?'Inspect travelling cloak':'Buy travelling cloak · 8 crowns',()=>progress.flags.cloak?'Lise: A lighter cloak makes for a quicker journey.':purchase(8,()=>{progress.flags.cloak=true;return 'Travelling cloak equipped · move a little faster.';})]],
 lord:()=>[['Report on the Greywood',()=>{if(!progress.flags.warden)return 'Lord Ashcombe: Speak with Sera at the guild. Open the road, and this town will remember your name.';if(progress.flags.lordReward)return 'Lord Ashcombe: Alderwick owes you a debt. May the road ahead be kinder.';progress.flags.lordReward=true;progress.gold+=15;return 'Lord Ashcombe awards you fifteen crowns for reclaiming the road.';}]]
};
function residentActions(row){
 if(bookOne&&row.id==='ivo')return [['Buy a sealed cell',()=>offerBookTrade(false)],['Fill a cell for Ivo',()=>offerBookTrade(true)]];
 if(bookOne&&bookResidents[row.id]){
  if(row.id==='sage')return [
   ...(!progress.flags.maeronMagnitude?[['Learn Min and Ghar',()=>{
    know(progress,'MIN','GHAR','LUMA','ORBIS');progress.flags.maeronMagnitude=true;
    return 'Maeron sets a clay puck on the slate. “Min eases the push. Ghar gives it weight. Say either twice and the difference grows. You can do the same to Luma, our word for light. Put Ghar with Orbis and the light reaches farther while the near glass stays just as bright.”';
   },'magnitude']]:[]),
   ...(progress.flags.maeronMagnitude?[['Open the practice bench',()=>{closeConversation();refreshMagnitudeLesson();openDialog('magnitudeLesson');return 'Compare your workings on Maeron’s bench.';}]]:[]),
   ...(progress.flags.maeronMagnitude&&progress.flags.bookForgeLesson&&!progress.words.includes('KYREN')?[['Learn Kyren (Seek)',()=>{know(progress,'KYREN');return 'Maeron: Add Kyren to a launched bolt and it will bend toward the first target you mark. Try a saved fire bolt followed by + Seek in Quick Weave.';},'seek']]:[])
  ];
  if(row.id==='innkeeper')return [
   ...(townJobReport(progress,'cellar')?[['Report on the marked cask',()=>{
    progress.flags.willowVisited=true;clearJobTracking('cellar');
    return 'Winter Press? That’s the one. I’ll fetch it for supper.';
   },'cellar-lit']]:[]),
   ...(!progress.flags.willowVisited?[['Tell Elara you travelled with Halden',()=>{
    progress.flags.willowVisited=true;
    return 'Put your pack under the eaves. If Halden sent you, he can hear about the mud later. You’ve time to see the mill, Edric’s forge, or Sister Ilyen at the shrine before supper.';
   },'halden-arrival']]:[]),
   ...(progress.flags.caravanCargo?[['Ask about the mirror',()=> 'I sold the old one to a dyer named Ruth. She wrapped it at this table. The next morning there it was, in Halden’s wagon, with a strip of Ruth’s wrapping still on the handle. I’ve asked him to bring another.','mirror']]:[]),
   ...(progress.flags.caravanBell?[['Tell Elara what Halden heard',()=>heardTopic(progress,'halden','weaver-stone')
    ?'“Under the bridge?” Elara sets her cup down. “I heard it through the cellar floor. I thought the sound was coming down the chimney.” She looks toward the shrine. “Ask Ilyen how many times she pulled the rope.”'
    :'Three, then three again? I thought it was the wind carrying sound over the roofs. I keep a room by the back stairs if you want to listen tonight. Till then, ask Sister Ilyen how many times she rang it.','repeated-bell']]:[]),
   ...(!progress.flags.bookCellarLesson?[[progress.flags.bookCellarLit?'Ask Elara to teach Hearth Light':'Ask about the dark cellar',()=>{
    progress.flags.willowVisited=true;
    progress.flags.bookCellarLesson=true;know(progress,'LUMA','ORBIS','KAER','SAE','AEV');learn(progress,'cellar_lamp');
    return (progress.flags.bookCellarLit?'You managed the cellar already. Here’s a light you can keep beside you.':'The chalk is already on the large cask across from the stairs. Bring a light close enough to read it.')+
     ' Hearth Light follows you after you cast it. Press Backspace to release it. If you’re out of aether, draw from the town well or rent a room here.';
   },'cellar']]:[]),
   ...(progress.flags.bookCellarLesson&&workings.ready?.selection.id!=='cellar_lamp'?[[(progress.flags.bookCellarLit?'Ready Hearth Light':'Ready Hearth Light and go down'),()=>{
    readyWorking({id:'cellar_lamp'});mouse.setCastMode();
    return progress.flags.bookCellarLit?'Hearth Light is ready. Click in Cast mode to light it.':enterCellar();
   }]]:[]),
   ['Go down to the cellar',enterCellar],
   ...(publicRun&&progress.flags.bookNightWitness&&!progress.flags.bookOpeningComplete?[['Tell Elara what Ilyen heard',()=>{
    const ending=finishOpening(progress);
    if(!ending)return 'Finish helping in town, then return when you have heard the bell.';
    progress.bookTracked='arrival';waypoint=null;routes.value='';
    closeConversation();$('endingJob').textContent=ending;openDialog('storyComplete');
    return 'Your first day in Alderwick is complete.';
   },'alderwick-ending']]:[]),
   ['Rent a room until dawn · 5 crowns',()=>restAtWillow(true)],
   ['Rest by the hearth until dawn',()=>restAtWillow(false)],
   ['Wait until nightfall',()=>waitAtInnUntilNight(progress)]
  ];
  if(row.id==='odo')return [
   ...(townJobReport(progress,'forge')?[['Tell Edric the coals caught',()=>{
    clearJobTracking('forge');
    return 'The coals have held. Six crowns for your work. If you’re staying in town, Elara keeps a room at the Willow Inn.';
   },'forge-lit']]:[]),
   ...(!progress.flags.bookForgeLesson?[[(progress.flags.bookForgeLit?'Ask about fire workings':'Ask about the cold forge'),()=>{
    progress.flags.bookForgeLesson=true;know(progress,'VAEL','DRAEV','TOV','NYR');learn(progress,'rekindle');learn(progress,'quench');
    if(publicRun&&!progress.flags.bookForgeLit)trackTownJob('forge');
    return 'Banked Ember revives yesterday’s heat. A fire bolt can kindle it too. The working coals are right beside me. The bed on the other side of the door is for practice.';
   },'cold-coals']]:[]),
   ...(progress.flags.bookForgeLesson?[
    ...researchTopics('magma',1),
    ...(progress.flags.bookForgeLit?[
     ['Ask about the brass vane',()=>{
      progress.flags.bookSteamClue=true;
      trackTownJob('steam');
      return 'Edric: The copper pot needs both water and heat. Try one without the other and read the gauge. When the vapour stays in the pipe, it lifts the brass vane. There’s a word scratched beneath the catch.';
     },'steam-clue'],
     ...(!progress.words.includes('THREN')?[["Learn Ring and Revolve",()=>{
      know(progress,'CYR','THREN','KAER','SAE');
      return 'Edric: Vael Cyr Thren holds fire at the perimeter. Stand in the middle to cast. Kaer Sae carries it with you. Elara knows how to sustain a bound working with Aev.';
     },'fire-ring-lesson']]:[['Compose a fire ring',()=>{closeConversation();glossary('compose','Vael Cyr Thren');return 'Fire, Ring and Revolve.';}]])
    ]:[]),
    ['Compose a fire bolt',()=>{closeConversation();glossary('compose','Vael Draev Tov');return 'Fire, Launch and Selected object.';}],
    ['Ready Banked Ember',()=>{closeConversation();readyWorking({id:'rekindle'});mouse.setCastMode();return 'Banked Ember ready. Click the marked forge coals beside Edric.';}]
   ]:[])
  ];
  if(row.id==='miller')return [
   ...researchTopics('ice',1),
   ...(!progress.flags.bookMillLesson?[['Ask what stopped the wheel',()=>{
    progress.flags.bookMillLesson=true;learn(progress,'mill_turn');know(progress,'KETH','ROTH','TOV');
    return 'Anwen: The wheel can still turn. Lift the headgate to let the water reach it, or ready Miller’s Turn and aim at the axle. Once it starts I can hold the gate open myself.';
   },'idle-millwheel']]:[]),
   ...(progress.flags.bookMillLesson?[['Ready Miller’s Turn',()=>{closeConversation();readyWorking({id:'mill_turn'});return 'Miller’s Turn readied. Select the mill axle.';}]]:[]),
   ...(progress.flags.bookMillRepaired?[['Ask about the flour',()=> 'Anwen: The teeth caught on the first turn. We can grind those sacks now.','working-mill']]:[])
  ];
  if(row.id==='bram')return [
   ...(!progress.flags.bookGardenLesson?[['Watch Bram tend the beans',()=>{
    progress.flags.bookGardenLesson=true;learn(progress,'garden_growth');
    garden.props.GROWTH=Math.max(garden.props.GROWTH,.5);
    return 'Bram says a short working. Two new leaves unfold. “Life answers warmth and water. Green Reach just gives it a little time back.”';
   },'life']]:[]),
   ...(progress.flags.bookGardenLesson?[['Ready Green Reach',()=>{closeConversation();readyWorking({id:'garden_growth'});return 'Green Reach readied. Aim at Bram’s beans.';}]]:[])
  ];
  if(row.id==='chaplain')return [
   ['Ask about the bell',()=> 'Sister Ilyen: One bell for dawn. Three for evening. Many prayers in between.','bell-hours'],
   ...(progress.flags.bookNightHeard?[['Tell Ilyen the three strikes repeated',()=>{
    progress.flags.bookNightWitness=true;
    return 'Ilyen: I pulled the evening rope once. If it rang again, that second bell was elsewhere. The millrace carries sound under the street.';
   },'night-witness']]:[])
  ];
 }
 if(row.id==='reeve')return [['Ask about the missing seal',()=>{
  if(progress.flags.sealPublic||progress.flags.sealEscrow)return hearingNotice();
  trackQuest('town');return openSealInquiry(progress);
 },progress.flags.sealPublic||progress.flags.sealEscrow?'hearing':null],['Ask why the fair began',()=>townChronicle[1][1],'turning-fair']];
 if(row.id==='justice'){
  const f=progress.flags;
  return f.sealOpened&&f.townSeal&&f.charter&&f.tallies&&!f.sealPublic&&!f.sealEscrow?[
   ['Enter the evidence in open court · 8 crowns',()=>sealDecision(progress,'public')],
   ['Hold the seal and freeze surcharges · 12 crowns',()=>sealDecision(progress,'escrow')]
  ]:[['Ask what the court needs',()=>f.sealPublic||f.sealEscrow?hearingNotice():townObjective(progress).hint]];
 }
 const testimony=wardStories[row.id]?.map(([label,text,flag],index)=>[label,()=>{if(flag)progress.flags[flag]=true;return text;},flag?.toLowerCase()||'testimony-'+index])||[];
 if(row.id==='wharfinger'&&(progress.flags.sealPublic||progress.flags.sealEscrow))testimony.push(['Ask about the hearing',()=>progress.flags.sealPublic?
  'Mira: I took the notice down to the boats. The other crews are bringing their tallies to court. If they want the old charter read aloud, I’ll read it myself.':
  'Mira: First sack came off without a surcharge this morning. I’ll take that. I still want the original charter read aloud.','hearing']);
 if(row.id==='vane'&&(progress.flags.sealPublic||progress.flags.sealEscrow))testimony.push(['Ask about the hearing',()=>progress.flags.sealPublic?
  'Sabine: If the lease falls, the Warden can buy it back at the price he sold it. I sent him my father’s receipt.':
  'Sabine: The auditors asked for my books before breakfast. They can start with the lease. I’ve been waiting six years to show someone the numbers.','hearing']);
 if(row.id==='alchemist')testimony.push(
  ['Learn Force Ring',()=>{learn(progress,'ring');return 'Learned Force Ring. Prepare it in G. The wave pushes outward on all sides.';},'force-ring'],
  [progress.flags.vossTrained?'Open the spell workshop':'Study spellcraft at the Lye Glass',()=>{
   const first=!progress.flags.vossTrained;
   progress.flags.vossTrained=true;know(progress,...workshopWords);learn(progress,'keeper');learn(progress,'pressure');
   setConversation(null);openDialog('workshop');
   return first?'Cera taught you Cistern Keeper, Pressure Pair and the words to write them. Run the cistern lesson, then try it on the glass tank outside.':'Cera clears a space on the workbench.';
  }]
 );
 if(row.id==='dicekeeper')testimony.push(['Roll the knucklebones · 1 crown',()=>purchase(1,()=>{
  const roll=1+Math.floor(rng()*6)+1+Math.floor(rng()*6);
  if(roll<9)return 'Bess sweeps aside your '+roll+'. The house takes the stake.';
  progress.gold+=3;return 'You roll '+roll+'. Bess slides three crowns across the slate, including your stake.';
 })]);
 const actions=[...(npcActions[row.id]?.()||[]),...testimony];
 return actions.length?actions:[['Talk',()=>row.story,'greeting']];
}
for(const resident of residents){const row=bookOne?{...resident,...bookResidents[resident.id]}:resident,b=buildings.find(b=>b.id===row.building),x=row.x??b.x-1+(row.offset||0),z=row.z??(row.inside?b.z+(row.zOffset||1):b.z+b.d/2+1.6),g=group(x,z),rig=actorSprite(g,row),e=register({...row,x,z,talkable:true,kind:row.role,description:row.story,actions:()=>residentActions(row)},g);e.rig=rig;if(row.id==='carrier')e.sack=round(g,0xb3915e,.42,.95,-.04,.32,.43,.28);npcVisuals.push(e);}
for(let i=0;i<5;i++){const x=-5+i*2.5,z=25+i%2*3,g=group(x,z),rig=actorSprite(g,{id:'walker'+i,color:[0xa25943,0x697e6c,0x9e8b67,0x7d6f83,0xa0886b][i]}),stories=[
 ['Alden','Wheelwright','That cart came home on three wheels. Guess who has the fourth on his bench?'],
 ['Nessa','Midwife','I boiled my last clean dressing this morning. Ada needs that cart.'],
 ['Perrin','Stable hand','The grey mare came back alone. She still turns her head when a harness jingles.'],
 ['Ruth','Dyer','See that blue on the guild banner? Three vats of woad. They still owe me for the third.'],
 ['Moss','Bell ringer','I rang for wolves once. By the third stroke every shutter on this street was shut.']
 ],[name,kind,story]=stories[i],e=register({id:'townsfolk_'+i,talkable:true,name,kind,x,z,baseX:x,description:story,actions:()=>{
  const {fangs,cartMended,underwrite}=progress.flags,phase=fangs?'road':cartMended?'wheel':underwrite?'escort':'waiting';
  return [['Ask about the cart',()=>fangs?'Heard the harness bells this morning. First load through the ford since the wolves came.':cartMended?'Alden got that wheel on. Ada has her medicine.':underwrite?'Saw the outriders leave. Ada’s keeping the old price for us.':story,'cart-'+phase]];
 }},g);e.baseZ=z;e.rig=rig;e.walker=true;npcVisuals.push(e);}
function prop(id,x,z,draw,description,actions,{solid=true,w=.8,d=.8}={}){const o=objects[id]||{id,name:id,y:0,vx:0,vy:0,vz:0,props:{MASS:1,TEMPERATURE:18}};objects[id]=o;Object.assign(o,{id,x,z,description,kind:'Town object',actions});const g=group(x,z);draw(g);register(o,g);visuals.set(id,g);if(solid)barrier(x,z,w,d,id);return o;}
function forgeBed(id,name,point,preset){
 let bed,glow,light;
 bed=prop(id,point.x,point.z,g=>{
  box(g,0x545751,0,.19,0,1.35,.42,1.12);
  for(let i=0;i<7;i++)round(g,0x383731,(i%3-1)*.28,.45+(i%2)*.05,(Math.floor(i/3)-1)*.25,.27,.16,.26);
  glow=round(g,0xff9c48,0,.48,0,.85,.15,.68);
  glow.material=new T.MeshStandardMaterial({color:0x8a2a12,emissive:0xff612e,emissiveIntensity:.72});
  light=new T.PointLight(0xff9444,2,4.5,2);light.position.y=.72;g.add(light);
 },'A shallow stone bed holds kindling and char.',()=>[['Check the fire bed',()=>`${Math.round(bed.props.TEMPERATURE)} °C · ${bed.props.BURNING?'burning':bed.props.MOISTURE>.25?'wet':'cold'}.`]],{solid:false});
 Object.assign(bed,combustible(preset),{name});
 const draw=()=>{glow.visible=light.visible=bed.props.BURNING;};draw();
 return {bed,draw};
}
const forge=bookOne?forgeBed('forge_coals','Forge coals',workPoints.coals,{embers:true,working:progress.flags.bookForgeLit}):null;
const kindling=bookOne?forgeBed('forge_kindling','Practice kindling',workPoints.kindling,{embers:true}):null;
let steamVane,soot;
const boiler=bookOne?prop('forge_boiler',workPoints.boiler.x,workPoints.boiler.z,g=>{
 box(g,0x504d41,0,.17,0,1.5,.34,1.05);
 tube(g,0x945c3a,-.21,.68,0,.47,.72);
 tube(g,0xc28d57,-.21,1.07,0,.46,.075);
 tube(g,0x423b32,-.21,1.115,0,.32,.026);
 tube(g,0xad8860,.47,.89,0,.087,1.18);
 tube(g,0xad8860,.16,1.14,0,.06,.62).rotation.z=Math.PI/2;
 steamVane=new T.Group();steamVane.position.set(.47,1.5,0);g.add(steamVane);
 box(steamVane,0xe2b765,.29,0,0,.57,.09,.27);
 box(g,0xd6a873,.48,1.92,0,.25,.045,.125);
},'A copper boiler feeds a vane through a narrow pipe.',()=>progress.flags.bookSteamClue?[
 ['Read the boiler',()=>steamReading(boiler.boiler)],
 ...(!progress.flags.bookSteamProven?[
  ['Ready Quenching Water',()=>{closeConversation();readyWorking({id:'quench'});mouse.setCastMode();return 'Quenching Water readied. Cast at the boiler.';}],
  ['Compose a fire bolt',()=>{closeConversation();glossary('compose','Vael Draev Tov');return 'Use Fire, Launch and Selected object.';}],
  ['Drain and cool the boiler',()=>{Object.assign(boiler.boiler,steamBoiler());return 'The boiler is cool and empty. You can run the trial again.';}]
 ]:[]),
 ...(canAttuneSteam(progress)&&!progress.words.includes('VANYR')?[['Read the inscription and attune Vanyr',()=>{
  know(progress,'VANYR');
  return 'Vanyr means Steam. The strokes answer when you touch them. Inscribe it with Launch and Selected object, then try it on the sooted lantern outside the shrine.';
 },'steam-attunement']]:[]),
 ...(progress.words.includes('VANYR')?[['Compose a Steam working',()=>{closeConversation();glossary('compose',steamPhrase);return 'Steam, Launch and Selected object.';}]]:[])
]:[['Inspect the vane',()=> 'Ask Edric what the vane measures once the forge is running.']],{solid:false}):null;
if(boiler)Object.assign(boiler,{name:'Forge boiler',projectileTarget:true,actionMenu:true,hitHeight:2,boiler:steamBoiler(progress.flags.bookSteamProven)});
const shrineLens=bookOne?prop('shrine_lens',workPoints.lens.x,workPoints.lens.z,g=>{
 tube(g,0x66513d,0,.66,0,.075,1.32);
 box(g,0x776445,0,1.37,0,.44,.57,.39);
 box(g,0xf0c482,0,1.37,.206,.34,.43,.035);
 soot=box(g,0x3a3731,0,1.37,.234,.34,.43,.023);
},'Soot clouds the glass of an old shrine lantern.',()=>[['Inspect the lantern',()=>shrineLens.props.SOOT>0?
 'Rain and water run off the varnished soot. Hot vapour could loosen it.':'The clean glass shows a scratched dedication. “For those who came home by the lower road.”']],{solid:false}):null;
if(shrineLens){
 Object.assign(shrineLens,{name:'Shrine lantern',projectileTarget:true,hitHeight:1.8});
 shrineLens.props.SOOT=progress.flags.bookSteamLensClean?0:1;soot.visible=shrineLens.props.SOOT>0;
 if(!soot.visible)shrineLens.description='The clean glass reveals a scratched dedication.';
}
const researchStations=bookOne?Object.entries(research).map(([key,trial])=>{
 const flag=state=>researchFlag(trial,state);
 const compose=phrase=>{closeConversation();glossary('compose',phrase);return `Use ${phrase} in the Grimoire.`;};
 const reading=()=>trialReading(progress,trial,station.researchTrial);
 const points=workPoints[trial.station],target=workPoints[trial.application];
 let paintStation,paintUse;
 const station=prop(trial.station,points.x,points.z,g=>{paintStation=drawTrial(g,key,trial.word.toLowerCase());},trial.clue,()=>[
  ['Read the trial',reading],
  ...(progress.flags[flag('clue')]&&!progress.flags[flag('proven')]?[
   ...trial.words.map((word,i)=>[`Prepare ${trial.parentNames[i]}`,()=>{
    if(!progress.words.includes(word))return word==='NYR'?'Ask Edric about his forge to learn Nyr (Water).':`Speak to ${trial.teacherName} to learn ${trial.parentNames[i]}.`;
    return compose(`${SpellCompiler.aethariWords[word.toLowerCase()].spokenName} Draev Tov`);
   }]),
   ['Reset the sample',()=>{station.researchTrial=newTrial(trial);return 'The sample is ready for another trial.';}],
   ['Draw a lab charge',()=>{
    if(player.props.AETHER>=12)return 'You have enough aether for both parents.';
    player.props.AETHER=12;return 'The lab charge restores your reserve to 12 ae.';
   }]
  ]:[]),
  ...(canAttuneResearch(progress,trial)?[[`Attune ${trial.nameOfEssence}`,()=>{
   know(progress,trial.word);return `${trial.nameOfEssence} answers the inscription. ${trial.useHint}`;
  },`${key}-attunement`]]:[]),
  ...(progress.words.includes(trial.word)?[[`Compose a ${trial.nameOfEssence} working`,()=>compose(trial.phrase)]]:[])
 ],{solid:false});
 const application=prop(trial.application,target.x,target.z,g=>{paintUse=drawResearchUse(g,key);},trial.useHint,()=>[
  ['Inspect the repair',()=>application.researchUse.done?trial.result:trial.useHint]
 ],{solid:false});
 Object.assign(station,{name:trial.name,actionMenu:true,projectileTarget:true,hitHeight:1.5,reading,researchTrial:newTrial(trial,progress.flags[flag('proven')])});
 Object.assign(application,{name:trial.applicationName,projectileTarget:true,hitHeight:1.5,researchUse:{resource:trial.resource,done:!!progress.flags[flag('used')]}});
 paintStation(station.researchTrial);paintUse(application.researchUse.done);
 return {update(){
  paintStation(station.researchTrial);
  if(recordResearchProof(progress,trial,station.researchTrial)){
   sound.cue('discovery');updateAfterAction(trial.proven);
  }
  if(recordResearchApplication(progress,trial,application.researchUse)){
   paintUse(true);updateAfterAction(trial.result);
  }
 }};
}):[];
const cellarObstacles=[];
const cellarShell=bookOne?makeCellar():null;
let caskChalk;
function makeCellar(){
 const b=cellarSite,g=new T.Group(),shell=new T.Group(),roomFrame=new T.Group();
 g.position.set(b.x,0,b.z);
 box(roomFrame,0x686356,0,-.11,0,b.w,.22,b.d).material=paintedMaterial(0x686356,'stone');
 box(roomFrame,0x625547,0,.22,-b.d/2,b.w,.44,.25);
 for(const side of [-1,1]){
  box(roomFrame,0x74695d,side*b.w/2,.28,0,.25,.56,b.d);
  box(roomFrame,0x665d55,side*2.45,.24,b.d/2,3.1,.48,.25);
  for(const z of side===-1?[-2.55,-1.24,.55,1.65]:[-1.8,-.58,1.2]){
   const x=side*2.88;
   tube(roomFrame,0x795438,x,.45,z,.43,.9);
   for(const y of [.25,.65])tube(roomFrame,0x3e3a32,x,y,z,.45,.068);
   cellarObstacles.push({x:b.x+x,z:b.z+z,w:.74,d:.74});
  }
 }
 box(roomFrame,0x514437,1.56,.3,-2.49,.78,.6,.64);
 box(roomFrame,0x867458,1.56,.62,-2.49,.84,.09,.72);
 cellarObstacles.push({x:b.x+1.56,z:b.z-2.49,w:.78,d:.64},{x:b.x,z:b.z-2.3,w:.93,d:.93});
 return {b,g,shell,roomFrame};
}
function enterCellar(){
 closeConversation();
 inCellar=true;Object.assign(player,{x:cellarSite.x,z:cellarSite.z+2.62,y:0,vx:0,vy:0,vz:0});
 return '';
}
function leaveCellar(){
 closeConversation();inCellar=false;Object.assign(player,{x:innSite.x,z:innSite.z+2.75,y:0,vx:0,vy:0,vz:0});
 return '';
}
if(bookOne)prop('cellar_hatch',innSite.x+2.65,innSite.z-.55,g=>{
 box(g,0x3f3025,0,.035,0,1.52,.07,1.24);
 for(const x of [-.52,-.26,0,.26,.52])box(g,0x886649,x,.08,0,.25,.05,1.08);
 for(const x of [-.49,.49])box(g,0x535455,x,.116,-.37,.09,.026,.27);
 box(g,0xa69066,0,.13,.34,.25,.065,.075);
},'A timber hatch leads to the Willow Inn cellar.',()=>[['Go down to the cellar',enterCellar]],{solid:false}).name='Cellar hatch';
const ciderCask=bookOne?prop('cellar_cask',cellarSite.x,cellarSite.z-2.3,g=>{
 tube(g,0xa0744a,0,.55,0,.66,1.1);
 for(const y of [.28,.9])tube(g,0x3d3830,0,y,0,.68,.075);
 tube(g,0x785534,0,1.1,0,.58,.055);
 caskChalk=new T.Group();g.add(caskChalk);
 for(const angle of [-.65,.65])box(caskChalk,0xede0b6,0,1.139,0,.39,.019,.055).rotation.y=angle;
},'An old cask with a chalk mark.',()=>[['Read the chalk mark',()=>progress.flags.bookCellarLit?'The chalk mark reads “Winter Press”.':'Bring a light close enough to read the chalk.']],{solid:false}):null;
if(ciderCask)ciderCask.name='Marked cider cask';
const cellarSteps=bookOne?prop('cellar_steps',cellarSite.x,cellarSite.z+2.9,g=>{
 for(let i=0;i<4;i++)box(g,0x766350,0,.09+i*.06,-.52+i*.17,1.4,.14,.24);
},'The stairs back to the inn.',()=>[['Return to the inn',leaveCellar]],{solid:false}):null;
if(cellarSteps)cellarSteps.name='Cellar stairs';
const tablet=bookOne?prop('wayfarers_tablet',workPoints.tablet.x,workPoints.tablet.z,g=>{
 box(g,0xb0a88d,0,.55,0,.7,1.1,.27);box(g,0x68655c,0,.74,.15,.5,.48,.045);
},'Old letters run across the dark stone.',()=>[['Read the tablet',()=>{
 if(!progress.flags.bookTabletRead&&tablet.props.BRIGHTNESS<14)return 'Bring a light close. The weathered inscription needs a little more than daylight.';
 progress.flags.bookTabletRead=true;return '“At the third bell, go down to the water and remember the face you first saw there.”';
}]],{solid:false}):null;
if(tablet)tablet.name='Wayfarer’s tablet';
const millAxle=bookOne?prop('book_mill_axle',workPoints.axle.x,workPoints.axle.z,g=>{
 tube(g,0x73624a,0,.72,.48,.19,1.44);round(g,0x615440,0,1.53,.35,.39,.37,.31);
},'The axle of Alderwick Mill.',()=>[['Inspect axle',()=>`${millAxle.shaft.speed.toFixed(2)} rad/s · ${progress.flags.bookMillRepaired?'milling':'idle'}.`]],{solid:false}):null;
if(millAxle)Object.assign(millAxle,{name:'Mill axle',shaft:wheelShaft(progress.flags.bookMillRepaired)});
const headgate=bookOne?prop('book_mill_headgate',workPoints.headgate.x,workPoints.headgate.z,g=>{
 box(g,0x5c6c57,0,.1,0,1.55,.18,2.3);box(g,0x74634d,0,.67,0,1.11,1.18,.2);
 tube(g,0x585346,0,1.31,0,.066,.51);
},'The headgate diverts running water onto the wheel.',()=>[['Open the headgate',()=>{
 if(millAxle.shaft.flow>0)return 'The headgate is open and the wheel has water.';
 millAxle.shaft.flow=.86;return 'Water runs through the gate and onto the paddles.';
}]],{solid:false}):null;
if(headgate)headgate.name='Mill headgate';
const bookWheel=bookOne?shells.find(({b})=>b.id==='mill')?.g.getObjectByName('book-waterwheel'):null;
const garden=bookOne?prop('book_beans',workPoints.beans.x,workPoints.beans.z,g=>{
 box(g,0x71543a,0,.21,0,1.35,.42,.9);
 for(const x of [-.42,0,.42])tube(g,0x655139,x,.67,0,.035,1.3);
},'Bram’s frost-bitten bean plants.',()=>[['Check the beans',()=>garden.props.GROWTH>.48?'New leaves have opened.':'A few green shoots are still alive.']],{solid:false}):null;
let beanLeaves;
if(garden){
 garden.plant=true;garden.name='Bram’s beans';garden.props.GROWTH=progress.flags.bookGardenLesson?.5:.12;
 beanLeaves=new T.Group();beanLeaves.position.y=.4;garden.g.add(beanLeaves);
 for(let i=0;i<8;i++)round(beanLeaves,0x699453,(i%3-1)*.43,.08+i*.08,Math.sin(i*2)*.19,.26,.12,.20);
}
const labTanks=vessels.map(({id,name,x,z,amount,capacity,color})=>{
 let water;
 const cistern=id==='voss_cistern';
 const tank=prop(id,x,z,g=>{
  tube(g,0x64574b,0,.19,0,.51,.38);box(g,0x928168,0,1.33,0,1.14,.18,1.04);
  for(const x of [-.5,.5])for(const z of [-.45,.45])tube(g,0x635645,x,.75,z,.066,1.35);
  water=box(g,color,0,.66,0,.88,.8,.77);
  const glass=new T.Mesh(new T.BoxGeometry(.91,1,.8),new T.MeshStandardMaterial({color:0xa1b9a5,transparent:true,opacity:.19,roughness:.22,depthWrite:false}));
  glass.position.y=.77;g.add(glass);
  box(g,0xcfba82,0,.86,.48,.13,.19,.046);
 },'A vessel at the Lye Glass workshop.',()=>[[cistern?'Check cistern pressure':'Read the header gauge',()=>{
  const litres=tank.props.VOLUME.toFixed(1);
  if(!cistern)return name+' · '+litres+' / '+capacity+' L. It supplies the glass cistern.';
  if(tank.props.VOLUME<12)return 'Glass cistern · '+litres+' / '+capacity+' L. The assay line needs at least 12 L. Cera teaches Cistern Keeper, or you can write a transfer yourself.';
  if(!progress.flags.vossCalibrated){
   progress.flags.vossCalibrated=true;progress.gold+=4;
   return 'The assay line holds at '+litres+' L. Cera pays four crowns for putting the bench back in service.';
  }
  return 'Glass cistern · '+litres+' / '+capacity+' L. The assay line holds.';
 }]],{w:1.1,d:1});
 tank.name=name;tank.props=vesselProps(progress.vessels[id]??amount,capacity);
 return {tank,water,capacity};
});
function hearingNotice(){
 const f=progress.flags;
 if(f.sealPublic)return 'Charter Hall notice. The ferry charter and signed tallies are entered in open court. The Reed Compact may file a challenge to the water lease.';
 if(f.sealEscrow)return 'Charter Hall notice. The seal is held by the circuit court. Extra quay charges are suspended until the audit closes.';
 return 'The water lease is due for renewal on the last day of the fair. Petitioners may bring evidence to the Weighhouse.';
}
const hearingBoard=prop('hall_notice',1.2,-8.5,g=>{
 for(const side of [-1,1])box(g,0x685343,side*.35,.74,0,.1,1.48,.13);
 box(g,0x6f4d37,0,1.45,0,1.05,.72,.15);box(g,0xd5c496,0,1.47,.09,.7,.51,.035);
},'The public notice outside Charter Hall.',()=>[['Read the hearing notice',hearingNotice]],{w:1,d:.35});
hearingBoard.name='Charter Hall notice';
const propTin=prop('puppet_tin',-5.5,56.4,g=>{
 box(g,0x5e7574,0,.2,0,.72,.4,.55);box(g,0xb89b66,0,.41,0,.76,.065,.59);round(g,0xab5949,0,.45,.09,.095,.026,.095);
},'Una’s tin of pageant props.',()=>[['Search the prop tin',()=>{
 if(progress.flags.townSeal)return 'Paper fish, wax props and a receipt for three sausages.';
 progress.flags.townSeal=true;
 return 'The Warden’s brass seal is wrapped in a puppet’s cape. The brass is clean. The red smear on the lid smells of beets.';
}]],{solid:false});
propTin.name='Puppet prop tin';
const animals=[
 ['buttons','Buttons','dog',0xbf936f,[[-3,-4],[-11,-1],[-43,0],[-49,1],[-43,0],[-9,1],[-4,15],[-3,33],[0,46],[-5,54],[-7,55],[-3,48],[-1,35],[-3,10]]],
 ['tallow','Tallow','cat',0xa77950,[[-24,19],[-26,21],[-29,21],[-31,20],[-30,19]]],
 ['sable','Sable','cat',0x4c5055,[[7,-8],[5,-7],[5,-4],[7,-5]]],
 ['bracken','Bracken','dog',0x7f7065,[[-28,32],[-23,33],[-23,38],[-24,41],[-24,43],[-22,40],[-23,36]]],
 ['quay_rat','Quay rat','rat',0x776960,[[-50,-6],[-53,-8],[-54,-9],[-51,-7]]],
 ['grain_rat','Grain rat','rat',0x615851,[[23,-11],[22,-9],[23,-6],[24,-8]]]
].map(([id,name,type,color,points],index)=>{
 const [[x,z]]=points,g=group(x,z),animate=streetAnimal(g,type,color);
 const description=type==='dog'?'The dog wags its tail.':type==='cat'?'The cat pretends it didn’t see you.':'The rat vanishes between the boards.';
 const animal=register({id,name,kind:'Animal',x,z,g,description,actions:()=>[[type==='rat'?'Watch the rat':'Greet '+name,()=>id==='buttons'?'Buttons sniffs your hand. His muzzle smells of beet relish. A tiny bell hangs from his collar.':description]]},g);
 return {animal,points,animate,index};
});
function animateAnimals(time){
 for(const {animal,points,animate,index} of animals){
  const total=(time*(index===0?.17:.41)+index*2.3)%points.length,i=Math.floor(total);
  const [x,z]=points[i],[nextX,nextZ]=points[(i+1)%points.length];
  const t=T.MathUtils.smoothstep(total-i,0,.86);
  animal.x=T.MathUtils.lerp(x,nextX,t);animal.z=T.MathUtils.lerp(z,nextZ,t);
  animal.g.position.set(animal.x,0,animal.z);animal.g.rotation.y=Math.atan2(nextX-x,nextZ-z);
  animate(time,index,t>.02&&t<.98);
 }
}
const medicineCart=register({id:'medicine_cart',name:'Medicine cart',kind:'Apothecary wagon',x:cart.position.x,z:cart.position.z,y:0,vx:0,vy:0,vz:0,movable:true,props:{MASS:80,TEMPERATURE:16,SPEED:0},
 description:'The axle lies too low for Alden to fit the wheel. Elowen in the square knows Lift.',
 actions:()=>[['Inspect the axle',()=>market(progress).tonic===4?'The new wheel holds. Ada’s medicine is safe.':'Alden: Point at the cart and cast Lift. Raise the bed half a metre and I can slip this wheel on.']]},cart);
 objects.medicine_cart=medicineCart;visuals.set(medicineCart.id,cart);
for(const e of npcVisuals){Object.assign(e,{y:0,vx:0,vy:0,vz:0,movable:true,props:{MASS:65,TEMPERATURE:37,SPEED:0,BRIGHTNESS:12}});objects[e.id]=e;}
prop('well',4,3,g=>{tube(g,0x999a89,0,.5,0,.9,1);tube(g,0x638f96,0,1.02,0,.7,.03);for(const x of [-.9,.9])box(g,0x806344,x,1.4,0,.12,2.8,.12);box(g,0x806344,0,2.8,0,2.1,.16,.2);},'The stone at the lip of the well gathers aether overnight.',()=>[['Draw aether from the well',()=>drawAether(progress,player,'well')]],{w:1.8,d:1.8});
prop('barrel',6,3,g=>{tube(g,0x92734d,0,.5,0,.45,1);for(const y of [.15,.8])tube(g,0x5f6359,0,y,0,.47,.08);},'An oak water barrel. A useful target for Lift.',()=>[['Inspect',()=>objects.barrel.props.VOLUME.toFixed(1)+' litres of water.']]);
prop('crate',-5,8,g=>box(g,0xa4865d,0,.4,0,.8,.8,.8),'A loose wooden crate. Elowen can teach you to lift it.',()=>[['Inspect',()=> 'A light crate. Try Lift or write a MOVE formula.']]);
prop('stone',7,7,g=>round(g,0x92978a,0,.3,0,.55,.3,.4),'A cool river stone.',()=>[['Touch',()=>objects.stone.props.TEMPERATURE.toFixed(1)+' °C']]);
prop('lamp',-4,-2,g=>{tube(g,0x665c4d,0,1.3,0,.07,2.6);box(g,0xe7c486,0,2.6,0,.35,.45,.35);},'A brass street lamp.',()=>[['Inspect',()=> 'A small working keeps the crossing bright.']]);
const animateRiver=bookOne?()=>{}:highRiver(scene);
const animateMillrace=millrace(scene);
let lens;
const millEye=prop('mill_eye',1,3,g=>{lens=tideDial(g);},'A brass tide dial built over an empty channel.',()=>[['Read the miller’s marks',()=>progress.flags.millAwake?'The rim turns under your thumb. Its map shows the other gate at the old watchtower. The keeper drew its counterweight floating above its socket.':'Six generations cut their initials here. The oldest hand scratched a lamp beside the glass. The youngest added “even a borrowed flame”.']]);
millEye.name='Millrace eye';
const keeperAdvice='“When the sporewisp opens its eye, step out and flash it. In G, inspect Lantern and change it to 800 lm for 0.25 s. Save and equip your version. Flash from the front, within 6 m. Or cast three heat shots from the gap. Keep enough aether to lift the stone.”';
const keeperNote=prop('keeper_note',97,1.4,g=>{
 box(g,0x5b5546,0,.56,0,.17,1.12,.17);
 box(g,0x6c5540,0,1.08,0,.72,.5,.12);
 box(g,0xe4c892,0,1.08,.071,.57,.37,.018);
},'A page folded behind the broken wall.',()=>[['Read the keeper’s note',()=>{
 progress.flags.keeperNote=true;
 return keeperAdvice;
}]],{solid:false});
keeperNote.name='Keeper’s lookout';
const socket=group(109,-4);
tube(socket,0x7a6051,0,.13,0,.91,.26);
const roots=group(109,-4);
for(let i=0;i<5;i++){
 const root=round(roots,0x282725,(i-2)*.21,.18,Math.sin(i)*.27,.10,.13,.55);
 root.rotation.y=i*.52;
 box(roots,0xb47a4b,(i-2)*.28,.31,0,.055,.055,1.4);
}
const headstone=prop('headstone',109,-4,g=>{const stone=new T.Mesh(new T.OctahedronGeometry(.82),new T.MeshStandardMaterial({color:0x437477,flatShading:true}));stone.position.y=.72;g.add(stone);},'Copper grooves run down the stone into the dry riverbed.',()=>progress.flags.riverReturned?[['Draw aether from the counterweight',()=>drawAether(progress,player,'headwater')]]:[['Read the keeper’s cutting',()=> '“I lowered this stone myself. The black roots reached the upper grate before dawn. Keep this reach dry until you can clear the channel.” The upper notch is a metre above the socket.']] ,{solid:false});
headstone.name='Headwater counterweight';headstone.movable=true;headstone.props.MASS=48;
let basinWater;
const catchBasin=prop(sluiceSite.basin.id,sluiceSite.basin.x,sluiceSite.basin.z,g=>{
 tube(g,0x6b8379,0,.28,0,.8,.56);basinWater=tube(g,0x4db5b8,0,.58,0,.64,.035);
 box(g,0x827c68,.49,.75,-.18,.31,.36,.32);
},'A branch of the reopened headwater feeds the basin.',()=>[
 ['Fill the waterskin from the catch basin',()=>progress.flags.sluiceStarted?fillWaterskin(field):'Anwen at the mill can tell you about this channel.']
],{w:1.5,d:1.5});
catchBasin.name='Catch basin';
const windlass=prop(sluiceSite.windlass.id,sluiceSite.windlass.x,sluiceSite.windlass.z,g=>{
 for(const z of [-.61,.61])box(g,0x625447,0,.58,z,.45,1.16,.23);
 const axle=tube(g,0x8d6946,0,.93,0,.21,1.7);axle.rotation.x=Math.PI/2;
 const wheel=new T.Mesh(new T.TorusGeometry(.4,.065,8,24),new T.MeshStandardMaterial({color:0xb28a54}));wheel.position.set(0,.93,-.77);g.add(wheel);
 for(const a of [0,Math.PI/2])box(g,0xb28a54,0,.93,-.77,.075,.86,.075).rotation.z=a;
},'Turn it to raise the keeper’s ledger case. Three roots point toward the axle.',()=>[
 [progress.flags.sluiceSecured?'Read the empty case':'Turn the windlass',()=>{
  if(progress.flags.sluiceSecured)return 'The windlass is locked. You took the ledger from its case.';
  if(!progress.flags.sluiceStarted)return 'Anwen by the millrace knows how to work the sluice.';
  if(field.sluiceDefense)return 'The vents are stirring. Keep the water wall over the bronze seam.';
  if(field.water<2)return 'Fill your waterskin at the catch basin before turning the windlass.';
  startSluiceDefense(progress,field);
  return 'Face the bronze seam. Aim at the ground and wait for the first bolt to leave a vent, then cast Water Wall.';
 }]
],{solid:false});
windlass.name='Lower sluice windlass';windlass.radius=.34;
const millWheel=new T.Group();scene.add(millWheel);millWheel.position.set(2,1.05,2.8);
for(let i=0;i<8;i++){const spoke=box(millWheel,0x825435,0,0,0,.12,1.9,.2);spoke.rotation.z=i*Math.PI/8;}
const roadLamps=[];
for(const x of [13,28,44,58,74,90,106]){
 const marker=group(x,2.6);tube(marker,0x495b61,0,.65,0,.18,1.3);
 const flame=new T.Mesh(new T.OctahedronGeometry(.34),new T.MeshBasicMaterial({color:0x8df3cb}));flame.position.y=1.5;marker.add(flame);roadLamps.push(flame);
}
function updateRiverScenery(){
 const returned=!!progress.flags.riverReturned;
 animateMillrace(presentation.reducedMotion?0:anim,returned);roots.visible=basinWater.visible=returned;
 for(const lamp of roadLamps)lamp.visible=returned;
}
const dummy=prop('dummy',-.4,1.5,g=>{tube(g,0x7b6348,0,.9,0,.07,1.8);box(g,0x7b6348,0,1.5,0,1.3,.1,.15);round(g,0xbca377,0,1.6,0,.3,.4,.22);round(g,0xbca377,0,2.15,0,.22,.22,.2);},'A guild practice dummy. Aim at its chest and fire Magic Missile.',()=>[['Practice casting',()=> 'Equip Magic Missile with 1. Press Q for Cast, then click the dummy’s chest.']],{solid:false});dummy.name='Practice dummy';dummy.props.HEALTH=10000;dummy.hp=10000;dummy.projectileTarget=true;dummy.hitHeight=2.25;
for(let i=0;i<7;i++){const x=-34+i*1.2,z=-17,g=group(x,z);box(g,0x6d5f48,0,.1,0,.95,.2,1.4);for(let k=0;k<5;k++)round(g,0x75945e,(k%2-.5)*.4,.3,(k-2)*.2,.18,.25,.15);const id='herb_'+i;register({id,name:'Meadow herbs',kind:'Garden',x,z,description:'Bram needs three bundles.',actions:()=>[['Gather herbs',()=>{if(progress.flags[id])return 'This patch has already been gathered.';progress.flags[id]=true;progress.bag.herbs=(progress.bag.herbs||0)+1;return 'Gathered meadow herbs.';}]]},g);}
register({id:'east_gate',name:'East gate',kind:'Town gate',x:45,z:0,description:'The Greywood road.',actions:()=>[['Read the waystone',()=> 'Wolves near the gate. Sporewisps deeper in the trees. The old watchtower farther east.']]});
if(arrivingSign)register({id:'book_waystone',name:'Alderwick waystone',kind:'Town sign',...arrivingSign,actions:()=>[['Read the town sign',()=> 'Follow the road into town. The Willow Inn and mill stand to the south. Edric’s forge and the shrine stand to the north. Open the map to track each door.']]});
const enemyVisuals=new Map();
function addEnemy(row){if(progress.defeated.includes(row.id)||objects[row.id])return;const e=spawnEnemy(row),g=group(e.x,e.z);const animate=creature(g,e.type);objects[e.id]=e;register(e,g);const ring=new T.Mesh(new T.RingGeometry(.85,1,40),new T.MeshBasicMaterial({color:e.type==='boss'?0xffab60:0xe69a7c,transparent:true,opacity:.65,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);enemyVisuals.set(e.id,{g,ring,animate});}
(publicRun?enemies.filter(row=>row.type==='wolf'):enemies).forEach(addEnemy);
player.hp=100;
const halo=new T.Mesh(new T.RingGeometry(.61,.68,40),new T.MeshBasicMaterial({color:0xf2d79b,side:T.DoubleSide}));halo.rotation.x=-Math.PI/2;halo.visible=false;scene.add(halo);
const lootVisuals=new Map();
function updateLoot(){
 for(const [id,v] of lootVisuals)if(!progress.loot.some(l=>l.id===id)){scene.remove(v.g);const ri=registry.indexOf(v.e);if(ri>=0)registry.splice(ri,1);const pi=pickables.indexOf(v.g);if(pi>=0)pickables.splice(pi,1);lootVisuals.delete(id);}
 for(const l of progress.loot)if(!lootVisuals.has(l.id)){const g=group(l.x,l.z);round(g,l.word?0xbfa2ed:0xd8bc70,0,.25,0,.23,.25,.23);const ring=new T.Mesh(new T.TorusGeometry(.45,.025,6,28),new T.MeshBasicMaterial({color:l.word?0xcdb1fc:0xf2d493}));ring.rotation.x=Math.PI/2;ring.position.y=.12;g.add(ring);const e=register({id:l.id,name:l.word?'Monster spoils & a word of power':'Monster spoils',kind:'Loot',x:l.x,z:l.z,description:Object.entries(l.items).map(([k,v])=>v+' '+itemNames[k]).join(', '),actions:()=>[['Collect spoils',()=>{const msg=collectLoot(progress,l.id);updateLoot();return msg;}]]},g);lootVisuals.set(l.id,{g,e});}
}
let eventFire=null,eventCart=null,nextEvent=progress.playTime+50;
function createEvent(){
 if(!progress.event)return;
 if(progress.event.type==='caravan'){
  for(let i=0;i<2;i++)addEnemy({id:progress.event.id+'_'+i,name:'Roadside duskfang',type:'wolf',x:57+i*4,z:11+i*3,hp:40,drop:{fang:1,hide:1}});
  if(!eventCart){eventCart=group(53,7);box(eventCart,0x92714c,0,.9,0,1.7,.2,2.6);for(const x of [-.85,.85])box(eventCart,0x92714c,x,1.2,0,.1,.65,2.6);for(const x of [-1,1])for(const z of [-.8,.8]){const wheel=tube(eventCart,0x5d5948,x,.55,z,.46,.14);wheel.rotation.z=Math.PI/2;}for(let i=0;i<3;i++)round(eventCart,0xb7a77e,(i%2-.5)*.65,1.25,(-1+i)*.7,.4,.4,.45);const traveller=new T.Group();traveller.position.set(-2,0,0);eventCart.add(traveller);dressResident(traveller,{color:0x918567});}
 }else if(!eventFire){eventFire=prop('event_fire',8,-2.65,g=>{for(let i=0;i<4;i++)round(g,0xf0a056,(i%2-.5)*.6,.5+i*.15,0,.23,.5,.22);},'A dropped brazier has set a market cloth alight. Water Blast can put it out.',()=>[['Call for water',()=> 'Aim at the fire and cast Water Blast. The watch will handle it if you are away.']],{solid:false});eventFire.name='Market fire';eventFire.burning=999;eventFire.projectileTarget=true;}
}
createEvent();
function finishEvent(text,reward=0){
 if(eventFire){eventFire.g.visible=false;eventFire.projectileTarget=false;eventFire.burning=0;eventFire=null;}
 if(eventCart){scene.remove(eventCart);eventCart=null;}
 if(progress.event?.type==='caravan')for(let i=0;i<2;i++){const e=objects[progress.event.id+'_'+i];if(e?.props.HEALTH>0){e.faction='retired';e.props.HEALTH=0;}}
 progress.event=null;progress.gold+=reward;nextEvent=progress.playTime+85;updateAfterAction(text);
}
function stepEvent(){if(progress.event){if(progress.event.type==='fire'&&eventFire&&!eventFire.burning)finishEvent('The market fire is out. The merchants thank you · 8 crowns.',8);else if(progress.event.type==='caravan'&&[0,1].every(i=>progress.defeated.includes(progress.event.id+'_'+i)))finishEvent('The caravan can move again. The merchants pay 10 crowns.',10);else if(progress.playTime>progress.event.until)finishEvent('The town watch has secured the road. Another day on the frontier.');}else if(progress.flags.fangs&&progress.playTime>=nextEvent){progress.eventCount++;progress.event={id:'road_event_'+progress.eventCount,type:progress.learned.includes('water')&&rng()>.45?'fire':'caravan',until:progress.playTime+100};createEvent();say(progress.event.type==='fire'?'A cry from the square: a market cloth is burning!':'A merchant’s cart is stranded just beyond the east gate. Wolves on the road!');save();}}
function targetObject(){
 const eligible=e=>e&&objects[e.id]===e&&e.props.HEALTH!==0;
 const selected=eligible(mouse.selected)?mouse.selected:null;
 const aimed=mouse.over?pick(eligible)?.entity:null;
 const target=aimed||selected;
 return target&&!field.lineBlocked(player,target)?target:null;
}
function prepareFrontier(args,target=targetObject()?.id){return prepareCast(progress,objects,target,{...args,aimProjectiles:true});}
function releaseSpell(node){
 const aim=node.op==='PROJECT'?projectileAim():node.op==='WARD'?aimOnGround():undefined;
 const message=Field.cast(field,node,aim);
 if(node.op==='GROW'||node.op==='ROTATE')spellEffects.burst(objects[node.id],node.op,field.time,.68,node.op==='GROW'?1.35:1.15);
 sound.cue(node.op==='IMPULSE'?'FORCE':node.resource||node.op);
 if(node.op==='IMPULSE')hitMarkerUntil=field.time+.24;
 if(aim&&Math.hypot(aim.dx,aim.dz)>.05)heading=Math.atan2(aim.dx,aim.dz);
 return message;
}
function stepWorking(program,{starting=false}={}){
 const messages=[];let running=false;
 try{
  running=advanceProgram(program,field,releaseSpell,message=>messages.push(message));
 }catch(error){
  if(starting&&!messages.length)throw error;
  fieldHud.failed(error);
 }
 if(messages.length){say(messages.join(' · '));save();}
 return running?program:null;
}
function castPlan(plan){
 if(plan.interval){
  if(timedWorking)throw Error('A timed working is already active. Backspace releases it.');
  timedWorking=stepWorking(startProgram(plan,field.time));
  say('Timed working armed · first reading in '+plan.interval+' s.');
  return;
 }
 if(pending)throw Error('Your previous sequence is still running.');
 if(field.time<castReady)throw Error('Your focus needs a moment before the next cast.');
 fieldHud.clear();
 pending=stepWorking(startProgram(plan,field.time),{starting:true});
 castReady=field.time+.24;
}
const workings=createWorkingSet(progress,()=>learnedRecipes(progress));
if(run.ready)workings.equip(run.ready);
function equipSlot(i){
 if(!workings.select(i)){say('Prepare a working in the Grimoire (G).');return false;}
 refreshHUD();
 return true;
}
function castRecipe(id){
 if(!id)return fieldHud.failed(Error('Ready a working in Prepared (K) or Quick Weave.'));
 try{castPlan(prepareFrontier({id}));}catch(error){fieldHud.failed(error);}
}
function castActive(){
 const selection=workings.ready?.selection;
 if(!selection){fieldHud.failed(Error('Ready a working in Prepared (K) or Quick Weave.'));return;}
 try{castPlan(prepareFrontier(selection));weave.remember(selection);}catch(error){fieldHud.failed(error);}
}
function setRuneInput(value){
 runeInput=value;
 $('runeOverlay').hidden=value===null;
 if(value===null)return;
 $('runeInput').textContent=value||'Type a rune combo';
 const recipe=learnedRecipes(progress).find(r=>progress.runes[r.id]===value.replace(/\s/g,''));
 $('runeMatch').textContent=recipe?.name||'Enter cast · Backspace erase';
}
function runeKeydown(event){
 const key=event.key;
 if(key==='Escape'){releaseAim();return;}
 event.preventDefault();
 if(key==='Backspace'){setRuneInput(runeInput?runeInput.slice(0,-1):null);return;}
 if(key==='Enter'){
  const source=runeInput.trim(),keys=source.replace(/\s/g,'');
  setRuneInput(null);
  if(!source)return;
  const id=Object.keys(progress.runes).find(id=>progress.runes[id]===keys);
  if(id)castRecipe(id);
  else try{castPlan(prepareFrontier({source}));}catch(error){fieldHud.failed(error);}
  return;
 }
 if(/^[a-z0-9 ]$/i.test(key)&&runeInput.length<48)setRuneInput(runeInput+key.toUpperCase());
}
const saveFrontier=(name,formula,editingId)=>saveRecipe(progress,name,formula,objects,editingId,targetObject()?.id);
const quoteFrontier=n=>Field.quote(field,n,n.op==='PROJECT'?projectileAim():undefined,{checkAether:false});
function readyWorking(selection,slot){
 if(!(slot===undefined?workings.equip(selection):workings.select(slot)))return false;
 mouse.leaveExplore();refreshHUD();return true;
}
function returnFromMagic(){if(!document.querySelector('dialog[open]'))startAim();}
const glossary=setupGrimoire({getObjects:()=>objects,getTarget:()=>targetObject()?.id,quote:quoteFrontier,getProgress:()=>progress,getRecipes:()=>learnedRecipes(progress),getReady:()=>workings.ready,prepare:prepareFrontier,save:saveFrontier,ready:readyWorking,onOpen:releaseAim,onClose:returnFromMagic,onChange:()=>{save();refreshHUD();},getRecents:()=>weave.recents()});
const prepared=setupPrepared({getProgress:()=>progress,getReady:()=>workings.ready,getPrepared:workings.prepared,ready:readyWorking,onOpen:releaseAim,onClose:returnFromMagic,openLibrary:()=>weave.open(),openGrimoire:glossary});
const weave=setupQuickWeave({getObjects:()=>objects,getProgress:()=>progress,getRecipes:()=>learnedRecipes(progress),prepare:prepareFrontier,quote:quoteFrontier,
 getReady:()=>workings.ready,equip:readyWorking,onOpen:releaseAim,onClose:returnFromMagic,openPrepared:prepared,openGrimoire:glossary});
const wheel=setupSpellWheel({getProgress:()=>progress,getRecipes:()=>learnedRecipes(progress),getReady:()=>workings.ready,equip:readyWorking,
 onOpen:releaseAim,onClose:returnFromMagic,onChange:save,isCaptured:()=>mouse.locked});
const adjustMagnitude=magnitudeScroll({getWorking:()=>workings.ready,prepare:prepareFrontier,reading:plan=>inspectWorking(plan,objects,quoteFrontier).cost,
 apply:source=>{workings.adjust(source);refreshHUD();},notify:message=>{fieldHud.clear();say(message);}});
const refreshMagnitudeLesson=setupMagnitudeLesson({prepare:(source,world,target)=>prepareCast(progress,world,target,{source,aimProjectiles:true}),openGrimoire:glossary});
$('magnitudeLesson').addEventListener('close',returnFromMagic);
setupWorkshop({
 prepare:(source,world,target)=>prepareCast(progress,world,target,{source,aimProjectiles:true}),save:saveFrontier,
 onSaved:()=>{save();refreshHUD();}
});
$('openWorkshop').onclick=()=>{$('glossary').close();openDialog('workshop');};
const availableTopics=e=>unheardActions(progress,e.id,e.actions?.()||[]);
function setConversation(e){conversation=e;if(e){e.result='';fieldHud.clear();}showPanel();syncAimUI();}
function showPanel(){
 const e=conversation,open=!!e;
 $('panel').hidden=!open;$('narration').hidden=open;$('storyDock').classList.toggle('conversation',open);if(!open)return;
 $('kind').textContent=e.kind||'Greywood';$('title').textContent=e.name;
 const greeting=e.reading?e.reading():e.boiler&&progress.flags.bookSteamClue?steamReading(e.boiler):bookOne&&e.id==='odo'&&progress.flags.bookForgeLit?'The coals are holding. I can get back to the iron.':e.id==='miller'?millerGreeting(e.description):e.description;
 $('info').textContent=e.result||greeting||'A creature of the Greywood.';
 const portrait=$('portrait');
 portrait.dataset.style=e.style||(e.talkable?'person':'object');portrait.style.setProperty('--coat','#'+(e.color||0x667d73).toString(16).padStart(6,'0'));
 const actions=$('actions');actions.replaceChildren();
 for(const [text,act,topicId] of availableTopics(e)){
  const button=document.createElement('button');button.type='button';button.textContent=text;
  button.onclick=()=>{
   if(!inReach(e)){$('info').textContent='Walk closer to '+e.name+' with a clear path.';return;}
   const coins=progress.gold,result=act();
   if(topicId&&result)recordTopic(progress,e.id,topicId,e.name,text,result);
   updateAfterAction(result);
   if(coins!==progress.gold)sound.cue('trade');
   if(conversation)actions.firstElementChild?.focus({preventScroll:true});
  };
  actions.append(button);
 }
 if(!actions.children.length){
  const leave=document.createElement('button');leave.type='button';leave.textContent='Continue';
  leave.onclick=closeConversation;actions.append(leave);
 }
}
function closeConversation(){setConversation(null);startAim();}
function inReach(e){
 return e?.actions && e.g?.visible!==false && Math.abs((e.y||0)-player.y)<2 && distance(e)<=3.2 && !field.lineBlocked(player,e);
}
function promptFor(e){
 if(bookOne&&e.id==='odo'&&townJobReport(progress,'forge'))return 'Report the lit forge to Edric';
 if(bookOne&&e.id==='innkeeper'&&townJobReport(progress,'cellar'))return 'Report the marked cask to Elara';
 if(e.actionMenu)return 'Inspect '+e.name.toLowerCase();
 return e.talkable?'Talk to '+e.name:(e.actions()[0]?.[0]||e.name);
}
function interact(e=nearby){
 if(!inReach(e))return say('Approach a person, supplies, or a golden monster drop.');
 sound.cue('select');
 if(e.talkable||e.actionMenu){
  const topics=availableTopics(e);if(!topics.length)return;
  setConversation(e);releaseAim();
  // A resident with only an introduction can say it as soon as the panel opens.
  if(topics.length===1&&topics[0][2]==='greeting')$('actions').firstElementChild.click();
  else $('actions').firstElementChild?.focus({preventScroll:true});
  return;
 }
 const action=e.actions()[0];
 if(action)updateAfterAction(action[1]());
}
$('close').onclick=closeConversation;
const outdoorCamera=new T.OrthographicCamera(-22,22,13,-13,.1,130);
const roomCamera=new T.OrthographicCamera(-15,15,8,-8,.1,60);
const interiors=setupInteriors(scene);
let camera=outdoorCamera;
const cameraOffset=new T.Vector3(12,29,19),cameraHeading=Math.atan2(-cameraOffset.x,-cameraOffset.z);
const firstPerson=createFirstPersonCamera(-Math.PI/2);
const angledStreet=createFollowCamera([],{initialHeading:cameraHeading,sightlines:exteriorSightlines,street:true});
let corridorAxis=null;
let useFirstPerson=run.firstPerson??bookOne;
const inFirstPerson=()=>camera===firstPerson.camera;
const viewHeading=()=>inFirstPerson()?firstPerson.heading:cameraHeading;
const cameraButton=document.createElement('button');cameraButton.type='button';$('sceneryView').before(cameraButton);
function describeCamera(){
 cameraButton.textContent=useFirstPerson?'Angled view':'First-person view';
 cameraButton.title='Switch to the '+(useFirstPerson?'angled':'first-person')+' camera';
}
describeCamera();
cameraButton.onclick=()=>{
 if(interiors.current)return;
 useFirstPerson=!useFirstPerson;run.firstPerson=useFirstPerson;describeCamera();
 mouse.clearTarget();returnToTraveller();startAim();$('view').focus({preventScroll:true});
};
const surveyOffset=new T.Vector3();
let zoomHeight=innerWidth<720?7.6:9.0;
const cameraAnchor=new T.Vector3(player.x,player.y,player.z),cameraTarget=new T.Vector3();
const canvas=renderer.domElement,ray=new T.Raycaster(),cursor=new T.Vector2();
const ground=new T.Plane(new T.Vector3(0,1,0),0),groundPoint=new T.Vector3();
const traveller=group(player.x,player.z),travellerRig=actorSprite(traveller,{id:'self',color:0x356d79});
let aiming=false,cursorReady=false;
let hovered=null,nextPick=0;
function pick(accept){
 ray.setFromCamera(cursor,camera);
 const stage=interiors.current?interiors.scene:scene;
 const hit=ray.intersectObjects(pickables.filter(g=>g.visible&&g.parent===stage&&accept(g.userData.entity)),true).find(({object})=>sceneObjectVisible(object));if(!hit)return null;
 const previousFar=ray.far;ray.far=hit.distance-.02;
 const blocked=!interiors.current&&staticBlockers.some(({mesh,bounds})=>{
  if(!ray.ray.intersectsBox(bounds))return false;
  return sceneObjectVisible(mesh)&&ray.intersectObject(mesh,false).length>0;
 });
 ray.far=previousFar;if(blocked)return null;
 let g=hit.object;while(g&&!g.userData.entity)g=g.parent;return g&&{entity:g.userData.entity,point:hit.point};
}
function aimOnGround(){
 ray.setFromCamera(cursor,camera);
 ground.constant=-player.y;
 const distance=ray.ray.distanceToPlane(ground);
 ray.ray.at(inFirstPerson()?Math.min(64,distance??64):(distance??64),groundPoint);
 return {dx:groundPoint.x-player.x,dz:groundPoint.z-player.z};
}
function projectileAim(){
 const hit=pick(e=>e.projectileTarget||e.faction==='hostile'&&e.props.HEALTH>0);
 let point=hit?.point,dx,dy=0,dz;
 if(!point&&inFirstPerson()){
  ground.constant=-player.y;
  ray.ray.at(Math.min(64,ray.ray.distanceToPlane(ground)??64),groundPoint);
  point=groundPoint;
 }
 if(point){dx=point.x-player.x;dy=point.y-player.y-eyeHeight;dz=point.z-player.z;}
 else ({dx,dz}=aimOnGround());
 const distance=Math.hypot(dx,dy,dz);
 return distance>.12?{dx:dx/distance,dy:dy/distance,dz:dz/distance,target:hit?.entity.id}:{dx:Math.sin(heading),dy:0,dz:Math.cos(heading)};
}
function followPlayer(dt){
 cameraButton.hidden=!!interiors.current;
 corridorAxis=interiors.current||useFirstPerson||surveyOffset.lengthSq()>0?null:streetCorridor(buildings,player,corridorAxis);
 const nextCamera=interiors.current?roomCamera:useFirstPerson?firstPerson.camera:corridorAxis?angledStreet.camera:outdoorCamera;
 if(nextCamera!==camera){
  camera=nextCamera;
  $('view').setAttribute('aria-label',interiors.current?'Room view of Alderwick':inFirstPerson()?'First-person view of Alderwick and the Greywood':'Angled view of Alderwick and the Greywood');
  if(!inFirstPerson())cursorReady=false;
  mouse.setFirstPerson(inFirstPerson());syncAimUI();
 }
 if(interiors.current){
  const {b}=interiors.current,aspect=innerWidth/innerHeight;
  const halfHeight=Math.max((b.d+3.4)/1.8,(b.w+2.4)/(2*aspect));
  Object.assign(roomCamera,{top:halfHeight,bottom:-halfHeight,right:halfHeight*aspect,left:-halfHeight*aspect});
  roomCamera.updateProjectionMatrix();
  const x=b.x+surveyOffset.x,z=b.z+.38+surveyOffset.z;
  roomCamera.position.set(x,22,z+6.2);roomCamera.lookAt(x,0,z);roomCamera.updateMatrixWorld();
  return;
 }
 cameraTarget.set(player.x,player.y*.7,player.z).add(surveyOffset);
 if(surveyOffset.lengthSq()>0||cameraAnchor.distanceToSquared(cameraTarget)>144||presentation.reducedMotion)cameraAnchor.copy(cameraTarget);
 else cameraAnchor.lerp(cameraTarget,1-Math.exp(-dt*9));
 if(inFirstPerson()){firstPerson.update(player);return;}
 if(camera===angledStreet.camera)angledStreet.update(player,dt,presentation.reducedMotion,corridorAxis);
 else{
  const setback=Math.max(1,zoomHeight/18);
  camera.position.copy(cameraAnchor).addScaledVector(cameraOffset,setback);
  camera.lookAt(cameraAnchor);
  camera.updateMatrixWorld();
 }
 if(!cursorReady){
  if(lessonStage()==='practice'&&distance(dummy)<10)cameraTarget.set(dummy.x,dummy.y+1.6,dummy.z);
  else cameraTarget.set(player.x+Math.sin(heading)*5,player.y,player.z+Math.cos(heading)*5);
  cameraTarget.project(camera);
  cursor.set(cameraTarget.x,cameraTarget.y);
  $('reticle').style.left=(cursor.x*.5+.5)*100+'%';
  $('reticle').style.top=(.5-cursor.y*.5)*100+'%';
 }
}
function activeFormula(){
 return workings.ready?.formula;
}
let wardPreviewKey,wardPreviewNode;
function drawWardGuide(paused){
 const selection=workings.ready?.selection,formula=activeFormula(),slot=selection?.id;
 const key=formula&&slot+'|'+formula;
 if(key!==wardPreviewKey){
  wardPreviewKey=key;wardPreviewNode=null;
  if(/^(?:\s|#[^\n]*\n)*WARD\b/i.test(formula||'')){
   try{wardPreviewNode=prepareCast(progress,objects,undefined,{...selection,aimProjectiles:true}).body[0];}catch{}
  }
 }
 const node=pending?.next?.node||wardPreviewNode;
 let placement;
 if(!paused&&mouse.mode==='cast'&&mouse.over&&node?.op==='WARD'){
  try{placement=Field.wardPlacement(field,node,aimOnGround());}catch{}
 }
 spellEffects.guideWard(placement);
}
function syncAimUI(){
 $('resume').hidden=aiming||!!conversation||!!document.querySelector('dialog[open]');
 $('captureHelp').textContent=inFirstPerson()?'WASD move · F interact · Click the scene to capture':'WASD move · Q switches Select and Cast · Esc pause';
 $('reticle').hidden=!aiming||!!conversation||!!document.querySelector('dialog[open]');
}
function releaseAim(keepLock=false){
 aiming=false;pressed.clear();walkMotor.reset();mouse.suspend(keepLock);mouse.update(()=>true);
 weave.reset();
 setRuneInput(null);
 syncAimUI();
}
function startAim(){
 if(aiming||conversation||document.querySelector('dialog[open]'))return;
 aiming=true;mouse.resume();
 $('view').focus({preventScroll:true});
 syncAimUI();
}
$('resumeAim').onclick=startAim;
function pointCursor(event){
 cursorReady=true;
 cursor.set(event.clientX/innerWidth*2-1,1-event.clientY/innerHeight*2);
 $('reticle').style.left=event.clientX+'px';
 $('reticle').style.top=event.clientY+'px';
 nextPick=0;
}
function returnToTraveller(resetView=false){
 if(resetView&&inFirstPerson())firstPerson.recenter();
 surveyOffset.set(0,0,0);cameraAnchor.set(player.x,player.y*.7,player.z);followPlayer(0);needsRender=true;
}
const mouse=setupPointer({canvas,enabled:()=>aiming&&runeInput===null&&!conversation&&!document.querySelector('dialog[open]'),point:pointCursor,
 pick:()=>pick(e=>e.props?.HEALTH!==0),cast:castActive,
 recenter:returnToTraveller,redraw:()=>{needsRender=true;nextPick=0;},focus:()=>$('view').focus({preventScroll:true}),
 firstPerson:useFirstPerson,look:(dx,dy)=>{firstPerson.look(dx,dy);firstPerson.update(player);},
 wheelMove:wheel.move,onUnlock:()=>{wheel.cancel();releaseAim();$('resumeAim').focus();},
 pan(dx,dy){
  const metres=2*camera.top/innerHeight;
  if(interiors.current){
   const {w,d}=interiors.current.b;
   surveyOffset.x=T.MathUtils.clamp(surveyOffset.x-dx*metres,-w/4,w/4);
   surveyOffset.z=T.MathUtils.clamp(surveyOffset.z-dy*metres,-d/4,d/4);
   followPlayer(0);needsRender=true;return;
  }
  const forward=walkingInput(cameraHeading,{forward:1}),right=walkingInput(cameraHeading,{strafe:1});
  const vertical=dy*metres*cameraOffset.length()/cameraOffset.y;
  surveyOffset.x=T.MathUtils.clamp(surveyOffset.x-right.x*dx*metres+forward.x*vertical,-worldHalf-player.x,worldHalf-player.x);
  surveyOffset.z=T.MathUtils.clamp(surveyOffset.z-right.z*dx*metres+forward.z*vertical,-worldHalf-player.z,worldHalf-player.z);
  followPlayer(0);needsRender=true;
 }});
function resize(){
 needsRender=true;
 presentation.resize(innerWidth,innerHeight);
 firstPerson.resize(innerWidth,innerHeight);mouse.resize();
 angledStreet.resize(innerWidth,innerHeight);
 const halfHeight=zoomHeight;
 outdoorCamera.top=halfHeight;outdoorCamera.bottom=-halfHeight;
 outdoorCamera.right=halfHeight*innerWidth/innerHeight;outdoorCamera.left=-outdoorCamera.right;
 outdoorCamera.updateProjectionMatrix();
 if(interiors.current)followPlayer(0);
 cursorReady=false;
}
canvas.addEventListener('wheel',event=>{
 event.preventDefault();
 if(aiming&&adjustMagnitude(event))return;
 if(interiors.current)return;
 if(inFirstPerson())return;
 zoomHeight=T.MathUtils.clamp(zoomHeight*Math.exp(T.MathUtils.clamp(event.deltaY,-200,200)*.0025),6,4800);
 camera.far=150+zoomHeight*5;
 camera.top=zoomHeight;camera.bottom=-zoomHeight;camera.right=zoomHeight*innerWidth/innerHeight;camera.left=-camera.right;camera.updateProjectionMatrix();
 followPlayer(0);needsRender=true;
},{passive:false});
window.addEventListener('resize',resize);resize();followPlayer(0);
function openDialog(id){$(id).showModal();releaseAim();}
function openFairPrologue(){
 const art=$('prologue').querySelector('.prologue-art');
 if(!art.hasAttribute('src'))art.src=art.dataset.src;
 openDialog('prologue');
}
$('helpButton').onclick=()=>openDialog('help');
for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',()=>{syncAimUI();if(!$('resume').hidden)$('resumeAim').focus({preventScroll:true});});
$('readPrologue').onclick=()=>{$('help').close();openFairPrologue();};
if(bookOne){
 const ageOpening=setupAgeOpening({progress,sound,save,road:false,onOpen:releaseAim,onClose:startAim});
 $('readPrologue').textContent='Replay the Age of Embers';
 $('readPrologue').onclick=()=>{$('help').close();ageOpening.open({again:true});};
 $('help').querySelector('p').textContent='Follow the town signs or open the map to find the Willow Inn, forge, mill, and shrine. Press Esc to release the mouse and use the toolbar.';
}
$('enterTown').onclick=()=>{$('prologue').close();startAim();};
$('prologue').addEventListener('close',()=>{
 if(!progress.flags.prologueSeen){
  progress.flags.prologueSeen=true;
  if(!progress.trackedQuest&&!progress.flags.millAwake&&!progress.flags.contract)progress.trackedQuest='town';
  save();
 }
});
$('storyComplete').addEventListener('close',returnFromMagic);
function lessonStage(){
 if(bookOne)return null;
 const flags=progress.flags;
 if(flags.tutorialDone||(!flags.tutorialStarted&&(flags.contract||flags.millAwake)))return null;
 if(!flags.tutorialPractice)return 'practice';
 if(!flags.tutorialDodge)return 'dodge';
 return progress.tutorialRecipe&&progress.custom.some(recipe=>recipe.id===progress.tutorialRecipe)?'light':'write';
}
function currentObjective(){
 if(inCellar){
  if(progress.flags.bookCellarLit)return {title:'Return upstairs',fieldHint:townJobReport(progress,'cellar')?'Use the stairs and tell Elara the cask reads “Winter Press.”':'Use the stairs to return to the Willow Inn.'};
  const ready=workings.ready;
  let fieldHint='Return upstairs and ask Elara about the dark cellar, or ready a light in your Grimoire (G).';
  if(field.effects.some(effect=>effect.op==='EMIT'&&insideFootprint(cellarSite,objects[effect.id]||player)))fieldHint='Bring the light close to the large cask across from the stairs.';
  else if(/^luma\b/i.test(aethariPhrase(ready?.formula||'')||'')){
   fieldHint=player.props.AETHER===0?'Out of aether. Go upstairs to rent a room, or draw from the town well.':
    `${mouse.mode==='cast'?'Click':'Press Q for Cast, then click'} to cast ${ready.name}. Bring the light to the far cask.`;
  }
  return {title:'Read the chalk on the cider cask',fieldHint};
 }
 if(publicRun&&(!progress.bookTracked||progress.bookTracked==='arrival'||progress.bookTracked==='night'&&progress.flags.bookNightWitness))return releaseObjective(progress);
 if(bookOne){
  const objective=bookObjective(progress);
  return progress.bookTracked==='forge'&&['odo','forge_coals'].includes(objective.target)&&!conversation?{...objective,fieldHint:objective.hint}:objective;
 }
 switch(lessonStage()){
  case 'practice':return {title:'Practice your aim',label:'Practice dummy',target:'dummy',hint:'Use 1–8 to equip a spell. Press Q for Cast, then click the dummy.'};
  case 'dodge':return {title:'Make room to move',label:'Practice dummy',target:'dummy',hint:'Hold a direction and press C to dodge. In a fight, wait for the warning ring and move out before the strike.'};
  case 'write':return {title:'Write your first spell',label:'Millrace eye',target:'mill_eye',hint:'A spell is a set of instructions. Choose how bright your light will be and how long it will last.'};
  case 'light':return {title:'Bring light to the millrace',label:'Millrace eye',target:'mill_eye',hint:'Follow the gold marker to the brass eye. Stand close to the glass and cast your lesson spell. See what the mill does with the light.'};
  default:return objective(progress);
 }
}
function recordPracticeHit(){
 if(lessonStage()==='practice'){progress.flags.tutorialPractice=true;save();refreshHUD();}
}
function lessonFormula(){
 return 'EMIT LIGHT AT SELF WITH '+$('lessonBrightness').value+' lm FOR '+$('lessonDuration').value+' s';
}
function previewLesson(){
 const formula=lessonFormula();
 $('lessonFormula').textContent=formula;
 try{
  const plan=prepareFrontier({source:formula});
  const cost=Field.quote(field,plan.body[0]).cost;
  $('lessonCost').textContent='Costs '+cost.toFixed(1)+' aether. The light dims with distance.';
 }catch(error){$('lessonCost').textContent=error.message;}
}
$('lessonForm').oninput=previewLesson;
$('lessonForm').onsubmit=event=>{
 event.preventDefault();
 try{
  const id=saveRecipe(progress,$('lessonName').value,lessonFormula(),objects);
  progress.tutorialRecipe=id;
  $('lessonError').textContent='';$('spellLesson').close();
  waypoint=null;routes.value='';
  updateAfterAction('Your spell is in the grimoire. Follow the gold marker to the millrace eye.');
 }catch(error){$('lessonError').textContent=error.message;}
};
$('lessonAction').onclick=()=>{
 const stage=lessonStage();
 if(stage==='write'){previewLesson();openDialog('spellLesson');}
 if(stage==='light')castRecipe(progress.tutorialRecipe);
};
$('skipLesson').onclick=()=>{
 progress.flags.tutorialDone=true;
 updateAfterAction('Follow the gold marker to your current quest. Replay the tutorial from Help.');
};
$('startLesson').onclick=()=>{
 progress.flags.tutorialStarted=true;progress.flags.tutorialDone=false;
 progress.flags.tutorialPractice=false;progress.flags.tutorialDodge=false;
 delete progress.tutorialRecipe;waypoint=null;routes.value='';
 $('help').close();save();refreshHUD();
};
function journal(){
 renderDialogueLog($('dialogueLog'),progress.dialogue);
 if(bookOne){
  const stone=progress.bridge.inscription==='attuned'?['Standing stone\nKeth Torr Tov · Push the selected object away.']:[];
  const jobs=bookTracks.slice(1).map(bookTracked=>bookObjective({...progress,bookTracked}));
  $('bookQuest').value=progress.bookTracked||'arrival';
  $('entries').textContent=[...caravanNotes(progress),...stone,...jobs.map(job=>`${job.title}\n${job.hint}`)].join('\n\n');
  openDialog('book');return;
 }
 const river=tideObjective(progress),contract=guildObjective(progress),sluice=sluiceObjective(progress),inquiry=townObjective(progress);
 $('trackRiver').setAttribute('aria-pressed',String(trackedQuest(progress)==='river'));
 $('trackGuild').setAttribute('aria-pressed',String(trackedQuest(progress)==='guild'));
 $('trackSluice').setAttribute('aria-pressed',String(trackedQuest(progress)==='sluice'));
 $('trackSluice').hidden=!progress.flags.sluiceStarted;
 $('trackTown').setAttribute('aria-pressed',String(trackedQuest(progress)==='town'));
 const lowerReach=progress.flags.sluiceStarted?['',sluice.title,sluice.hint,field.water+' L in your waterskin',...(progress.flags.sluiceSecured?['','Keeper’s ledger',keeperLedger]:[])]:[];
 $('entries').textContent=[inquiry.title,inquiry.hint,'',river.title,river.hint,...(progress.flags.keeperNote?['','Keeper’s note',keeperAdvice]:[]),...lowerReach,'',contract.title,contract.hint,'','Eastfield deliveries',freightReport(),'','Your pack',...Object.entries(progress.bag).filter(([,v])=>v>0).map(([k,v])=>v+' '+(itemNames[k]||k)),'','Your workings',...learnedRecipes(progress).map(r=>r.name),'','Words of power',progress.words.join(', ')].join('\n');
 openDialog('book');
}
$('journal').onclick=journal;
for(const [title,entry] of townChronicle){
 const heading=document.createElement('h3'),copy=document.createElement('p');
 heading.textContent=title;copy.textContent=entry;$('chronicle').append(heading,copy);
}
const places=[...buildings,...outlyingPlaces];
let waypoint=null;
const routes=$('destination');
routes.add(new Option('Current quest',''));
if(!bookOne){
 for(const site of [millEye,keeperNote,headstone,catchBasin,windlass,...labTanks.map(t=>t.tank)])routes.add(new Option(site.name,site.id));
 for(const e of registry.filter(e=>e.talkable))routes.add(new Option(e.name+' · '+e.kind,e.id));
}
for(const b of bookOne?buildings.filter(b=>bookLandmarks[b.id]):places)routes.add(new Option(b.name,'place_'+b.id));
if(bookOne)routes.add(new Option('Maeron Vale','sage'));
routes.onchange=()=>{waypoint=routes.value;drawMap();};
function trackQuest(quest){
 progress.trackedQuest=quest;waypoint=null;routes.value='';fieldHud.clear();
 if($('book').open)$('book').close();
 save();refreshHUD();$('view').focus({preventScroll:true});
}
$('trackRiver').onclick=()=>trackQuest('river');
$('trackGuild').onclick=()=>trackQuest('guild');
$('trackSluice').onclick=()=>trackQuest('sluice');
$('trackTown').onclick=()=>trackQuest('town');
if(bookOne){
 $('bookQuestPicker').hidden=false;
 const select=$('bookQuest');
 for(const track of bookTracks)select.add(new Option(bookTrackLabels[track],track));
 select.onchange=()=>{progress.bookTracked=select.value;waypoint=null;routes.value='';save();refreshHUD();};
 for(const [name,id] of [['Ivo’s exchange','ivo'],['Aether well','well'],['Wayfarer’s tablet','wayfarers_tablet'],['Forge boiler','forge_boiler'],['Shrine lantern','shrine_lens'],
  ...Object.values(research).flatMap(trial=>[[trial.name,trial.station],[trial.applicationName,trial.application]])])routes.add(new Option(name,id));
}
$('bookTrade').addEventListener('close',returnFromMagic);
const chapters={river:'The High River',guild:'Adventurers’ Guild',sluice:'The Lower Sluice',town:'The Turning Fair'};
const trackLabels={river:'Track High River',guild:'Track Guild',sluice:'Track Lower Sluice',town:'Track the missing seal'};
function nextQuest(){
 const choices=progress.flags.sluiceStarted?['town','river','guild','sluice']:['town','river','guild'];
 return choices[(choices.indexOf(trackedQuest(progress))+1)%choices.length];
}
$('switchQuest').onclick=()=>trackQuest(nextQuest());
$('radarButton').onclick=()=>$('mapButton').click();
function drawRadar(){
 const ctx=$('radar').getContext('2d'),dest=getDestination(),scale=2;
 ctx.fillStyle='#243d33';ctx.fillRect(0,0,160,160);
 const x=v=>80+(v-player.x)*scale,z=v=>80+(v-player.z)*scale;
 ctx.fillStyle='#a99670';ctx.fillRect(0,z(0)-3,160,6);ctx.fillRect(x(0)-3,0,6,160);
 ctx.fillStyle='#357a82';ctx.fillRect(x(-86.5),0,31*scale,160);
 ctx.fillStyle='#778977';for(const b of places)ctx.fillRect(x(b.x-b.w/2),z(b.z-b.d/2),b.w*scale,b.d*scale);
 for(const e of enemyVisuals.values()){if(!e.g.visible)continue;ctx.fillStyle='#ff877a';ctx.fillRect(x(e.g.position.x)-2,z(e.g.position.z)-2,4,4);}
 if(dest){
  const dx=x(dest.x)-80,dz=z(dest.z)-80,k=Math.min(1,62/(Math.hypot(dx,dz)||1));
  ctx.save();ctx.translate(80+dx*k,80+dz*k);ctx.rotate(Math.atan2(dx,-dz));ctx.fillStyle='#ffdb79';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.restore();
  $('bearing').textContent=dest.name+' · '+Math.round(distance(dest))+' m';
 }
 ctx.save();ctx.translate(80,80);ctx.rotate(Math.PI-heading);ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4,5);ctx.lineTo(-4,5);ctx.closePath();ctx.fill();ctx.restore();ctx.fillText('N',76,13);
}
function getDestination(){if(waypoint){const b=places.find(b=>'place_'+b.id===waypoint);const chosen=b?{name:b.name,doorway:b.id,...(b.approach||{x:b.x,z:b.z+b.d/2+1})}:registry.find(e=>e.id===waypoint);if(chosen&&distance(chosen)>(chosen.doorway?1:2.7))return chosen;waypoint=null;routes.value='';}const q=currentObjective();return registry.find(e=>e.id===q.target)||enemies.find(e=>e.id===q.target)||(!publicRun?registry.find(e=>e.id==='sera'):null);}
function drawMap(){
 const c=$('mapCanvas'),ctx=c.getContext('2d'),sx=x=>30+(x+75)*3.4,sz=z=>185+z*3.25;
 paintMapBase(ctx,c.width,c.height,sx,sz,progress.seed);
 ctx.font='11px Georgia';ctx.textAlign='center';
 for(const b of publicRun?buildings:places){
  const x=sx(b.x-b.w/2),y=sz(b.z-b.d/2),w=b.w*3.4,h=b.d*3.25;
  ctx.fillStyle=bookOne&&bookLandmarks[b.id]?'#99634c':'#786d58';ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#584a3a';ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);
  ctx.strokeStyle='#dfc6966b';ctx.beginPath();ctx.moveTo(x+1,y+h*.46);ctx.lineTo(x+w-1,y+h*.46);ctx.stroke();
  const bookName=({inn:'Willow',smith:'Forge',mill:'Mill',temple:'Shrine',exchange:'Exchange'})[b.id];
  const name=publicRun?bookName||'':bookOne&&bookName||({guild:'Guild',exchange:'Exchange',manor:'Ashcombe',smith:'Smithy',herbalist:'Garden',tower:'Lye Glass',merchant_manor:'Vane',hall:'Hall',docks:'Quay',fair:'Fair',farm:'Farm',apothecary:'Apoth.'})[b.id]||b.role;
  ctx.fillStyle='#f0e1bd';ctx.fillText(name,sx(b.x),sz(b.z)+3);
 }
 ctx.fillStyle='#413828';ctx.font='italic 17px Georgia';ctx.fillText('Greywood',sx(85),sz(-36));
 ctx.font='12px Georgia';ctx.fillText('East gate',sx(45),sz(7));if(!publicRun)ctx.fillText('Old watchtower',sx(112),sz(-15));ctx.fillText('N',sx(-48),24);
 if(progress.flags.sluiceStarted){
  ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx(sluiceSite.trail[0].x),sz(0));
  for(const {x,z} of [...sluiceSite.trail,windlass])ctx.lineTo(sx(x),sz(z));
  ctx.stroke();
  ctx.fillText('Lower sluice',sx(windlass.x),sz(windlass.z+6));
 }
 for(const e of Object.values(objects).filter(o=>o.faction==='hostile'&&o.props.HEALTH>0)){
  ctx.beginPath();ctx.arc(sx(e.x),sz(e.z),e.type==='boss'?5:3,0,Math.PI*2);ctx.fillStyle='#e79b7d';ctx.fill();
 }
 const dest=getDestination();
 if(dest){ctx.strokeStyle='#efd08d';ctx.beginPath();ctx.arc(sx(dest.x),sz(dest.z),8,0,Math.PI*2);ctx.stroke();}
 ctx.fillStyle='#28494a';ctx.beginPath();ctx.arc(sx(player.x),sz(player.z),5,0,Math.PI*2);ctx.fill();ctx.fillText('You',sx(player.x),sz(player.z)+18);
}
let resumeAfterMap=false;
$('mapButton').onclick=()=>{resumeAfterMap=aiming;drawMap();openDialog('map');};
$('map').addEventListener('close',()=>{if(resumeAfterMap)startAim();resumeAfterMap=false;});
$('track').onclick=()=>{waypoint=null;routes.value='';$('mapButton').click();};
questPin.onclick=()=>$('mapButton').click();
function routeMarker(dest){
 if(!dest)return null;
 const gates=[{name:'East gate',x:45,z:0,inside:player.x<43,outside:player.x>48,there:dest.x>48,here:dest.x<43},
  {name:'West gate',x:-45,z:0,inside:player.x>-43,outside:player.x<-48,there:dest.x<-48,here:dest.x>-43},
  {name:'South gate',x:0,z:45,inside:player.z<43,outside:player.z>48,there:dest.z>48,here:dest.z<43}];
 const gate=gates.find(g=>g.outside&&g.here)||gates.find(g=>g.inside&&g.there);
 if(gate)return gate;
 const door=dest.doorway||(dest.inside&&dest.building)||(dest.id==='cellar_hatch'&&'inn');
 const building=door&&buildings.find(b=>b.id===door);
 if(building)return doorwayMarker(building,player);
 return dest;
}
function updateQuestPin(){
 const dest=getDestination(),marker=routeMarker(dest);
 if(!marker){questPin.hidden=true;return;}
 positionPin(questPin,marker.x,2.8+(marker.y||0),marker.z,true,true);
 const name=marker!==dest?marker.name:waypoint?dest.name:currentObjective().label;
 questPin.textContent=(questPin.classList.contains('offscreen')?'› ':'')+name+' · '+Math.round(distance(marker))+' m';
}
document.addEventListener('keydown',event=>{
 if(document.querySelector('dialog[open]')||event.metaKey||event.ctrlKey)return;
 if(event.key==='Alt'&&mouse.key(event))return;
 if(event.altKey)return;
 const key=event.key.toLowerCase();
 if(conversation){
  if(!event.repeat&&(key==='escape'||key==='f'))closeConversation();
  return;
 }
 if(aiming&&runeInput!==null){if(!event.repeat)runeKeydown(event);return;}
 if(event.repeat)return;
 if(key==='k'){prepared();return;}
 if(key==='g'){glossary();return;}
 if(key==='j')journal();
 if(key==='m')$('mapButton').click();
 if(key==='escape')releaseAim();
 if(!aiming)return;
 if(wheel.down(event))return;
 if(event.code==='Backquote'&&event.shiftKey){event.preventDefault();pressed.clear();mouse.suspend(mouse.locked);mouse.resume();setRuneInput('');return;}
 if(mouse.key(event))return;
 if(weave.down(event))return;
 if(key==='home'){event.preventDefault();returnToTraveller(true);return;}
 if(key==='backspace'){
  event.preventDefault();
  const released=Field.release(field);
  if(pending||timedWorking||released){pending=null;timedWorking=null;say('Released the active workings.');refreshHUD();}
  return;
 }
 if(['arrowup','arrowdown','arrowleft','arrowright',' ','tab'].includes(key))event.preventDefault();
 pressed.add(key);
 if(key==='f')interact();
 if(key==='r')useTonic();
 if(key==='t')$('lessonAction').click();
 const binding=progress.castingKeys.indexOf(eventCastingKey(event));
 if(binding>=0&&binding<slotCount)equipSlot(binding);
 if(binding>=slotCount&&mouse.mode!=='explore'&&equipSlot(binding-slotCount))castActive();
 if(key==='enter'&&event.target===$('view')&&mouse.mode!=='explore')castActive();
 if(key==='c'&&field.time>=dodgeReady){
  sound.cue('dodge');dodgeTime=.24;dodgeReady=field.time+.82;player.invulnerable=.38;
  const input=movementInput();dodgeVector=input.moving?input:{x:Math.sin(heading),z:Math.cos(heading)};
  dodgeStarted=field.time;dodgeDistance=0;
  dodgeFrom.set(player.x,player.y,player.z);dodgeTo.copy(dodgeFrom);
  if(!presentation.reducedMotion)spellEffects.burst(player,'DODGE',field.time,.54,4.4);
  if(lessonStage()==='dodge'){progress.flags.tutorialDodge=true;fieldHud.clear();save();refreshHUD();}
 }
});
document.addEventListener('keyup',e=>{pressed.delete(e.key.toLowerCase());mouse.up(e);if(!wheel.up(e)&&aiming)weave.up(e);});
window.addEventListener('blur',()=>{wheel.cancel();releaseAim();});
if(run.write)window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden){wheel.cancel();releaseAim();if(run.write)save();}});
let hudSlots='',interiorName='',hitMarkerUntil=0;
function refreshHUD(){
 $('health').value=player.props.HEALTH;$('healthText').textContent=Math.ceil(player.props.HEALTH)+' / 100';$('mana').value=player.props.AETHER;$('mana').toggleAttribute('data-low',player.props.AETHER<12);$('manaText').textContent=player.props.AETHER.toFixed(1)+' / 50';$('wealth').textContent=progress.gold+' crowns';$('tonics').textContent=(progress.bag.tonic||0)+' tonics · R';
 bakery(progress);restock(market(progress).tonic===4);const clock=villageClock(progress);$('clock').textContent='Day '+clock.day+' · '+String(clock.hour).padStart(2,'0')+':'+String(clock.minute).padStart(2,'0');
 const q=currentObjective(),dest=getDestination(),chapter=trackedQuest(progress);
 $('objectiveTitle').textContent=q.title;$('objectiveHint').textContent=q.hint;$('objectiveHint').hidden=!q.hint;$('track').textContent=dest?'Map · '+Math.round(distance(dest))+' m':'Map';$('district').textContent=interiorName||(bookOne&&player.x>39?'East gate':player.x>112&&player.z>3?'Lower sluice':player.x>96?'Old watchtower':player.x>48?'Greywood frontier':player.x<-45?'Lowwater Quay':player.z>45?'Southgate Fair':player.z<-9?'Charter Ward':player.z>24?'Southgate quarter':'Town square');$('chapter').textContent=bookOne?'The Whisper Beneath':chapters[chapter];
 const fieldHint=$('firstCastHint');fieldHint.hidden=!q.fieldHint;fieldHint.textContent=q.fieldHint||'';
 $('waterskin').hidden=!progress.flags.sluiceStarted;$('waterskin').textContent='Waterskin · '+Number(field.water.toFixed(2))+' / '+SpellEngine.wardWaterCapacity+' L';
 const ready=workings.ready;renderReadied($('weaveActive'),ready,progress.castingKeys);$('weaveKey').textContent=progress.quickWeaveKey;
 const key=ready?.slot+'|'+progress.slots.join(',')+'|'+progress.castingKeys.join(',')+'|'+progress.learned.join(',')+'|'+progress.custom.map(s=>s.id+':'+s.name).join(',');
 if(hudSlots!==key){
  hudSlots=key;$('hotbar').replaceChildren();
  progress.slots.forEach((id,i)=>{
   const spell=learnedRecipes(progress).find(s=>s.id===id);if(!spell)return;
   const b=document.createElement('button'),number=document.createElement('kbd'),name=document.createElement('span'),icon=document.createElement('span');
   number.textContent=progress.castingKeys[i];name.textContent=spell.name;name.className='spell-name';icon.className='spell-icon';
   const shapes={missile:'<path d="m5 19 14-14-4 10-10 4Zm4-4 6-6M4 9l3-3M12 21l3-3"/>',push:'<path d="M6 5q9 7 0 14M12 3q11 9 0 18M3 12h5"/>',water:'<path d="M12 2s-7 8-7 13a7 7 0 0 0 14 0c0-5-7-13-7-13Z M8 15q0 4 4 4"/>',fire:'<path d="M13 2c4 7-3 7 1 12 2-1 3-3 3-5 7 8 2 14-5 13C3 22 2 14 7 9c-1 5 1 5 2 6-2-6 4-8 4-13Z"/>'};
   icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(shapes[id]||'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>')+'</svg>';
   if(aethariPhrase(spell.formula))icon.replaceChildren(workingGlyph(spell.formula));
   const active=i===ready?.slot;
   b.classList.toggle('equipped',active);b.setAttribute('aria-pressed',String(active));b.style.setProperty('--spell',spell.color||'#a4aaa0');b.title=name.textContent+' · Cast '+progress.castingKeys[i+slotCount];b.append(number,icon,name);b.onclick=()=>equipSlot(i);b.setAttribute('aria-label','Slot '+(i+1)+': '+name.textContent);$('hotbar').append(b);
  });
 }
 $('interactionHint').textContent=conversation?'Esc · Leave conversation':surveyOffset.lengthSq()?'Home · Recenter view':!aiming?'M map · G grimoire · J journal':inFirstPerson()?'Click cast · Alt precision · '+$('wheelKey').textContent+' spell wheel':'Q switch click · Drag to pan';
 const sustained=field.effects.filter(e=>e.upkeep),upkeep=sustained.reduce((cost,e)=>cost+e.upkeep,0);
 $('workingStatus').hidden=!pending&&!timedWorking&&!upkeep;
 if(pending||timedWorking||upkeep){
  const timed=timedWorking?'Timed · '+Math.max(0,timedWorking.readyAt-field.time).toFixed(1)+' s':'';
  const activeLabel=sustained.length>1?'Sustained workings':sustained[0]?.op==='RING'?'Bound ring':'Bound light';
  $('workingStatus').textContent=[pending?'Chain in progress':'',timed,upkeep?`${activeLabel} · ${upkeep.toFixed(2)} ae/s`:'','Backspace release'].filter(Boolean).join(' · ');
 }
 $('openWorkshop').hidden=!progress.flags.vossTrained;
 const stage=lessonStage(),lessonButton=$('lessonAction');
 $('switchQuest').hidden=bookOne||!!stage;
 $('switchQuest').textContent=trackLabels[nextQuest()];
 $('chapter').textContent=stage?'Alderwick field lessons':$('chapter').textContent;
 $('lessonActions').hidden=!stage;
 lessonButton.hidden=stage!=='write'&&stage!=='light';
 lessonButton.textContent=stage==='write'?'T · Open spell lesson':'T · Cast lesson spell';
 const foe=engagedEnemy(player,hovered)?hovered:null;$('target').hidden=!foe;if(foe){$('targetName').textContent=foe.name+' · '+Math.ceil(foe.props.HEALTH)+' / '+foe.hp;$('targetHealth').max=foe.hp;$('targetHealth').value=foe.props.HEALTH;}
 const ev=progress.event,defense=field.sluiceDefense;$('event').hidden=!ev&&!defense;
 if(defense){$('eventTitle').textContent='Windlass · '+defense.caught+' / 3 bolts caught';$('eventHint').textContent='Watch the vents and hold the water wall over the bronze seam.';}
 else if(ev){$('eventTitle').textContent=ev.type==='fire'?'Trouble at the market':'Caravan on the east road';$('eventHint').textContent=ev.type==='fire'?'Aim Water Blast at the fire by the square and fire.':'Two wolves have stopped a merchant cart just outside the gate. Clear the road for a reward.';}
}
function handleSluiceBolt(shot,outcome){
 const result=resolveSluiceBolt(progress,field,shot,outcome);
 if(!result)return false;
 if(result.secured){sound.cue('discovery');updateAfterAction(result.message);}
 else say(result.message);
 return true;
}
field.onImpact=(victim,damage,shot,interrupted)=>{
 sound.cue('hit');
 if(handleSluiceBolt(shot,victim===windlass?'windlass':'struck player'))return;
 if(shot.owner==='self')hitMarkerUntil=field.time+.24;
 if(victim.boiler&&progress.flags.bookSteamClue){say(steamReading(victim.boiler));return;}
 if(victim.reading){say(victim.reading());return;}
 if(victim.id==='dummy'){
  victim.props.HEALTH=10000;
  if(!shot.radial)recordPracticeHit();
  say('Practice hit · '+damage.toFixed(0)+' impact. The same working will strike a beast.');
 }else if(victim.id==='self')say('A spore bolt hits for '+damage.toFixed(0)+'. Press C to dodge or R to heal.');
 else if(victim.combat){
  victim.flashUntil=field.time+.15;
  if(victim.props.HEALTH>0)say(victim.name+' · '+damage.toFixed(0)+' impact'+(interrupted?' · attack interrupted':''));
 }
};
field.onRelease=say;
field.onShotEnd=(shot,outcome)=>{
 if(outcome==='ward')sound.cue('WATER');
 if(handleSluiceBolt(shot,outcome))return;
 if(shot.owner==='self')say({range:'Miss · the spell reached its limit.',ground:'Miss · the spell struck the ground.',cover:'Shot blocked by cover.',ward:'Water Wall caught your shot.'}[outcome]);
 else if(outcome==='evaded')say('Dodged the spore bolt.');
 else if(outcome==='ward')say('Water Wall stopped the spore bolt.');
};
const effectsLayer=new T.Group();scene.add(effectsLayer);
const spellEffects=createSpellEffects(effectsLayer);
const grassDetail=meadowGrass(scene,random(progress.seed+729),spellEffects.groundWaves,(x,z)=>blocked(x,z,clearPaths,.16)||buildings.some(b=>insideFootprint(b,{x,z},.44))||Math.abs(x)>19&&Math.abs(z)<2.5||Math.abs(z)>18&&Math.abs(x)<2.5);
const dayMist=new T.Color(0x526456),nightMist=new T.Color(0x131f32);
const lifts=new Map(),liftGeo=new T.RingGeometry(.51,.61,12);
function showLift(o){
 let fx=lifts.get(o.id);if(!fx){
  const shadow=new T.Mesh(new T.CircleGeometry(.55,12),new T.MeshBasicMaterial({color:0x20303b,transparent:true,opacity:.55,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;scene.add(shadow);
  const ripple=new T.Mesh(liftGeo,new T.MeshBasicMaterial({color:0x97ffe1,side:T.DoubleSide,transparent:true,opacity:.85,depthWrite:false}));
  ripple.rotation.x=-Math.PI/2;scene.add(ripple);fx={shadow,ripple,tag:label('','lift-label')};lifts.set(o.id,fx);
 }
 fx.shadow.visible=fx.ripple.visible=true;fx.shadow.position.set(o.x,.13,o.z);
 fx.shadow.scale.setScalar(1/(1+.05*o.y));const phase=(anim*1.5)%1;fx.ripple.position.set(o.x,.17+phase*o.y,o.z);fx.ripple.scale.setScalar(.7+.4*phase);
 fx.tag.textContent='↑ '+o.y.toFixed(1)+' m';positionPin(fx.tag,o.x,o.y+(o.id==='self'||o.talkable?2.65:1.45),o.z);
}
const marker=new T.Vector3();
function positionPin(element,x,y,z,visible=true,clamp=false){
 marker.set(x,y,z).project(camera);
 const behind=marker.z>1||marker.z< -1;
 const out=behind||Math.abs(marker.x)>.92||Math.abs(marker.y)>.87;
 element.hidden=!visible||(!clamp&&out)||(behind&&!camera.isPerspectiveCamera);
 if(!element.hidden){
  if(behind){marker.x=marker.x>0?-.72:.72;marker.y=0;}
  const mx=clamp?T.MathUtils.clamp(marker.x,-.72,.72):marker.x,my=clamp?T.MathUtils.clamp(marker.y,-.45,.78):marker.y;
  element.style.left=(mx*.5+.5)*100+'%';element.style.top=(.5-my*.5)*100+'%';element.classList.toggle('offscreen',out);
 }
}
let prev=performance.now(),uiAt=0,saveAt=0,anim=0,footAt=0,combatMusicUntil=0,wasPaused=false;
function movementInput(dt=0){
 const input=pressed.sample(dt);
 return {...walkingInput(interiors.current?Math.PI:viewHeading(),input),forward:input.forward};
}
function frame(now){
 requestAnimationFrame(frame);const paused=mouse.mode==='explore'&&surveyOffset.lengthSq()>0||!aiming||!!conversation||!!document.querySelector('dialog[open]')||document.hidden;
 const tempo=document.hidden?0:wheel.slowdown ? .18 : paused?0:1,dt=T.MathUtils.clamp((now-prev)/1000,0,.04)*tempo;prev=now;anim+=dt;
 let travellerWalking=false;
 if(inFirstPerson())heading=firstPerson.heading;
 if(dt){
  const input=movementInput(dt),n=input.moving;
  if(n&&surveyOffset.lengthSq())returnToTraveller();
  let {x:dx,z:dz}=input;
  const speed=(pressed.has('shift')?6.8:4.2)+(progress.flags.cloak?.4:0),dodging=dodgeTime>0;
  if(dodging){dx=dodgeVector.x;dz=dodgeVector.z;dodgeTime=Math.max(0,dodgeTime-dt);}
  const canMove=(x,z)=>!obstacle(x,z)&&!npcVisuals.some(c=>Math.hypot(c.x-x,c.z-z)<.44&&Math.abs(c.y-player.y)<1.5);
  const lastX=player.x,lastZ=player.z;
  const backpedalling=inFirstPerson()&&input.forward<0&&!dodging;
  const moved=walkMotor.step(player,{x:dx,z:dz},dodging?18:speed*(backpedalling?.84:1),dt,canMove,dodging);
  if(dodging&&dodgeTime===0)walkMotor.reset();
  travellerWalking=moved>.001;
  if(travellerWalking&&!inFirstPerson())heading=Math.atan2(player.x-lastX,player.z-lastZ);
  if(dodging){
   dodgeDistance+=moved;
   dodgeTo.set(player.x,player.y,player.z);
   if(dodgeTime===0&&dodgeDistance>.45&&!presentation.reducedMotion)spellEffects.burst(player,'DODGE',field.time,.48,4.1);
  }
  if(travellerWalking&&player.y<.1&&anim>=footAt){sound.cue('step');footAt=anim+(pressed.has('shift')?.28:.4);}
  player.armour=progress.flags.armour?.8:1;
  Field.tick(field,dt);
  for(const station of researchStations)station.update();
  if(boiler){
   steamVane.rotation.z=boiler.boiler.vane*1.05;
   if(recordSteamProof(progress,boiler.boiler)){
    sound.cue('discovery');updateAfterAction('Captured vapour lifts the vane. Read the inscription beneath the catch.');
   }
   soot.scale.y=Math.max(.05,shrineLens.props.SOOT);
   if(shrineLens.props.SOOT===0&&!progress.flags.bookSteamLensClean){
    soot.visible=false;shrineLens.description='The clean glass reveals a scratched dedication.';
    progress.flags.bookSteamLensClean=true;updateAfterAction('Steam lifts the soot from the shrine lantern. Its dedication is legible.');
   }
  }
  if(forge){
   forge.draw();kindling.draw();
   if(checkForge(progress,forge.bed)){
    sound.cue('discovery');finishJobReading('forge',`The forge is lit. Earned ${townJobRewards.forge} crowns. Speak to Edric beside the coals.`);
   }
   if(inCellar&&checkCellar(progress,ciderCask))finishJobReading('cellar',`The chalk reads “Winter Press.” Earned ${townJobRewards.cellar} crowns. Tell Elara upstairs.`);
   if(checkMill(progress,millAxle))finishJobReading('mill',`The mill catches and runs. Earned ${townJobRewards.mill} crowns.`);
   if(bookWheel)bookWheel.rotation.z=-millAxle.shaft.angle;
   beanLeaves.scale.y=.35+garden.props.GROWTH;
  }
  const sluiceUpdate=stepSluiceDefense(field);if(sluiceUpdate)say(sluiceUpdate);
  const waterTime=presentation.reducedMotion?0:anim;
  animateRiver(waterTime);
  animateCanal(waterTime);
  lens.rotation.y=anim*.6; lens.material.emissiveIntensity=progress.flags.millAwake?1.4:Math.min(1,(millEye.props.BRIGHTNESS-12)*.22+.08);
  const litDuringLesson=millEye.props.BRIGHTNESS>=13.5&&lessonStage()==='light';
  const discovery=advanceRiver(progress,millEye.props.BRIGHTNESS,headstone.y);
  if(discovery){
   sound.cue('discovery');spellEffects.burst(progress.flags.riverReturned?headstone:millEye,'WATER',field.time,1.45,3.4);
  }
  if(litDuringLesson){
   progress.flags.tutorialDone=true;
   updateAfterAction(discovery||'The glass catches your light. Your spell works. Follow the gold marker to continue.');
  }else if(discovery)updateAfterAction(discovery);
  if(progress.flags.millAwake)millWheel.rotation.z-=dt*1.4;
  updateRiverScenery();
  if(medicineCart.y>=.5&&market(progress).tonic>4){
   progress.flags.cartMended=true;progress.flags.contract=true;updateAfterAction('Alden seats the wheel. Ada unloads the medicine and drops her tonic price to four crowns. Sera still needs two duskfangs to secure the road.');
  }
  const hpBefore=player.props.HEALTH;stepEnemies(field,progress,dt,{blocked:obstacle,notify:say});if(player.props.HEALTH<hpBefore)sound.cue('hit');stepEvent();if(checkMedicineDeadline(progress))updateAfterAction('The infirmary bell rings. The medicine missed its run. Tomas hires a night nurse; beds now cost eight crowns. You can still clear the road.');
  if(pending&&field.time>=pending.readyAt)pending=stepWorking(pending);
  if(timedWorking&&field.time>=timedWorking.readyAt)timedWorking=stepWorking(timedWorking);
  if(player.props.HEALTH<=0){inCellar=false;player.x=4;player.z=21;player.y=0;player.props.HEALTH=75;player.invulnerable=3;player.vx=player.vy=player.vz=0;field.shots=[];field.wards=[];Field.release(field);cancelSluiceDefense(field);pending=timedWorking=null;say('The watch brings you back to the guild. Your discoveries and collected spoils are safe.');save();}
 }
 for(const [id,g] of visuals){const o=objects[id];g.position.set(o.x,o.y||0,o.z);if(o.movable){const b=boxes.find(b=>b.id===id);if(b){b.x=o.x;b.z=o.z;}}}
 for(const {tank,water,capacity} of labTanks){
  const height=.85*tank.props.VOLUME/capacity;
  water.scale.y=Math.max(.012,height);water.position.y=.36+height/2;
 }
 const inside=inCellar?cellarShell:enteredBuilding(shells,player,interiors.current===cellarShell?null:interiors.current);
 if(inside!==interiors.current){
  surveyOffset.set(0,0,0);
  pressed.clear();walkMotor.reset();
  cameraAnchor.set(player.x,player.y*.7,player.z);document.body.classList.toggle('inside-room',!!inside);
  mouse.clearTarget();needsRender=true;nextPick=0;
 }
 interiors.sync(inside,inside?[traveller,effectsLayer,halo,...registry.filter(e=>e.g&&insideFootprint(inside.b,e)).map(e=>e.g)]:[]);
 followPlayer(dt);
 const hour=(8+progress.playTime/30)%24,{daylight,skyLight}=daylightAt(hour);
 region.update(cameraAnchor.x,cameraAnchor.z,zoomHeight*2,skyLight);
 scene.fog.density=.009/Math.max(1,zoomHeight/18);
 traveller.position.set(player.x,player.y,player.z);
 traveller.visible=!inFirstPerson();
 travellerRig.update(camera,heading,travellerWalking,anim);
 for(const e of npcVisuals){let walking=false;
  if(e.id==='carrier'&&dt&&e.y<.05){
   e.sack.visible=bakery(progress).cargo>0;
   const pos=carrierPosition(progress.playTime),dx=pos.x-e.x,dz=pos.z-e.z;
   walking=Math.hypot(dx,dz)>.001;
   if(walking)e.g.rotation.y=Math.atan2(dx,dz);
   e.x=pos.x;e.z=pos.z;
  }
  if(e.walker&&e!==conversation&&dt&&e.y<.05&&!field.effects.some(f=>f.id===e.id&&['MOVE','HOLD'].includes(f.op))){
   const hour=villageClock(progress).hour,working=hour>=7&&hour<19;
   const wx=working?e.baseX+Math.sin(anim*.13+e.baseX)*2:e.baseX;
   const wz=working?e.baseZ:32+Math.abs(e.baseX)*.15;
   const dx=wx-e.x,dz=wz-e.z,length=Math.hypot(dx,dz);
   if(length>.12){
    const step=Math.min(length,dt*.85),nx=e.x+dx/length*step,nz=e.z+dz/length*step;
    if(!obstacle(nx,nz,.25)&&Math.hypot(nx-player.x,nz-player.z)>.7){
     e.x=nx;e.z=nz;e.g.rotation.y=Math.atan2(dx,dz);walking=true;
    }
   }
  }
  e.g.position.set(e.x,e.y,e.z);if(!walking&&(!e.walker||conversation===e)&&distance(e)<8)e.g.rotation.y=Math.atan2(player.x-e.x,player.z-e.z);
 e.rig.update(camera,e.g.rotation.y,walking,anim,skyLight,presentation.detail);}
 for(const [id,v] of enemyVisuals){const e=objects[id],alive=e.props.HEALTH>0;v.g.visible=alive;v.g.position.set(e.x,e.y+(e.type==='spore'?.1+Math.sin(anim*3+e.home.x)*.15:Math.sin(anim*10)*.025),e.z);v.g.rotation.y=e.facing||0;v.g.scale.setScalar(e.flashUntil>field.time?1.08:1);if(alive)v.animate(e,anim+e.home.x);const winding=alive&&e.ai==='windup';if(winding&&!v.ring.visible&&distance(e)<22)sound.cue(e.type);v.ring.visible=winding;if(winding){const radius=e.type==='boss'?4.6:e.type==='spore'?.8:2.8;v.ring.position.set(e.attackX,.09,e.attackZ);v.ring.scale.setScalar(radius);v.ring.material.opacity=.25+.55*(1-e.timer/e.windupLength);}}
 updateLoot();animateAnimals(anim);
 for(const o of Object.values(objects))if(o.y>.12&&o.movable&&o.props.HEALTH!==0)showLift(o);
 for(const [id,fx] of lifts)if(!(objects[id]?.y>.12)||objects[id].props.HEALTH===0){fx.shadow.visible=fx.ripple.visible=false;fx.tag.hidden=true;}
 interiorName=inside?.b.name||'';
 if(now>=nextPick){
  mouse.update(e=>e.g?.visible&&e.g.parent===(inside?interiors.scene:scene)&&e.props?.HEALTH!==0);
  const pushArmed=!paused&&mouse.mode==='cast'&&mouse.over&&aethariPhrase(activeFormula()||'');
  let pushReady=false;
  if(pushArmed){
   hovered=targetObject();
   try{
    const [node]=prepareCast(progress,objects,hovered?.id,{...workings.ready?.selection,aimProjectiles:true}).body;
    Field.quote(field,node,node.op==='PROJECT'?projectileAim():undefined);pushReady=true;
   }catch{}
  }else hovered=paused||!mouse.over?null:pick(e=>e.faction==='hostile'||e===dummy||e.movable)?.entity;
  $('reticle').classList.toggle('on-target',pushArmed?pushReady:hovered?.faction==='hostile'||hovered===dummy);
  nextPick=now+75;
 }
 $('reticle').classList.toggle('hit',field.time<hitMarkerUntil);
 if(inside){questPin.hidden=true;exitPin.textContent=inCellar?'Stairs to the inn':'Door to the street';positionPin(exitPin,inside.b.x,.05,inside.b.z+inside.b.d/2+(inCellar?-.45:.34),true);}
 else{exitPin.hidden=true;updateQuestPin();}
 if(inCellar){
  caskChalk.visible=cellarMarkVisible(ciderCask)||!!progress.flags.bookCellarLit;
  cellarPin.textContent=progress.flags.bookCellarLit?'Winter Press':'Cider cask';
  positionPin(cellarPin,ciderCask.x,1.2,ciderCask.z);
 }else cellarPin.hidden=true;
 const candidates=paused?[]:registry.filter(e=>!e.combat&&(!inside||insideFootprint(inside.b,e,.1))&&!(e.kind==='Garden'&&progress.flags[e.id])&&inReach(e)&&(!e.talkable||availableTopics(e).length));
 const preferred=mouse.mode==='select'&&candidates.includes(mouse.selected)?mouse.selected:null;
 const aimed=inFirstPerson()&&candidates.length?pick(e=>candidates.includes(e))?.entity:null;
 const report=bookOne&&candidates.find(e=>e.id==='odo'&&townJobReport(progress,'forge')||e.id==='innkeeper'&&townJobReport(progress,'cellar'));
 nearby=preferred||report||aimed||(candidates.includes(hovered)?hovered:candidates.sort((a,b)=>distance(a)-distance(b))[0])||null;
 nearPin.hidden=!nearby;
 if(nearby){
  interactLabel.textContent=promptFor(nearby);
  halo.position.set(nearby.x,(nearby.y||0)+.13,nearby.z);
  halo.scale.setScalar(nearby.kind==='Animal'?.65:1+.06*Math.sin(anim*5));
 }
 halo.visible=!!nearby;
 for(const v of lootVisuals.values())v.g.rotation.y=anim*.7;
 sun.position.set(cameraAnchor.x-25,48,cameraAnchor.z+23);sun.target.position.set(cameraAnchor.x,0,cameraAnchor.z);if(eventFire)eventFire.g.children.forEach((m,i)=>{m.scale.y=.7+Math.sin(anim*8+i)*.25;});
 const dodgeAge=field.time-dodgeStarted;
 spellEffects.dodgeStreak(dodgeFrom,dodgeTo,presentation.reducedMotion?0:Math.max(0,1-dodgeAge/.46));
 drawWardGuide(paused);spellEffects.update(field,inside?interiors.scene:scene);animateSluice(anim,sluiceWarning(field),progress.sluiceOutcome);
 scene.fog.color.copy(nightMist).lerp(dayMist,skyLight);
 const lighting=exteriorLight(daylight,skyLight);
 skyFill.intensity=lighting.fill;
 sun.intensity=lighting.direct;sun.position.x=cameraAnchor.x-40*Math.cos((hour-6)*Math.PI/12);sun.position.y=9+16*daylight;
 sun.color.setHSL(lighting.hue,lighting.saturation,lighting.lightness);
 const inDanger=Array.from(enemyVisuals.keys()).some(id=>engagedEnemy(player,objects[id]));
 if(inDanger||field.sluiceDefense)combatMusicUntil=field.time+3;
 const prologue=$('prologue').open||$('ageOpening').open;
 sound.update(prologue?'prologue':player.x<47?'town':field.time<combatMusicUntil?'combat':'greywood',paused&&!prologue);
 townSounds[1].active=!!(bookOne?progress.flags.bookMillRepaired:progress.flags.millAwake);
 townSounds[5].active=!bookOne||!!progress.flags.bookForgeLit;
 townSounds[6].active=hour>=7&&hour<19;
 sound.ambient(townSounds,player,!!inside,!prologue&&hour>=6&&hour<22);
 smoke(anim,cameraAnchor,presentation.reducedMotion);
 if(now>uiAt){drawRadar();refreshHUD();uiAt=now+180;}if(run.write&&now>saveAt&&!paused){save();saveAt=now+3000;}
 const rush=paused?0:Math.max(0,1-dodgeAge/.34)**1.4;
 if(!paused||!wasPaused||needsRender||wheel.slowdown){
  if(!inside){updateWind(scene,anim,presentation.reducedMotion);grove.updateDetail(camera.position,presentation.detail);grassDetail(camera.position,presentation.detail);}
  const profileArea=inside?.b.name??(player.x>48?'Greywood':'Alderwick')+(skyLight<.2?' at night':' by day');
  presentation.render(inside?interiors.scene:scene,camera,inside||inFirstPerson()?0:rush,dodgeVector,viewHeading(),paused?undefined:now,profileArea);
 }
 wasPaused=paused;needsRender=false;
}
updateLoot();updateRiverScenery();animateCanal(0);refreshHUD();$('loading').hidden=true;
if(publicRun){$('mapCanvas').setAttribute('aria-label','Map of Alderwick and the nearby Greywood');$('map').querySelector('p').textContent='Follow the gold marker. The Greywood road lies beyond the east gate.';}
if(bookOne){$('startLesson').hidden=true;for(const id of ['trackTown','trackRiver','trackGuild','trackSluice','chronicle'])$(id).hidden=true;}
if(!bookOne&&!progress.flags.prologueSeen)openFairPrologue();else if(publicRun)startAim();else $('resumeAim').focus({preventScroll:true});
if(run.write)save();
syncAimUI();requestAnimationFrame(frame);






