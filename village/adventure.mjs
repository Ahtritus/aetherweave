import {spellSource} from './palette.mjs';
import {assignWordKeys} from './word-keys.mjs';
import {sluiceObjective,waterWallFormula} from './sluice.mjs';
import {townObjective} from './town-story.mjs';
import {aethariPhrase,compileLive} from './live-magic.mjs';
import {defaultCastingKeys,defaultQuickWeaveKey,defaultRunes,restoreCastingKeys,restoreQuickWeaveKey,restoreRunes,slotCount} from './casting-keys.mjs';
import {restoreDialogue} from './dialogue.mjs';
import {cisternKeeper,pressurePair,vessels} from './spell-workshop.mjs';
import {bookTracks} from './book-jobs.mjs';
import {restoreWheel} from './spell-wheel.mjs';

export const recipes={
 missile:{name:'Magic Missile',formula:'PROJECT AETHER AT TARGET WITH 20 J FOR 0.3 s WITHIN 26 m',hint:'A quick, precise bolt',color:'#a9bdff'},
 push:{name:'Force Push',formula:'PROJECT FORCE AT TARGET WITH 18 J FOR 0.25 s WITHIN 14 m',hint:'Interrupt and scatter nearby foes',color:'#b8e0cc'},
 bridge_push:{name:'Push',formula:'Keth Torr Tov',hint:'Move an aimed loose object · 5 aether · 6 m',color:'#b8e0cc'},
 rekindle:{name:'Banked Ember',formula:'Vael Velis Tov',hint:'Revive the heat held in a bed of embers',color:'#ffa969'},
 quench:{name:'Quenching Water',formula:'Nyr Draev Tov',hint:'Cool a hot target and put out fire',color:'#7ad8ed'},
 cellar_lamp:{name:'Hearth Light',formula:'Luma Orbis Kaer Sae Aev',hint:'A light that follows you until released or exhausted',color:'#ffe3a1'},
 mill_turn:{name:'Miller’s Turn',formula:'Keth Roth Tov',hint:'Turn a selected wheel on its shaft',color:'#b8e0cc'},
 garden_growth:{name:'Green Reach',formula:'Veyra Veyth Tov',hint:'Help a plant put out new leaves',color:'#a1d090'},
 ring:{name:'Force Ring',formula:'PROJECT FORCE AT SELF WITH 22 J FOR 0.25 s WITHIN 2 m',hint:'An outward pulse centered on you',color:'#b8e0cc'},
 keeper:{name:'Cistern Keeper',formula:cisternKeeper,hint:'Measure and top up Voss’s cistern on a timer',color:'#90cfc3'},
 pressure:{name:'Pressure Pair',formula:pressurePair,hint:'Push a foe, then follow with a missile',color:'#b8e0cc'},
 water:{name:'Water Blast',formula:'PROJECT WATER AT TARGET WITH 22 J FOR 0.4 s WITHIN 22 m',hint:'Knock back foes; extinguish fire',color:'#7ad8ed'},
 fire:{name:'Fireball',formula:'PROJECT HEAT AT TARGET WITH 34 J FOR 0.5 s WITHIN 26 m',hint:'An explosive burst of heat',color:'#ffa969'},
 ember:{name:'Ember Dart',formula:'PROJECT HEAT AT TARGET WITH 16 J FOR 0.3 s WITHIN 24 m',hint:'Orin’s favourite tavern trick',color:'#ffa969'},
 lantern:{name:'Lantern',formula:'EMIT LIGHT AT SELF WITH 80 lm FOR 15 s',hint:'Carry a little light',color:'#ffe3a1'},
 lift:{name:'Lift',formula:'MOVE TARGET UP',hint:'Raise yourself, a person or a loose object',color:'#b8e0cc'},
 ward:{name:'Water Wall',formula:waterWallFormula,hint:'Aim at the ground to stop bolts from either side. Spends water from your waterskin.',color:'#7ad8ed'}
};
export const starterWords=['EMIT','LIGHT','AT','SELF','TARGET','WITH','FOR','WITHIN','THEN'];
export const itemNames={fang:'Duskfang',hide:'Beast hide',spore:'Sporecap',core:'Ember heart',herbs:'Meadow herbs',tonic:'Healing tonic',ore:'Iron ore'};
export const prices={fang:4,hide:6,spore:7,core:18,herbs:2,ore:4};
export const enemies=[
 {id:'wolf_a',name:'Duskfang wolf',type:'wolf',x:58,z:4,hp:42,drop:{fang:1,hide:1}},
 {id:'wolf_b',name:'Duskfang wolf',type:'wolf',x:67,z:-5,hp:42,drop:{fang:1}},
 {id:'wolf_c',name:'Greywood prowler',type:'wolf',x:76,z:8,hp:52,drop:{fang:1,hide:1}},
 {id:'spore_a',name:'Sporewisp',type:'spore',x:82,z:-12,hp:44,drop:{spore:1},word:'HOLD'},
 {id:'spore_b',name:'Watchtower sporewisp',type:'spore',x:106,z:.7,hp:64,drop:{spore:1},sentry:true},
 {id:'ruin_warden',name:'The Emberhart',type:'boss',x:119,z:-12,hp:180,drop:{core:1,hide:2},word:'HEAT'}
];
const flashLumens=400,flashLux=1.6;
export function flashReach(lumens){return lumens>=flashLumens?Math.sqrt(lumens/(4*Math.PI*flashLux)):0;}
// Twelve real minutes pass from one village morning to the next.
export function villageClock(p){
 const minutes=Math.floor(8*60+p.playTime*2);
 return {day:1+Math.floor(minutes/1440),hour:Math.floor(minutes/60)%24,minute:minutes%60};
}
export function drawAether(p,caster,source){
 const key=source==='well'?'wellDay':'headwaterDay';
 const day=villageClock(p).day;
 if(p[key]===day)return 'The stone is cold. Its aether returns at 08:00.';
 const gain=Math.min(50-caster.props.AETHER,(source==='well'?12:20)+(p.flags.focus?5:0));
 if(gain<=0)return 'Your aether reserve is full. Leave the charge in the stone.';
 p[key]=day;caster.props.AETHER+=gain;
 return 'The stone cools in your hand. Recovered '+Number(gain.toFixed(1))+' aether.';
}
export function restAtInn(p,caster,room){
 const cost=room?(p.flags.missedCart?8:5):0;
 if(p.gold<cost)return 'You need '+cost+' crowns.';
 p.gold-=cost;
 p.playTime=(Math.floor(p.playTime/720)+1)*720;
 if(room){caster.props.HEALTH=100;caster.props.AETHER=50;}
 const late=checkMedicineDeadline(p)?' The infirmary bell rings. The medicine missed its run.':'';
 return (room?'You wake at 08:00 with full vitality and aether.':'You wake by the hearth at 08:00. The well has gathered a fresh charge.')+late;
}
export function waitAtInnUntilNight(p){
 const {hour,minute}=villageClock(p),now=hour*60+minute,night=20*60+30;
 if(now>=night||hour<6)return 'It is already dark outside.';
 p.playTime+=(night-now)/2;
 return 'You wait by the hearth until 20:30. Night has fallen over Alderwick.';
}
export function bakery(p){
 const tick=Math.floor(p.playTime/10);
 const b=p.bakery??={tick,grain:2,cargo:0,flour:0,loaves:4};
 for(let t=b.tick+1;t<=tick;t++){
  switch(t%16){
   case 1: b.grain=Math.min(8,b.grain+3);break;
   case 2: {
    const capacity=p.flags.fangs||p.flags.underwrite||p.flags.cartMended?3:1;
    b.cargo=Math.min(b.grain,Math.min(3,capacity+(p.flags.millAwake?1:0)),6-b.flour);b.grain-=b.cargo;break;
   }
   case 9: b.flour+=b.cargo;b.cargo=0;break;
   case 10: {
    const batches=Math.min(b.flour,Math.floor((12-b.loaves)/2));
    b.flour-=batches;b.loaves+=2*batches;break;
   }
  }
 }
 b.tick=tick;return b;
}
export function buyBread(p,player){
 const b=bakery(p);
 if(!b.loaves)return 'Elin: The shelf is empty. My next batch follows the grain delivery.';
 if(player.props.HEALTH>=100)return 'You are already at full vitality.';
 if(p.gold<2)return 'You need two crowns for a loaf.';
 b.loaves--;p.gold-=2;const healed=Math.min(20,100-player.props.HEALTH);
 player.props.HEALTH+=healed;return 'Warm bread restored '+healed+' vitality.';
}
export function market(p){
 const day=1+Math.floor(p.playTime/720);
 if(p.marketDay!==day){p.marketDay=day;p.chargeLots=p.flags.fangs?8:3;}
 const relief=p.flags.underwrite||p.flags.cartMended||p.flags.fangs;
 return {lots:p.chargeLots,price:(relief?2:4)+(p.chargeLots<=1?1:0),tonic:relief?4:6};
}
export function tradeCharge(p,caster,sell=false){
 const quote=market(p);
 if(sell){
  if(caster.props.AETHER<10)return 'A sealed cell takes 10 aether.';
  if(p.chargeLots>=8)return 'Ivo’s rack is full.';
  caster.props.AETHER-=10;p.chargeLots++;p.gold++;return 'Filled a cell for Ivo · earned 1 crown.';
 }
 if(!quote.lots)return 'The rack is empty. Ivo takes new deliveries each morning.';
 if(caster.props.AETHER>40)return 'Make room for a whole cell of 10 aether.';
 if(p.gold<quote.price)return 'You need '+quote.price+' crowns for a cell.';
 p.gold-=quote.price;p.chargeLots--;caster.props.AETHER+=10;return 'Opened one cell · gained 10 aether.';
}
export function checkMedicineDeadline(p){
 if(!p.flags.contract||p.flags.fangs||p.flags.cartMended||p.flags.underwrite||p.flags.missedCart)return false;
 // The courier leaves at the next 18:00 after the contract is accepted.
 if(!Number.isFinite(p.cartDeadline))p.cartDeadline=p.playTime+720-((p.playTime+420)%720);
 if(p.playTime<p.cartDeadline)return false;
 p.flags.missedCart=true;return true;
}
export function insureCart(p){
 if(p.flags.fangs||p.flags.cartMended||p.flags.underwrite)return 'The medicine cart already has an escort.';
 if(p.gold<6)return 'Six crowns pays the outriders.';
 p.gold-=6;p.flags.underwrite=true;p.flags.contract=true;return 'The outriders take your silver. Ada can sell tonics at four crowns again. Bring Sera two duskfangs to reopen the road.';
}
export const saveVersion=3;
export function newProgress(seed=7,chapter='frontier'){
 const book=chapter==='book-one', words=book?[]:[...starterWords];
 return {version:saveVersion,seed,chapter,checkpoint:book?'road':'town',gold:18,hp:100,mana:book?10:50,wardWater:0,
  bag:{tonic:3},learned:book?[]:['missile','push','lantern'],words,custom:[],bindings:assignWordKeys(words),
  slots:book?Array(slotCount).fill(null):['missile','push','water','fire',null,null,null,null],castingKeys:[...defaultCastingKeys],quickWeaveKey:defaultQuickWeaveKey,
  runes:book?{}:{...defaultRunes},vessels:{},flags:{},dialogue:[],defeated:[],loot:[],playTime:0,eventCount:0,event:null,receipts:[],
  ...(book?{bridge:{inscription:'unread',pebbleMoved:false,repaired:false}}:{})};
}
function recipeVersion(formula){return {version:1, language:aethariPhrase(formula)?'aethari':'legacy', profileVersion:1};}
export function restoreProgress(raw,seed=7,chapter='frontier'){
 try{
  const p=typeof raw==='string'?JSON.parse(raw):raw;
  if(!p||![2,saveVersion].includes(p.version)||!Number.isFinite(p.seed))return newProgress(seed,chapter);
  const n=newProgress(p.seed,p.version===saveVersion&&p.chapter==='book-one'?'book-one':'frontier');
  if(n.chapter==='book-one'){
   const bridge=p.bridge||{};
   if(['unread','read','deciphered','attuned'].includes(bridge.inscription))n.bridge.inscription=bridge.inscription;
   n.bridge.pebbleMoved=bridge.pebbleMoved===true;n.bridge.repaired=bridge.repaired===true;
   if(n.bridge.repaired&&p.checkpoint==='town')n.checkpoint='town';
   if(bookTracks.includes(p.bookTracked))n.bookTracked=p.bookTracked;
  }
  if(Array.isArray(p.receipts))n.receipts=[...new Set(p.receipts.filter(id=>typeof id==='string'&&/^[a-z][a-z0-9_-]{0,63}$/.test(id)))].slice(0,256);
  for(const k of ['gold','hp','mana','playTime','eventCount'])if(Number.isFinite(p[k]))n[k]=Math.max(0,Math.min(k==='hp'?100:k==='mana'?50:1e7,p[k]));
  n.hp=n.hp||100;
  const stock=bakery(n),saved=p.bakery;
  if(saved&&Number.isInteger(saved.tick)&&saved.tick>=0&&saved.tick<=stock.tick){
   const limits={grain:8,cargo:3,flour:6,loaves:12};
   if(Object.entries(limits).every(([k,max])=>Number.isInteger(saved[k])&&saved[k]>=0&&saved[k]<=max)&&saved.flour+saved.cargo<=6){
    for(const k of ['tick',...Object.keys(limits)])stock[k]=saved[k];
   }
  }
  for(const key of ['wellDay','headwaterDay'])if(Number.isInteger(p[key])&&p[key]>=1&&p[key]<=villageClock(n).day)n[key]=p[key];
  if(Number.isFinite(p.cartDeadline))n.cartDeadline=p.cartDeadline;
  if(Number.isInteger(p.marketDay)&&Number.isInteger(p.chargeLots)){n.marketDay=p.marketDay;n.chargeLots=Math.max(0,Math.min(8,p.chargeLots));}
  for(const k of ['learned','words','defeated'])if(Array.isArray(p[k]))n[k]=[...new Set(p[k].filter(v=>typeof v==='string'))];
  n.learned=n.learned.filter(k=>recipes[k]);n.words=n.words.filter(w=>SpellCompiler.words.includes(w)||Object.hasOwn(SpellCompiler.aethariWords,w.toLowerCase())&&w===w.toUpperCase());
  if(Array.isArray(p.custom))n.custom=p.custom.filter(r=>r&&typeof r.id==='string'&&r.id.startsWith('custom_')&&typeof r.name==='string'&&typeof r.formula==='string'&&r.formula.length<=4000).slice(0,32)
   .map(r=>({...recipeVersion(r.formula),...r}));
  if(n.custom.some(recipe=>recipe.id===p.tutorialRecipe))n.tutorialRecipe=p.tutorialRecipe;
  if(Array.isArray(p.slots)&&[4,slotCount].includes(p.slots.length))n.slots=n.slots.map((_,i)=>{
   const id=p.slots[i];return Object.hasOwn(recipes,id)||n.custom.some(recipe=>recipe.id===id)?id:null;
  });
  n.castingKeys=restoreCastingKeys(p.castingKeys);
  n.quickWeaveKey=restoreQuickWeaveKey(p.quickWeaveKey,n.castingKeys);
  n.runes=restoreRunes(p.runes??n.runes,learnedRecipes(n));
  if(p.wheel)n.wheel=restoreWheel(p.wheel,learnedRecipes(n));
  for(const {id,capacity} of vessels)if(Number.isFinite(p.vessels?.[id]))n.vessels[id]=Math.max(0,Math.min(capacity,p.vessels[id]));
  if(p.bag&&typeof p.bag==='object')for(const k of Object.keys(itemNames))n.bag[k]=Math.max(0,Math.min(9999,Math.floor(Number(p.bag[k])||0)));
  if(p.flags&&typeof p.flags==='object')for(const [k,v] of Object.entries(p.flags))if(typeof v==='boolean')n.flags[k]=v;
  n.dialogue=restoreDialogue(p.dialogue);
  if(Number.isFinite(p.wardWater))n.wardWater=Math.max(0,Math.min(SpellEngine.wardWaterCapacity,p.wardWater));
  if(n.flags.sluiceSecured&&['open','sealed'].includes(p.sluiceOutcome))n.sluiceOutcome=p.sluiceOutcome;
  if(['river','guild','town'].includes(p.trackedQuest)||p.trackedQuest==='sluice'&&n.flags.sluiceStarted)n.trackedQuest=p.trackedQuest;
  n.bindings={};
  if(p.bindings&&typeof p.bindings==='object')for(const [w,k] of Object.entries(p.bindings))if(n.words.includes(w)&&typeof k==='string'&&/^[A-Z0-9]{0,3}$/.test(k))n.bindings[w]=k;
  if(n.chapter==='frontier'&&!n.words.includes('THEN'))n.words.push('THEN');assignWordKeys(n.words,n.bindings);
  if(Array.isArray(p.loot))n.loot=p.loot.filter(l=>l&&typeof l.id==='string'&&Number.isFinite(l.x)&&Number.isFinite(l.z)&&l.items&&Object.entries(l.items).every(([k,v])=>itemNames[k]&&Number.isInteger(v)&&v>0&&v<100)).slice(0,64).map(l=>({...l,word:SpellCompiler.words.includes(l.word)?l.word:undefined}));
  if(p.event&&['fire','caravan'].includes(p.event.type)&&Number.isFinite(p.event.until))n.event={type:p.event.type,until:p.event.until,id:String(p.event.id||'event')};
  // Restore previously collected contract supplies if a legacy save lost them.
  for(const [item,needed,flag] of [['fang',2,'fangs'],['spore',1,'apothecary'],['core',1,'warden']]){
   if(n.flags[flag])continue;
   const collected=enemies.filter(e=>n.defeated.includes(e.id)&&!n.loot.some(l=>l.id==='loot_'+e.id)).reduce((sum,e)=>sum+(e.drop[item]||0),0);
   n.bag[item]=Math.max(n.bag[item]||0,Math.min(needed,collected));
  }
  return n;
 }catch{return newProgress(seed,chapter);}
}
export function awardCrowns(progress,receipt,amount){
 if(progress.receipts.includes(receipt))return false;
 progress.receipts.push(receipt);progress.gold+=amount;return true;
}
export function learnedRecipes(p){return [...p.learned.map(id=>({id,...recipes[id]})),...p.custom];}
export function know(p,...words){const fresh=words.filter(w=>!p.words.includes(w));p.words.push(...fresh);assignWordKeys(p.words,p.bindings);return fresh;}
export function learn(p,id){if(!p.learned.includes(id))p.learned.push(id);}
export function assertKnowledge(p,formula,definition){
 const words=definition?[...definition.wordIds,...definition.inferredWordIds].map(id=>id.toUpperCase()):
  SpellCompiler.words.filter(w=>new RegExp('(?<![@\\w])'+w+'(?!\\w)','i').test(formula.replace(/#[^\n]*/g,'')));
 const missing=words.filter(w=>!p.words.includes(w));
 if(missing.length)throw Error('Learn these words of power first: '+missing.join(', ')+'. Named spells can be cast without them.');
}
export function prepareCast(p,objects,target,{id,source,aimProjectiles=false}){
 const recipe=id?learnedRecipes(p).find(s=>s.id===id):null;
 if(id&&!recipe)throw Error('You have not learned that spell yet. Visit a teacher or complete a contract.');
 if(recipe?.id.startsWith('custom_')&&((recipe.version??1)!==1||(recipe.profileVersion??1)!==1))throw Error('This recipe needs a newer version of Aetherweave.');
 const formula=recipe?.formula || spellSource(source||'',p.bindings,SpellCompiler);
 // An acquired recipe is an explicit capability, not permission to author unknown words.
 const authoring=!recipe || recipe.id.startsWith('custom_');
 const aethari=aethariPhrase(formula);
 if(authoring&&!aethari)assertKnowledge(p,formula);
 const plan=compileLive(formula,objects,target,{aimProjectiles});
 if(authoring&&aethari)assertKnowledge(p,formula,plan.body[0].definition);
 return plan;
}
export function saveRecipe(p,name,source,objects,editingId,target){
 name=name.trim();if(!name||name.length>32)throw Error('Use a spell name of 1–32 characters.');
 if(learnedRecipes(p).some(s=>s.id!==editingId&&s.name.toLowerCase()===name.toLowerCase()))throw Error('Choose a different spell name.');
 if(editingId&&!p.custom.some(s=>s.id===editingId))throw Error('That custom spell no longer exists.');
 if(!editingId&&p.custom.length>=32)throw Error('Your grimoire holds 32 custom recipes. Remove one first.');
 const formula=spellSource(source,p.bindings,SpellCompiler);
 if(aethariPhrase(formula))prepareCast(p,objects,target,{source:formula,aimProjectiles:true});
 else{
  assertKnowledge(p,formula);
  let valid=false,error;
  for(const candidate of Object.keys(objects))try{prepareCast(p,objects,candidate,{source:formula,aimProjectiles:true});valid=true;break;}catch(e){error=e;}
  if(!valid)throw error;
 }
 const id=editingId||'custom_'+Date.now().toString(36)+'_'+p.custom.length;
 const recipe={id,name,formula,...recipeVersion(formula),hint:'Your own working',color:'#d5c3ff'};
 if(editingId)p.custom[p.custom.findIndex(s=>s.id===id)]=recipe;else p.custom.push(recipe);return id;
}
export function collectLoot(p,id){
 const l=p.loot.find(l=>l.id===id);if(!l)return '';
 for(const [k,v] of Object.entries(l.items))p.bag[k]=(p.bag[k]||0)+v;
 const fresh=l.word?know(p,l.word):[];p.loot.splice(p.loot.indexOf(l),1);
 return Object.entries(l.items).map(([k,v])=>v+' '+itemNames[k]).join(', ')+(fresh.length?' · Word of power learned: '+fresh.join(', '):'');
}
export function guild(p){
 if(!p.flags.contract){p.flags.contract=true;checkMedicineDeadline(p);return 'Sera: The medicine cart lost a horse at the ford. The infirmary needs its delivery by the next 18:00 or Tomas must hire a night nurse. Bring two duskfangs to clear the road. Pay six crowns for outriders, or ask Elowen for Lift and raise the broken cart so Alden can fit a wheel. Your field grimoire already holds Magic Missile and Force Push; press 1 or 2 to equip them, then aim and fire. I’ll teach you Water Blast when you return.';}
 if(!p.flags.fangs){
  if((p.bag.fang||0)<2)return 'Sera: Bring two duskfangs from wolves beyond the east gate. Press 1 for Magic Missile, aim at a beast and fire.';
  p.bag.fang-=2;p.gold+=14;p.flags.fangs=true;learn(p,'water');know(p,'PROJECT','AETHER');
  return 'Contract complete · 14 crowns. Learned Water Blast (3), and the words PROJECT and AETHER. Ask Ada at the apothecary about the forest spores.';
 }
 if(!p.flags.apothecary)return 'Sera: Ada needs a sporecap. Her apothecary is on the north side of the square. Water Blast will interrupt a sporewisp’s shot.';
 if(!p.flags.warden){
  if(!(p.bag.core>0))return 'Sera: The old watchtower is awake. Bring back the Emberhart’s heart. Watch its attack circle and dodge before it strikes.';
  p.bag.core--;p.gold+=35;p.flags.warden=true;learn(p,'fire');know(p,'HEAT');return 'The Greywood road is open again! 35 crowns, Fireball (4), and the word HEAT are yours. You are an adventurer of Alderwick.';
 }
 return 'Sera: You have cleared the Greywood contract. I still buy monster parts at the counter. Try making your own spell in the grimoire.';
}
export function apothecary(p){
 if(!p.flags.fangs)return 'Ada: Sera at the guild will get you started. Bring me a sporecap once you have learned to keep the beasts at a distance.';
 if(p.flags.apothecary)return 'Ada: The guild is investigating the old watchtower. My tonics will help you get there.';
 if(!(p.bag.spore>0))return 'Ada: One sporecap from the glowing creatures beyond the east gate. I’ll trade you tonics and an old water glyph.';
 p.bag.spore--;p.bag.tonic=(p.bag.tonic||0)+2;p.gold+=8;p.flags.apothecary=true;
 const [fresh]=know(p,'WATER');
 return 'Ada: Two tonics and eight crowns. '+(fresh?'The old glyph teaches the word WATER. ':'You already know the word on this glyph. ')+'Sera is ready to send you to the old watchtower.';
}
export function familyQuest(p){
 if(p.flags.heirloom)return 'Bram: That old word finally has a purpose again. Thank you for the herbs.';
 if((p.bag.herbs||0)<3)return 'Bram: Bring me three meadow herbs from the garden. There’s a word carved on my grandmother’s stone; I’d like you to have it.';
 p.bag.herbs-=3;p.gold+=5;p.flags.heirloom=true;know(p,'FORCE');return 'Bram: Five crowns, and grandmother’s stone. You decipher the primordial word FORCE. You can now write your own Force Push.';
}
export function buyPint(p){
 if(p.flags.pint)return 'Orin: A promise is a promise. Ember Dart is already in your grimoire. Prepare it in any slot and see what a little heat can do.';
 if(p.gold<3)return 'A pint costs three crowns. Orin can wait.';
 p.gold-=3;p.flags.pint=true;learn(p,'ember');return 'Orin raises his pint. “Warm the ale? Never. Warm the road? Certainly.” Learned Ember Dart. Open the grimoire to prepare it.';
}
export function sellParts(p){
 const reserved={fang:!p.flags.fangs?2:0,spore:!p.flags.apothecary?1:0,core:!p.flags.warden?1:0};
 let total=0,count=0;for(const [k,price] of Object.entries(prices)){
  if(k==='herbs'||k==='ore')continue;
  const amount=Math.max(0,(p.bag[k]||0)-(reserved[k]||0));total+=amount*price;count+=amount;p.bag[k]=(p.bag[k]||0)-amount;
 }
 p.gold+=total;return count?'Sold '+count+' monster parts for '+total+' crowns. Contract supplies were kept.':'No spare monster parts to sell. Supplies needed for your current contracts are kept.';
}
export function advanceRiver(p,brightness,counterweightHeight){
 if(!p.flags.millAwake && brightness>=13.5){
  bakery(p);
  p.flags.millAwake=true;
  return 'One tooth catches, then the whole wheel turns. Kit hooks a second grain sling to the mill hoist. A brass map rolls into view on the rim.';
 }
 if(p.flags.millAwake && !p.flags.riverReturned && counterweightHeight>=1){
  p.flags.riverReturned=true;
  return 'Water breaks through the socket. Beneath the lifted stone is a shelf of black roots sealed behind a copper grate. The road lamps kindle toward Alderwick. Follow them home to the millrace.';
 }
}
export function reportRiver(p){
 if(!p.flags.riverReturned)return 'The rim shows a counterweight suspended above its socket. Find it at the old watchtower.';
 p.flags.riverHome=true;
 return 'The miller pulls back the sluice board. “Listen to that. The wheel can turn on water again. For the first time in my life, I can keep a sack of aether for winter.”';
}
export function tideObjective(p){
 if(p.flags.riverReturned){
  if(!p.flags.riverHome)return {title:'Follow the water home',hint:'Return through the east gate and speak to Anwen by the flowing millrace.',target:'miller',label:'Return to the miller',area:'Town square'};
  if(!p.flags.sluiceStarted)return {title:'Water under Alderwick',hint:'The millrace is flowing. Ask Anwen about the black roots under the counterweight.',target:'miller',label:'Speak to Anwen',area:'Town square'};
  return {title:'Water under Alderwick',hint:'The millrace is flowing. The old counterweight gathers a charge at each dawn.',target:'mill_eye',label:'Visit the millrace',area:'Town square'};
 }
 if(!p.flags.millAwake)return {title:'The river overhead',hint:'Stand by the brass eye in the square and cast a light spell. Choose Lantern in K or prepare it in G.',target:'mill_eye',label:'Light the millrace eye',area:'Town square'};
 if(!p.learned.includes('lift'))return {title:'A word for weight',hint:'The brass map shows a counterweight at the old watchtower. Study words of power with Elowen to learn Lift before you go.',target:'sage',label:'Meet Elowen',area:'Town square'};
 if(!p.flags.keeperNote)return {title:'The missing reach',hint:'Follow the east road to the keeper’s lookout. Read the note from behind the broken wall before crossing to the tower.',target:'keeper_note',label:'Reach the keeper’s lookout',area:'Old watchtower'};
 return {title:'Open the headwater',hint:'Cross to the blue counterweight. Point the reticle at the stone and cast Lift to raise it a metre and open the channel.',target:'headstone',label:'Lift the counterweight',area:'Old watchtower'};
}
export function trackedQuest(p){return p.trackedQuest||'river';}
export function objective(p){return ({river:tideObjective,guild:guildObjective,sluice:sluiceObjective,town:townObjective})[trackedQuest(p)](p);}
export function guildObjective(p){
 if(!p.flags.contract)return {title:'The last medicine cart',hint:'Wolves turned back the medicine cart. Find Sera at the guild before you buy supplies.',target:'sera',label:'Meet Sera',area:'Town square'};
 const stages=[
  ['fangs','fang',2,'Teeth in the Greywood','sera','Sera'],
  ['apothecary','spore',1,'A remedy in the wild','ada','Ada'],
  ['warden','core',1,'The old watchtower','sera','Sera']
 ];
 for(const [flag,item,count,title,person,name] of stages){
  if(p.flags[flag])continue;
  const held=p.bag[item]||0,area='Greywood road';
  if(held>=count)return {title,area,target:person,label:'Visit '+name,hint:'You have the required '+itemNames[item]+'. Speak to '+name+' to claim your reward.'};
  const drop=p.loot.find(l=>l.items[item]>0);
  if(drop)return {title,area,target:drop.id,label:'Collect '+itemNames[item],hint:'Collect the marked spoils with F. '+held+'/'+count+' collected.'};
  const beast=enemies.find(e=>e.drop[item]&&!p.defeated.includes(e.id));
  if(beast)return {title,area,target:beast.id,label:'Find '+beast.name,hint:'Follow the marker to '+beast.name+' and collect its drop. '+held+'/'+count+' '+itemNames[item]+' collected.'};
 }
 if(!p.flags.lordReward)return {title:'An audience at the manor',area:'Alderwick',target:'lord',label:'Visit Lord Ashcombe',hint:'Report to Lord Ashcombe outside the manor to claim the town’s reward.'};
 return {title:'A road reclaimed',hint:'The Greywood contracts are complete. Explore Alderwick and study with Elowen.',target:'sage',label:'Study with Elowen',area:'Alderwick'};
}
export function spawnEnemy(row){return {...row,y:0,vx:0,vy:0,vz:0,movable:true,radius:row.type==='boss'?1.1:.55,hitHeight:row.type==='boss'?3.3:row.type==='spore'?2:1.35,combat:true,faction:'hostile',props:{HEALTH:row.hp,MASS:row.type==='boss'?90:18,TEMPERATURE:25,SPEED:0,BRIGHTNESS:12},home:{x:row.x,z:row.z},ai:'idle',timer:0,attackNo:0,stun:0,burning:0,wet:0};}
export function engagedEnemy(player,enemy){
 return player.x>=47&&enemy?.faction==='hostile'&&enemy.props.HEALTH>0&&enemy.ai!=='idle'&&Math.hypot(enemy.x-player.x,enemy.z-player.z)<22;
}
function disruptWithLight(field,e,notify){
 if(e.type!=='spore'||e.ai!=='windup'||field.time<(e.flashReady||0))return false;
 for(const light of field.effects){
  if(light.op!=='EMIT'||light.strength<flashLumens||light.flashed?.has(e.id))continue;
  const source=field.objects[light.id],dx=source.x-e.x,dz=source.z-e.z;
  const forward=dx*Math.sin(e.facing)+dz*Math.cos(e.facing);
  if(forward<Math.hypot(dx,dz)*.5||Field.lightAt(light.strength,source,e)<flashLux||field.lineBlocked?.(source,e))continue;
  (light.flashed??=new Set()).add(e.id);
  e.flashReady=field.time+5;e.flashUntil=field.time+.35;
  e.ai='recover';e.stun=e.timer=2.4;
  notify(e.name+' is dazzled. Its shot broke.');
  return true;
 }
 return false;
}
export function stepEnemies(field,p,dt,{blocked=()=>false,notify=()=>{}}={}){
 const player=field.objects.self;p.playTime+=dt;
 player.invulnerable=Math.max(0,(player.invulnerable||0)-dt);
 const move=(e,dx,dz)=>{const x=e.x+dx,z=e.z+dz;if(!blocked(x,e.z,.5))e.x=x;if(!blocked(e.x,z,.5))e.z=z;};
 for(const e of Object.values(field.objects).filter(o=>o.faction==='hostile')){
  if(e.props.HEALTH<=0){
   if(!p.defeated.includes(e.id)){p.defeated.push(e.id);p.loot.push({id:'loot_'+e.id,x:e.x,z:e.z,items:{...e.drop},word:e.word});notify(e.name+' defeated. Press F near the golden drop to collect it.');}
   continue;
  }
  e.wet=Math.max(0,e.wet-dt);e.stun=Math.max(0,e.stun-dt);
  if(e.burning>0){e.burning=Math.max(0,e.burning-dt);e.props.HEALTH=Math.max(0,e.props.HEALTH-dt*2);}
  if(!e.movable){const drag=Math.exp(-dt*6);move(e,e.vx*dt,e.vz*dt);e.vx*=drag;e.vz*=drag;}
  const d=Math.hypot(player.x-e.x,player.z-e.z)||.001,dx=(player.x-e.x)/d,dz=(player.z-e.z)/d;
  e.timer=Math.max(0,e.timer-dt);
  // The town gate is a sanctuary; monsters return to their own patch of forest.
  if(player.x<47||d>30){e.ai='idle';const hd=Math.hypot(e.home.x-e.x,e.home.z-e.z);if(hd>.2)move(e,(e.home.x-e.x)/hd*dt*2,(e.home.z-e.z)/hd*dt*2);continue;}
  if(e.ai==='idle'&&(d>(e.type==='spore'?(e.sentry?13:18):12)||(e.sentry||e.type==='boss')&&field.lineBlocked?.(e,player)))continue;
  if(e.stun>0||e.y>.15)continue;
  if(disruptWithLight(field,e,notify))continue;
  if(e.ai==='windup'){
   if(e.timer>0)continue;
   e.attackNo++;e.ai='recover';e.timer=e.type==='boss'?1.3:.9;
   if(e.type==='spore'){
    const shotX=e.attackX-e.x,shotZ=e.attackZ-e.z,length=Math.hypot(shotX,shotZ)||1;
    field.shots.push({x:e.x,z:e.z,y:1,dx:shotX/length,dz:shotZ/length,speed:10,range:22,travel:0,owner:e.id,resource:'AETHER',damage:14,push:.2,radius:0,color:0xb6ec88});
   }else{
    const range=e.type==='boss'?4.6:2.8;
    const fromStrike=Math.hypot(player.x-e.attackX,player.z-e.attackZ);
    if(player.invulnerable>0&&fromStrike<range+4)notify('Dodged '+(e.type==='boss'?'the Emberhart’s slam.':'the wolf’s strike.'));
    else if(fromStrike<range){player.props.HEALTH=Math.max(0,player.props.HEALTH-(e.type==='boss'?25:12)*(player.armour||1));notify(e.type==='boss'?'The Emberhart slams the ground!':'A wolf strikes. Press C to dodge the next attack.');}
   }
   continue;
  }
  if(e.ai==='recover'&&e.timer>0)continue;
  e.facing=Math.atan2(dx,dz);
  const attackRange=e.type==='spore'?(e.sentry?13:16):e.type==='boss'?5:3;
  if(d<attackRange&&!field.lineBlocked?.(e,player)){
   e.ai='windup';e.timer=e.type==='boss'?1.15:e.type==='spore'?1.15:.7;e.windupLength=e.timer;e.attackX=player.x;e.attackZ=player.z;
  }else if(!e.sentry){e.ai='pursue';const speed=e.type==='wolf'?3.4:e.type==='boss'?2.4:1.8;move(e,dx*dt*speed,dz*dt*speed);}
 }
}
