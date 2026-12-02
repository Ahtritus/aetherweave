import {eventCastingKey} from './casting-keys.mjs';
import {glyphImage} from './glyphs.mjs';

export function createWorkingSet(progress,getRecipes){
 let slot=0,loose=null,adjustment=null;
 function resolve(selection,index=null){
  if(selection?.source)return {selection,slot:index,formula:selection.source,name:'Improvised working'};
  const recipe=getRecipes().find(entry=>entry.id===selection?.id);
  return recipe&&{selection,slot:index,formula:recipe.formula,name:recipe.name};
 }
 const base=()=>loose?resolve(loose):resolve({id:progress.slots[slot]},slot);
 return {
  get ready(){const working=base();return working&&adjustment?{...working,selection:{source:adjustment},formula:adjustment,adjusted:true}:working;},
  adjust(source){const working=base();if(working)adjustment=source===working.formula?null:source;},
  prepared(){return progress.slots.flatMap((id,i)=>{const working=id&&resolve({id},i);return working?[working]:[];});},
  select(index){
   if(!resolve({id:progress.slots[index]}))return false;
   slot=index;loose=adjustment=null;return true;
  },
  equip(selection){
   if(!resolve(selection))return false;
   const index=selection.id?progress.slots.indexOf(selection.id):-1;
   if(index>=0){slot=index;loose=null;}else loose=selection;
   adjustment=null;
   return true;
  }
 };
}

export function workingGlyph(formula=''){
 const glyph=glyphImage(formula.trim().split(/\s+/)[0].toLowerCase());
 if(glyph)return glyph;
 const mark=document.createElement('span');mark.className='working-mark';mark.textContent='◇';mark.setAttribute('aria-hidden','true');return mark;
}

export function renderReadied(node,working,keys){
 node.hidden=!working;
 const text=working?(working.slot===null?'':keys[working.slot]+' · ')+(working.selection.source||working.name):'No working ready';
 const signature=text+'|'+working?.formula;
 if(node.dataset.working===signature)return;
 node.dataset.working=signature;
 const name=document.createElement('span');name.textContent=text;
 node.replaceChildren(workingGlyph(working?.formula),name);
}

export function inspectWorking(plan,objects,quote){
 const translation=SpellEngine.explain(plan,objects);
 if(plan.body.some(node=>['IF','LET','REPEAT'].includes(node.op)))return {translation,cost:'Cost depends on the actions taken.',warnings:[]};
 const readings=plan.body.map(quote),cost=readings.reduce((sum,entry)=>sum+entry.cost,0);
 return {translation,cost:(plan.interval?'Aether per run':'Initial cost')+' · '+Number(cost.toFixed(2))+' ae',warnings:readings.flatMap(entry=>entry.warning?[entry.warning]:[])};
}

export function setupPrepared({getProgress,getReady,getPrepared,ready,onOpen,onClose,openLibrary,openGrimoire}){
 const dialog=document.getElementById('palette'),list=document.getElementById('spellResults');
 function choose(working){if(ready(working.selection,working.slot??undefined))dialog.close('ready');}
 function open(){
  if(document.querySelector('dialog[open]'))return;
  const current=getReady(),prepared=getPrepared(),progress=getProgress();
  list.replaceChildren();
  const entries=current?.slot===null?[current,...prepared]:prepared;
  for(const working of entries){
   const button=document.createElement('button'),name=document.createElement('strong'),key=document.createElement('kbd');
   button.type='button';name.textContent=working.selection.source||working.name;key.textContent=progress.castingKeys[working.slot]||'';
   button.append(workingGlyph(working.formula),name,key);
   button.setAttribute('aria-pressed',String(current?.slot===working.slot));
   button.onclick=()=>choose(working);list.append(button);
  }
  document.getElementById('preparedCurrent').textContent=current?'Ready · '+(current.selection.source||current.name):'No working ready';
  document.getElementById('preparedEmpty').hidden=prepared.length>0;
  onOpen();dialog.showModal();(list.querySelector('[aria-pressed=true]')||list.firstElementChild||document.getElementById('preparedGrimoire')).focus();
 }
 dialog.addEventListener('keydown',event=>{
  const index=getProgress().castingKeys.indexOf(eventCastingKey(event));
  const working=getPrepared().find(entry=>entry.slot===index);
  if(working&&!event.repeat){event.preventDefault();choose(working);}
 });
 dialog.addEventListener('close',onClose);
 document.getElementById('magic').onclick=open;
 document.getElementById('weaveActive').onclick=open;
 document.getElementById('preparedLibrary').onclick=()=>{dialog.close('library');openLibrary();};
 document.getElementById('preparedGrimoire').onclick=()=>{dialog.close('grimoire');openGrimoire();};
 return open;
}
