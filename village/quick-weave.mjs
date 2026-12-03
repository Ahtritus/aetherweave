import {chooseQuickWeaveKey,eventCastingKey} from './casting-keys.mjs';
import {inspectWorking,workingGlyph} from './working-set.mjs';
import {aethariPhrase,readAethariDraft} from './live-magic.mjs';
import {reviseMagnitude} from './magnitude.mjs';

const extensionWords=new Map([['ghar','Ghar'],['greater','Ghar'],['min','Min'],['lesser','Min'],['kyren','Kyren'],['seek','Kyren']]);

export function extendRecipe(source,parts){
 const phrase=aethariPhrase(source);
 if(!phrase)throw Error('Choose a saved Aethari working to add a word.');
 const definition=readAethariDraft(phrase),op=definition.operations[0];
 const words=parts.map(part=>extensionWords.get(part.trim().toLowerCase()));
 if(words.some(word=>!word))throw Error('Add Greater, Lesser or Seek after the spell name.');
 const seeking=words.filter(word=>word==='Kyren').length;
 if(seeking&&(op.id!=='bolt'||!SpellCompiler.aethariWords[definition.wordIds[0]]?.seeking||op.seek||seeking>1))throw Error('Use Seek once on a launched fire or water bolt.');
 const modifiers=words.filter(word=>word!=='Kyren');
 const scale=Math.log2(op.magnitude.multiplier),steps=[...(scale===0?[]:[scale>0?'Ghar':'Min']),...modifiers];
 const index=scale+modifiers.reduce((value,word)=>value+(word==='Ghar'?1:-1),0)+2;
 if(index<0||index>4||new Set(steps).size>1)throw Error('Use the same magnitude word at most twice.');
 const draft=modifiers.length?reviseMagnitude(phrase,index):phrase;
 return seeking?draft+' Kyren':draft;
}

export function weaveCandidate(value,recipes){
 const query=value.trim(),normalized=query.toLowerCase();
 if(!query)return {};
 const exact=recipes.find(recipe=>recipe.name.toLowerCase()===normalized);
 if(exact)return {selection:{id:exact.id},name:exact.name};
 const base=recipes.filter(recipe=>normalized.startsWith(recipe.name.toLowerCase())&&query.slice(recipe.name.length).trimStart().startsWith('+'))
  .sort((a,b)=>b.name.length-a.name.length)[0];
 if(base){
  const [, ...parts]=query.slice(base.name.length).split('+');
  try{return {selection:{source:extendRecipe(base.formula,parts)},name:`${base.name} draft`};}
  catch(error){return {error:error.message};}
 }
 if(/\s\+\s|\+\s*(?:ghar|greater|min|lesser|kyren|seek)\b/i.test(query))return {error:'Before +, enter an exact saved spell name.'};
 const match=recipes.find(recipe=>recipe.name.toLowerCase().startsWith(normalized));
 if(match)return {selection:{id:match.id},name:match.name,suggestion:match.name};
 return {selection:{source:query},name:'Improvised working'};
}

export function shiftTaps(open){
 let started=null,lastTap=null;
 return {
  down(event,now){
   if(event.repeat)return;
   if(event.key==='Shift')started=now;
   else {started=null;lastTap=null;}
  },
  up(event,now){
   if(event.key!=='Shift'||started===null)return;
   const duration=now-started;started=null;
   if(duration>180){lastTap=null;return;}
   if(lastTap!==null&&now-lastTap<=340){lastTap=null;open();}
   else lastTap=now;
  },
  reset(){started=lastTap=null;}
 };
}

export function setupQuickWeave({getProgress,getRecipes,getObjects,getReady,prepare,quote,equip,onOpen,onClose,openPrepared,openGrimoire}){
 const $=id=>document.getElementById(id),dialog=$('quickWeave'),query=$('weaveQuery'),preview=$('weavePreview');
 const recents=[];
 function results(recipes){
  const list=$('weaveResults'),search=query.value.trim().toLowerCase();list.replaceChildren();
  for(const recipe of recipes.filter(entry=>entry.name.toLowerCase().includes(search))){
   const button=document.createElement('button');button.type='button';button.append(workingGlyph(recipe.formula),recipe.name);
   button.setAttribute('aria-pressed',String(recipe.name.toLowerCase()===search));
   button.onclick=()=>{query.value=recipe.name;query.oninput();query.focus();};list.append(button);
  }
  if(!search&&!recipes.length)list.textContent='Saved workings will appear here.';
 }
 function reading(){
  const recipes=getRecipes(),candidate=weaveCandidate(query.value,recipes);results(recipes);
  $('weaveSuggestion').textContent=candidate.suggestion?'Tab completes '+candidate.suggestion+'.':'';
  $('weaveEquip').disabled=true;
  $('weaveGrimoire').textContent=candidate.selection?.source?'Open draft in Grimoire':'Grimoire';
  if(!candidate.selection){preview.textContent=candidate.error||'';if(candidate.error)query.setAttribute('aria-invalid','true');return null;}
  try{
   const objects=getObjects(),{translation,cost,warnings}=inspectWorking(prepare(candidate.selection),objects,quote);
   preview.textContent=[translation,cost,...warnings].join('\n');
   $('weaveEquip').disabled=false;
   return candidate;
  }catch(error){
   preview.textContent=error.message;
   if(candidate.selection.id&&/point at|choose a target/i.test(error.message)){
    $('weaveEquip').disabled=false;
    return candidate;
   }
   query.setAttribute('aria-invalid','true');return null;
  }
 }
 function open(){
  if(document.querySelector('dialog[open]'))return;
  onOpen();dialog.showModal();
  const current=getReady();$('weaveCurrent').textContent=current?'Ready · '+(current.selection.source||current.name):'';
  query.value='';query.removeAttribute('aria-invalid');reading();query.focus();
 }
 const shift=shiftTaps(open);
 query.oninput=()=>{query.removeAttribute('aria-invalid');reading();};
 query.onkeydown=event=>{
  if(event.key!=='Tab'||event.shiftKey)return;
  const {suggestion}=weaveCandidate(query.value,getRecipes());
  if(suggestion){event.preventDefault();query.value=suggestion;query.oninput();}
 };
 $('weaveForm').onsubmit=event=>{
  event.preventDefault();const candidate=reading();
  if(candidate&&equip(candidate.selection))dialog.close('ready');else query.focus();
 };
 dialog.addEventListener('close',onClose);
 $('openWeave').onclick=open;
 $('weavePrepared').onclick=()=>{dialog.close('prepared');openPrepared();};
 $('weaveGrimoire').onclick=()=>{
  const source=weaveCandidate(query.value,getRecipes()).selection?.source;
  dialog.close('grimoire');openGrimoire(source?'compose':undefined,source);
 };
 return {
  open,reset:shift.reset,recents:()=>[...recents],
  remember(selection){
   if(!selection?.source)return;
   const index=recents.indexOf(selection.source);
   if(index>=0)recents.splice(index,1);
   recents.unshift(selection.source);recents.splice(5);
  },
  down(event){
   const progress=getProgress(),key=chooseQuickWeaveKey(eventCastingKey(event),progress.castingKeys);
   if(key&&key===progress.quickWeaveKey&&!event.repeat){event.preventDefault();open();return true;}
   shift.down(event,performance.now());return false;
  },
  up(event){shift.up(event,performance.now());}
 };
}
