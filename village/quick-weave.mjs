import {chooseQuickWeaveKey,eventCastingKey} from './casting-keys.mjs';

export function weaveCandidate(value,recipes){
 const query=value.trim(),normalized=query.toLowerCase();
 if(!query)return {};
 const exact=recipes.find(recipe=>recipe.name.toLowerCase()===normalized);
 if(exact)return {selection:{id:exact.id},name:exact.name};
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

export function setupQuickWeave({getProgress,getRecipes,getObjects,prepare,quote,equip,onOpen,onClose}){
 const $=id=>document.getElementById(id),dialog=$('quickWeave'),query=$('weaveQuery'),preview=$('weavePreview');
 const recents=[];
 function reading(){
  const candidate=weaveCandidate(query.value,getRecipes());
  $('weaveSuggestion').textContent=candidate.suggestion?'Tab completes '+candidate.suggestion+'.':'';
  if(!candidate.selection){preview.textContent='';return null;}
  try{
   const plan=prepare(candidate.selection),lines=[SpellEngine.explain(plan,getObjects())];
   if(plan.body.some(node=>['IF','LET','REPEAT'].includes(node.op)))lines.push('Cost depends on the actions taken.');
   else{
    const readings=plan.body.map(quote);
    lines.push('Initial cost · '+readings.reduce((sum,entry)=>sum+entry.cost,0).toFixed(2)+' ae');
    for(const entry of readings)if(entry.warning)lines.push(entry.warning);
   }
   preview.textContent=lines.join('\n');
   return candidate;
  }catch(error){preview.textContent=error.message;query.setAttribute('aria-invalid','true');return null;}
 }
 function open(){
  if(document.querySelector('dialog[open]'))return;
  onOpen();dialog.showModal();query.value='';query.removeAttribute('aria-invalid');reading();query.focus();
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
  if(candidate){equip(candidate);dialog.close('equip');}else query.focus();
 };
 dialog.addEventListener('close',onClose);
 $('openWeave').onclick=open;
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
