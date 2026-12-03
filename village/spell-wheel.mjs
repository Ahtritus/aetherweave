import {workingGlyph} from './working-set.mjs';

export const wheelBindings={ShiftQ:'Shift+Q',Space:'Space',Backslash:'\\'};
const defaultBinding='ShiftQ';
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
  binding:Object.hasOwn(wheelBindings,saved?.binding)?saved.binding:defaultBinding,loadouts};
}

export function wheelEntry(ref,slots,recipes){
 const slot=Number.isInteger(ref)?ref:undefined;
 const recipe=recipes.find(({id})=>id===(slot===undefined?ref:slots[slot]));
 return recipe?{recipe,slot}:null;
}

export function setupSpellWheel({getProgress,getRecipes,getReady,equip,onOpen,onClose,onChange,isCaptured=()=>false,signal}){
 const $=id=>document.getElementById(id),dialog=$('spellWheel'),ring=$('wheelRing'),loadout=$('wheelLoadout'),editor=$('wheelEditor');
 const state=()=>getProgress().wheel??=restoreWheel(null,getRecipes());
 let held=null,choice=null,entries=[],captured=false,pointed=false,x=0,y=0;
 function highlight(index){
  choice=entries[index]?.working?index:null;
  for(const [i,{button}] of entries.entries())button.dataset.highlighted=String(i===choice);
 }
 function cycle(){
  const available=entries.flatMap(({working},i)=>working?[i]:[]);
  if(!available.length)return;
  const ready=getReady(),equipped=ready?entries.findIndex(({working})=>working?.recipe.id===ready.selection.id&&working.slot===ready.slot):-1;
  highlight(available[(available.indexOf(choice??equipped)+1)%available.length]);
 }
 function render(){
  const config=state(),active=config.loadouts[config.active],recipes=getRecipes(),slots=getProgress().slots;
  const editIndex=document.activeElement?.dataset?.wheelPosition;
  loadout.replaceChildren(...config.loadouts.map(({name},i)=>new Option(name,i)));loadout.value=config.active;
  $('wheelName').value=active.name;$('wheelSlow').checked=config.slow;$('wheelBinding').value=config.binding;
  $('wheelKey').textContent=wheelBindings[config.binding];
  $('wheelCurrent').textContent=getReady()?.name||'No spell ready';
  ring.querySelectorAll('.wheel-entry').forEach(button=>button.remove());$('wheelEntries').replaceChildren();
  entries=active.entries.map((ref,index)=>{
   const working=wheelEntry(ref,slots,recipes),button=document.createElement('button');
   button.type='button';button.className='wheel-entry';button.dataset.index=index;button.disabled=!working;
   const angle=index*Math.PI/4;
   button.style.setProperty('--x',`${(50+Math.sin(angle)*36).toFixed(2)}%`);
   button.style.setProperty('--y',`${(50-Math.cos(angle)*36).toFixed(2)}%`);
   const name=document.createElement('span');name.textContent=working?.recipe.name||'Empty';
   if(working)button.append(workingGlyph(working.recipe.formula));
   button.append(name);button.setAttribute('aria-label',`${index+1}. ${name.textContent}`);
   button.setAttribute('aria-pressed',String(!!working&&getReady()?.selection.id===working.recipe.id));
   button.onpointerenter=()=>highlight(index);button.onpointerleave=()=>{if(choice===index)highlight(null);};
   button.onfocus=()=>highlight(index);button.onclick=()=>choose(working);ring.append(button);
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
   return {working,button};
  });
  highlight(null);
 }
 function changed(){onChange();render();}
 function choose(working){
  if(!working||!equip({id:working.recipe.id},working.slot))return false;
  dialog.close('ready');return true;
 }
 function open(binding=null){
  if(document.querySelector('dialog[open]'))return false;
  held=binding;editor.hidden=true;x=y=0;pointed=false;
  const hint=$('wheelHint');
  if(hint)hint.hidden=!held;
  captured=!!binding&&isCaptured();dialog.dataset.captured=String(captured);
  render();
  if(captured)dialog.show();else dialog.showModal();
  onOpen(!!binding);$('wheelCenter').focus();return true;
 }
 for(const [code,name] of Object.entries(wheelBindings))$('wheelBinding').add(new Option(name,code));
 $('wheelKey').textContent=wheelBindings[getProgress().wheel?.binding]||wheelBindings[defaultBinding];
 $('wheelCenter').onpointerenter=()=>highlight(null);$('wheelCenter').onclick=()=>dialog.close('cancel');
 $('openWheel').onclick=()=>open();
 $('wheelEdit').onclick=()=>{editor.hidden=!editor.hidden;if(!editor.hidden)$('wheelName').focus();};
 loadout.onchange=()=>{state().active=Number(loadout.value);changed();loadout.focus();};
 $('wheelName').onchange=()=>{if($('wheelName').value.trim())state().loadouts[state().active].name=$('wheelName').value.trim().slice(0,22);changed();};
 $('wheelSlow').onchange=()=>{state().slow=$('wheelSlow').checked;changed();};
 $('wheelBinding').onchange=()=>{state().binding=$('wheelBinding').value;changed();};
 function keydown(event){
  if(!dialog.open)return;
  if(event.key==='Escape'&&held){event.preventDefault();dialog.close('cancel');return;}
  if(event.target.matches('input,select')||event.repeat)return;
  if(held&&event.code==='KeyQ'){event.preventDefault();cycle();return;}
  const selectable=entries.filter(({working})=>working).map(({button})=>button);
  if(/^[1-8]$/.test(event.key)){event.preventDefault();entries[Number(event.key)-1]?.button.click();return;}
  if(!event.key.startsWith('Arrow')||!selectable.length)return;
  event.preventDefault();const index=selectable.indexOf(document.activeElement),back=['ArrowLeft','ArrowUp'].includes(event.key);
  selectable[(index<0?(back?selectable.length-1:0):(index+(back?-1:1)+selectable.length)%selectable.length)].focus();
 }
 dialog.addEventListener('keydown',keydown);
 document.addEventListener?.('keydown',event=>{if(captured&&!dialog.contains(event.target))keydown(event);},{signal});
 dialog.addEventListener('close',()=>{held=null;captured=false;highlight(null);onClose();});
 return {
  down(event){
   if(event.repeat||event.altKey||event.metaKey||event.ctrlKey)return false;
   const binding=state().binding,chord=binding===defaultBinding;
   if(chord?event.code!=='KeyQ'||!event.shiftKey:event.code!==binding||event.shiftKey)return false;
   if(!open(chord?'Shift':event.code))return false;
   if(chord)cycle();
   event.preventDefault();return true;
  },
  up(event){
   if(!dialog.open||!held||(held==='Shift'?event.key!=='Shift'||event.shiftKey:event.code!==held))return false;
   event.preventDefault();held=null;
   if(!choose(entries[choice]?.working))dialog.close('cancel');
   return true;
  },
  move(dx,dy){
   if(!captured||!dialog.open)return;
   x+=dx;y+=dy;
   const distance=Math.hypot(x,y);
   if(distance>90){x*=90/distance;y*=90/distance;}
   if(distance<16){
    if(pointed)highlight(null);
    pointed=false;return;
   }
   pointed=true;highlight((Math.round(Math.atan2(x,-y)*4/Math.PI)+8)%8);
  },
  cancel(){if(dialog.open)dialog.close('cancel');},
  get slowdown(){return dialog.open&&state().slow;}
 };
}
