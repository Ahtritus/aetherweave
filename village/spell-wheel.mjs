import {workingGlyph} from './working-set.mjs';

export const wheelBindings={Space:'Space',Backslash:'\\'};
const count=8;

export function restoreWheel(saved,recipes){
 const existing=new Set(recipes.map(({id})=>id));
 const defaults=[{name:'Field',entries:Array.from({length:count},(_,i)=>i)},{name:'Combat',entries:[]},{name:'Exploration',entries:[]}];
 const loadouts=defaults.map((fallback,i)=>{
  const row=Array.isArray(saved?.loadouts)?saved.loadouts[i]:null;
  const name=typeof row?.name==='string'?row.name.trim().slice(0,22):'';
  const entries=Array.isArray(row?.entries)?row.entries:fallback.entries;
  return {name:name||fallback.name,entries:Array.from({length:count},(_,i)=>{
   const value=entries[i];
   return Number.isInteger(value)&&value>=0&&value<count||existing.has(value)?value:null;
  })};
 });
 return {active:Number.isInteger(saved?.active)&&loadouts[saved.active]?saved.active:0,slow:saved?.slow===true,
  binding:Object.hasOwn(wheelBindings,saved?.binding)?saved.binding:'Space',loadouts};
}

export function wheelEntry(ref,slots,recipes){
 const slot=Number.isInteger(ref)?ref:undefined;
 const recipe=recipes.find(({id})=>id===(slot===undefined?ref:slots[slot]));
 return recipe?{recipe,slot}:null;
}

export function setupSpellWheel({getProgress,getRecipes,getReady,equip,onOpen,onClose,onChange}){
 const $=id=>document.getElementById(id),dialog=$('spellWheel'),ring=$('wheelRing'),loadout=$('wheelLoadout'),editor=$('wheelEditor');
 const state=()=>getProgress().wheel??=restoreWheel(null,getRecipes());
 let held=null,choice=null;
 function render(){
  const config=state(),active=config.loadouts[config.active],recipes=getRecipes(),slots=getProgress().slots;
  const editIndex=document.activeElement?.dataset?.wheelPosition;
  loadout.replaceChildren(...config.loadouts.map(({name},i)=>new Option(name,i)));loadout.value=config.active;
  $('wheelName').value=active.name;$('wheelSlow').checked=config.slow;$('wheelBinding').value=config.binding;
  $('wheelKey').textContent=wheelBindings[config.binding];
  $('wheelCurrent').textContent=getReady()?.name||'No spell ready';
  ring.querySelectorAll('.wheel-entry').forEach(button=>button.remove());$('wheelEntries').replaceChildren();
  active.entries.forEach((ref,index)=>{
   const working=wheelEntry(ref,slots,recipes),button=document.createElement('button');
   button.type='button';button.className='wheel-entry';button.dataset.index=index;button.disabled=!working;
   const angle=index*Math.PI/4;
   button.style.setProperty('--x',`${(50+Math.sin(angle)*36).toFixed(2)}%`);
   button.style.setProperty('--y',`${(50-Math.cos(angle)*36).toFixed(2)}%`);
   const name=document.createElement('span');name.textContent=working?.recipe.name||'Empty';
   if(working)button.append(workingGlyph(working.recipe.formula));
   button.append(name);button.setAttribute('aria-label',`${index+1}. ${name.textContent}`);
   button.setAttribute('aria-pressed',String(!!working&&getReady()?.selection.id===working.recipe.id));
   button.onpointerenter=()=>{choice=working;};button.onpointerleave=()=>{choice=null;};
   button.onfocus=()=>{choice=working;};button.onclick=()=>choose(working);ring.append(button);
   const label=document.createElement('label'),select=document.createElement('select');
   select.dataset.wheelPosition=String(index);
   label.textContent=`Position ${index+1}`;label.append(select);
   select.add(new Option('Empty',''));
   slots.forEach((_,i)=>select.add(new Option(`Prepared slot ${i+1}`,'slot-'+i)));
   for(const recipe of recipes)select.add(new Option(recipe.name,recipe.id));
   select.value=Number.isInteger(ref)?'slot-'+ref:ref||'';
   select.onchange=()=>{active.entries[index]=select.value.startsWith('slot-')?Number(select.value.slice(5)):select.value||null;changed();};
   $('wheelEntries').append(label);
   if(select.dataset.wheelPosition===editIndex)select.focus();
  });
 }
 function changed(){onChange();render();}
 function choose(working){
  if(working&&equip({id:working.recipe.id},working.slot))dialog.close('ready');
 }
 function open(binding=null){
  if(document.querySelector('dialog[open]'))return false;
  held=binding;choice=null;editor.hidden=true;
  render();dialog.showModal();onOpen();$('wheelCenter').focus();return true;
 }
 for(const [code,name] of Object.entries(wheelBindings))$('wheelBinding').add(new Option(name,code));
 $('wheelKey').textContent=wheelBindings[getProgress().wheel?.binding]||'Space';
 $('wheelCenter').onpointerenter=()=>{choice=null;};$('wheelCenter').onclick=()=>dialog.close('cancel');
 $('openWheel').onclick=()=>open();
 $('wheelEdit').onclick=()=>{editor.hidden=!editor.hidden;if(!editor.hidden)$('wheelName').focus();};
 loadout.onchange=()=>{state().active=Number(loadout.value);choice=null;changed();loadout.focus();};
 $('wheelName').onchange=()=>{if($('wheelName').value.trim())state().loadouts[state().active].name=$('wheelName').value.trim().slice(0,22);changed();};
 $('wheelSlow').onchange=()=>{state().slow=$('wheelSlow').checked;changed();};
 $('wheelBinding').onchange=()=>{state().binding=$('wheelBinding').value;changed();};
 dialog.addEventListener('keydown',event=>{
  if(event.target.matches('input,select')||event.repeat)return;
  const buttons=[...ring.querySelectorAll('.wheel-entry')],selectable=buttons.filter(button=>!button.disabled);
  if(/^[1-8]$/.test(event.key)){event.preventDefault();buttons[Number(event.key)-1]?.click();return;}
  if(!event.key.startsWith('Arrow')||!selectable.length)return;
  event.preventDefault();const index=selectable.indexOf(document.activeElement),back=['ArrowLeft','ArrowUp'].includes(event.key);
  selectable[(index<0?(back?selectable.length-1:0):(index+(back?-1:1)+selectable.length)%selectable.length)].focus();
 });
 dialog.addEventListener('close',()=>{held=null;choice=null;onClose();});
 return {
  down(event){
   if(event.code!==state().binding||event.repeat||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return false;
   if(!open(event.code))return false;
   event.preventDefault();return true;
  },
  up(event){
   if(event.code!==held)return;
   event.preventDefault();held=null;
   if(choice)choose(choice);else dialog.close('cancel');
  },
  cancel(){if(dialog.open)dialog.close('cancel');},
  get slowdown(){return dialog.open&&state().slow;}
 };
}
