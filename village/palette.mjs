import {waterWallFormula} from './sluice.mjs';
import {chooseQuickWeaveKey,defaultCastingKeys,eventCastingKey,restoreQuickWeaveKey,runeKey,slotCount} from './casting-keys.mjs';
import {aethariPhrase,compileLive} from './live-magic.mjs';
import {glyphImage} from './glyphs.mjs';

const movementWords = {I:'TOWARD',O:'AWAY'};
const actionWords = {Q:'SENSE',R:'TRANSFER'};

function choiceWord(key,label){
 return movementWords[key] || actionWords[key] || label.toUpperCase();
}
export function translateShort(text,bindings,quick){
 let sequence='';
 for(const key of text.replace(/\s/g,'').toUpperCase()){
  const {choices}=quick(sequence);
  const custom=Object.entries(choices).find(([k,label])=>bindings[choiceWord(k,label)]===key);
  sequence+=custom?.[0] || key;
 }
 return quick(sequence);
}
export function spellSource(text,bindings,compiler){
 return text.split(/(?:\r?\n)/).map(line=>{
  const [formula,comment]=line.split(/(?=#)/,2);
  return formula.split(/(\bTHEN\b|;)/i).map((part,i)=>i%2?part:expandAction(part,bindings,compiler)).join(' ')+(comment?' '+comment:'');
 }).join('\n').trim();
}
function expandAction(text,bindings,compiler){
 const source=text.trim();
 if(!source)return '';
 const fullWord=token=>compiler.words.includes(token.toUpperCase())||Object.hasOwn(compiler.aethariWords,token.toLowerCase());
 if(/^[a-z0-9]+$/i.test(source)&&!fullWord(source)){
  const q=translateShort(source,bindings,compiler.quick);
  if(!q.source)throw Error('Choose '+Object.entries(q.choices).map(([key,label])=>(bindings[choiceWord(key,label)] || key)+' '+label).join(' or ')+'.');
  return q.source;
 }
 const expanded=source.replace(/(?<!\S)\.(?:\{([a-z0-9]{1,3})\}|([a-z][a-z0-9]{0,2})\b)/gi,(_token,explicit,shortcut)=>{
  const key=(explicit||shortcut).toUpperCase();
  const word=Object.keys(bindings).find(w=>bindings[w]===key.toUpperCase());
  if(word)return word;
  throw Error('Assign a word to '+key.toUpperCase()+' in the glossary.');
 });
 let previous='';
 return expanded.split(/(\s+)/).map(token=>{
  if(!token.trim())return token;
  const isUnit=/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(previous)&&/^(?:N|J|L|S|M|AE|LM|KG|LUX|MS|MIN)$/i.test(token);previous=token;
  if(isUnit||fullWord(token)||token!==token.toUpperCase())return token;
  return Object.keys(bindings).find(w=>bindings[w]===token)||token;
 }).join('');
}

export function setupPalette({getObjects,getTarget,quote,flashReach,cast,onOpen,onClose,getProgress,getRecipes,prepare,save,onChange,getRecents=()=>[]}){
 const $=id=>document.getElementById(id), compiler=SpellCompiler;
 const words=[...compiler.words,...Object.keys(compiler.aethariWords).map(id=>id.toUpperCase())];
 const bindings=getProgress().bindings;
 let spells=getRecipes();
 let active=0, rows=[], current=null,editingId=null;
 function append(text,field=$('spellFormula')){const start=field.selectionStart??field.value.length,end=field.selectionEnd??start,prefix=start&&!/\s$/.test(field.value.slice(0,start))?' ':'';field.setRangeText(prefix+text+' ',start,end,'end');field.focus();field.dispatchEvent(new Event('input'));}
 function wordChips(){
  const list=$('composeWords');list.replaceChildren();
  for(const word of getProgress().words){const b=document.createElement('button'),key=document.createElement('kbd'),glyph=glyphImage(word.toLowerCase());b.type='button';key.textContent=bindings[word]||'—';if(glyph)b.append(glyph);b.append(key,' '+word);b.onclick=()=>append(word);list.append(b);}
  const presets=$('composePresets');presets.replaceChildren();
  for(const [name,formula] of [['Lift yourself','MOVE SELF UP'],['Lift target','MOVE TARGET UP'],['Hold target','HOLD TARGET'],['Light yourself','EMIT LIGHT AT SELF'],['Water Wall',waterWallFormula]]){
   if(!formula.split(' ').filter(w=>compiler.words.includes(w)).every(w=>getProgress().words.includes(w)))continue;
   const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{
    const field=$('spellFormula'),prior=field.value.trimEnd();
    field.setSelectionRange(field.value.length,field.value.length);
    append(prior&&!/(?:\bTHEN|;)$/i.test(prior)?'THEN '+formula:formula);
   };presets.append(b);
  }
 }
 $('chainSpell').onclick=()=>append('THEN');
 $('newSpell').onclick=()=>{editingId=null;$('saveSpell').reset();compositionPreview();$('saveRecipeButton').textContent='Save spell';$('glossaryNote').textContent='New working. Click word tiles or enter keys separated by spaces.';};
 function describe(plan){
  let text=SpellEngine.explain(plan,getObjects());
  if(plan.body.some(n=>['IF','LET','REPEAT'].includes(n.op)))return text+'\n\nReadings are taken as the working runs. Each executed action pays its own aether cost.';
  try{
   const quotes=plan.body.map(n=>quote(n));
   const cost=quotes.reduce((total,entry)=>total+entry.cost,0),reserve=getObjects().self.props.AETHER;
   text+='\n'+(plan.interval?'Estimated aether per run':plan.body.length>1?'Estimated sequence cost':'Aether cost')+' · '+cost.toFixed(2)+' ae'+(reserve+1e-9<cost?' · '+reserve.toFixed(1)+' ae available':'');
   for(const entry of quotes){
    if(entry.warning)text+='\n'+entry.warning;
    else if(entry.a&&entry.targetDistance!==undefined)text+='\n'+entry.a.name+' · '+entry.targetDistance.toFixed(1)+' m';
   }
  }catch(error){text+='\n'+error.message;}
  if(plan.body.some(n=>n.op==='EMIT')){
   const reach=Math.max(...plan.body.filter(n=>n.op==='EMIT').map(n=>flashReach(n.strength)));
   text+='\n'+(reach?`Dazzles a winding-up sporewisp within ${reach.toFixed(1)} m if it faces the light and can see it. A shorter pulse costs less.`:'Steady light. Sporewisps need a pulse of at least 400 lm to break their aim. More lumens and longer duration both cost more aether.');
  }
  const heat=plan.body.filter(n=>n.op==='PROJECT'&&n.resource==='HEAT');
  if(heat.length)text+='\n'+heat.length+(heat.length===1?' heat shot.':' heat shots. Keep aiming between shots.')+' More joules per shot spend more aether.';
  const wards=plan.body.filter(n=>n.op==='WARD');
  if(wards.length)text+='\n'+wards.reduce((total,n)=>total+n.amount,0)+' L of water from your waterskin. More litres make a wider wall. More seconds cost more aether. The wall catches spells from either side.';
  return text;
 }
 function compositionPreview(){
  const preview=$('composePreview'),draft=$('spellFormula').value;
  if(!draft.trim()){preview.textContent='';return;}
  try{
   const source=spellSource(draft,bindings,compiler),objects=getObjects(),aim=getTarget();
   const targets=aim||aethariPhrase(source)?[aim]:[undefined,...Object.keys(objects)];
   let failure;
   for(const target of targets){
    try{
     const plan=compileLive(source,objects,target);
     preview.textContent=(!aim&&target?'Preview target · '+objects[target].name+'\n\n':'')+describe(plan);
     return;
    }catch(error){failure??=error;}
   }
   throw failure;
  }catch(error){preview.textContent=error.message;}
 }
 $('spellFormula').addEventListener('input',compositionPreview);
 function compile(source,id){return prepare({source,id});}
 function refresh(){
  spells=getRecipes();
  const query=$('seq').value.trim().toLowerCase();
  rows=spells.filter(s=>!query||s.name.toLowerCase().includes(query));
  current=rows.find(s=>s.name.toLowerCase()===query) || null;
  const list=$('spellResults');list.replaceChildren();
  rows.forEach((spell,i)=>{
   const button=document.createElement('button'),name=document.createElement('strong'),desc=document.createElement('small'),kbd=document.createElement('kbd');
   const slot=getProgress().slots.indexOf(spell.id);
   name.textContent=spell.name;desc.textContent=spell.hint || 'Your own working';kbd.textContent=slot<0?'':getProgress().castingKeys[slot];
   button.append(name,desc,kbd);button.classList.toggle('active',i===active);
   button.onclick=()=>{ $('seq').value=spell.name;active=i;refresh();$('seq').focus(); };
   list.append(button);
  });
  const input=$('seq').value.trim(), candidate=current?.formula || input;
  const target=getObjects()[getTarget()];
  $('targetLabel').textContent=target?'Under your reticle · '+target.name:'Point at a person or object before casting a working that uses TARGET.';
  $('cast').disabled=!candidate;
  if(!input){$('spellPreview').textContent='Choose a spell, or type a sequence such as ELFS.';return;}
  try{
   const plan=compile(candidate,current?.id);
   let text=describe(plan);
   for(const n of plan.body)if(n.op==='MOVE'&&n.dir==='UP'&&n.strength<(getObjects()[n.id]?.props.MASS||0)*9.81)text+='\nTo lift '+getObjects()[n.id].name+', use more than '+Math.ceil(getObjects()[n.id].props.MASS*9.81)+' N. This lower force only reduces their effective weight.';
   $('spellPreview').textContent=text;
  }catch(error){$('spellPreview').textContent=rows.length&&!current?'Choose a result below or keep typing.':error.message;}
 }
 function open(){
  if($('glossary').open||$('palette').open)return;
  $('seq').value='';active=0;$('palette').showModal();onOpen();refresh();$('seq').focus();
 }
 function submit(){
  const query=$('seq').value.trim();
  if(!query&&rows[active]){$('seq').value=rows[active].name;refresh();}
  try{const plan=compile(current?.formula || $('seq').value.trim(),current?.id);cast(plan);$('palette').close();}
  catch(error){$('spellPreview').textContent=error.message;}
 }
 $('magic').onclick=open;$('cast').onclick=submit;
 $('palette').addEventListener('close',onClose);
 $('seq').oninput=()=>{active=0;refresh();};
 $('seq').onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   if(!rows.length)return;
   e.preventDefault();active=(active+rows.length+(e.key==='ArrowDown'?1:-1))%rows.length;refresh();
   $('spellResults').children[active]?.scrollIntoView({block:'nearest'});return;
  }
  if(e.key==='Enter'){
   e.preventDefault();
   if(rows[active]&&!current&&$('seq').value.trim()) {
    try{compile($('seq').value); }catch{$('seq').value=rows[active].name;refresh();}
   }
   submit();
  }
 };
 function glossary(){
  $('wordFilter').value='';showWords();showSpells();showCastingKeys();wordChips();$('glossary').showModal();onOpen();
 }
 $('words').onclick=glossary;$('glossary').addEventListener('close',onClose);
 function showWords(){
  const filter=$('wordFilter').value.toUpperCase(), list=$('wordList');list.replaceChildren();
  $('wordCount').textContent=getProgress().words.length+' / '+words.length+' words understood';
  for(const word of words.filter(w=>w.includes(filter))){
   const label=document.createElement('label'),input=document.createElement('input');
   const known=getProgress().words.includes(word);
   const definition=compiler.aethariWords[word.toLowerCase()];
   if(definition)label.append(glyphImage(definition.id));
   label.append(definition?word+' · '+definition.translation:word,input);input.value=bindings[word] || '';input.placeholder=known?'Key':'Locked';input.maxLength=3;input.disabled=!known;label.classList.toggle('unknown',!known);
   input.setAttribute('aria-label',word+' key');
   input.oninput=()=>{input.value=input.value.toUpperCase().replace(/[^A-Z0-9]/g,'');};
   input.onchange=()=>{
    const key=input.value.toUpperCase().replace(/[^A-Z0-9]/g,'');input.value=key;
    const existing=Object.keys(bindings).find(w=>bindings[w]===key && w!==word);
    if(existing){$('glossaryNote').textContent=key+' already belongs to '+existing+'.';input.value=bindings[word] || '';return;}
    bindings[word]=key;
    $('glossaryNote').textContent=key?word+' assigned to '+key+'.':word+' key cleared.';wordChips();onChange();
   };list.append(label);
  }
 }
 $('wordFilter').oninput=showWords;
 function showCastingKeys(){
  const state=getProgress(),grid=$('castingKeys');
  grid.replaceChildren();
  for(let slot=0;slot<slotCount;slot++){
   const row=document.createElement('div'),title=document.createElement('strong');
   title.textContent='Slot '+(slot+1);row.append(title);
   for(const [label,index] of [['Equip',slot],['Cast',slot+slotCount]]){
    const field=document.createElement('label'),input=document.createElement('input');
    field.textContent=label+' ';input.readOnly=true;input.value=state.castingKeys[index];input.setAttribute('aria-label',label+' slot '+(slot+1));
    input.onkeydown=event=>{
     if(event.key==='Tab'||event.key==='Escape'||event.ctrlKey||event.metaKey||event.altKey||event.key==='Shift')return;
     event.preventDefault();
     const key=eventCastingKey(event),note=$('castingKeyNote');
     if(!key){note.textContent='Choose an unused letter, digit or Shift chord.';return;}
     if(key===state.quickWeaveKey||state.castingKeys.some((value,i)=>value===key&&i!==index)){note.textContent=key+' is already assigned.';return;}
     state.castingKeys[index]=key;input.value=key;
     note.textContent=label+' slot '+(slot+1)+' with '+key+'.';onChange();
    };
    field.append(input);row.append(field);
   }
   grid.append(row);
  }
  const label=document.createElement('label'),input=document.createElement('input');
  label.textContent='Open Quick Weave ';input.readOnly=true;input.value=state.quickWeaveKey;input.setAttribute('aria-label','Open Quick Weave key');
  input.onkeydown=event=>{
   if(['Tab','Escape'].includes(event.key)||event.ctrlKey||event.altKey||event.metaKey)return;
   event.preventDefault();const key=chooseQuickWeaveKey(eventCastingKey(event),state.castingKeys);
   if(!key){$('castingKeyNote').textContent='Choose an unused letter or digit.';return;}
   state.quickWeaveKey=key;input.value=key;$('castingKeyNote').textContent='Open Quick Weave with '+key+'.';onChange();
  };
  label.append(input);grid.append(label);
 }
 $('resetCastingKeys').onclick=()=>{
  const state=getProgress();state.castingKeys=[...defaultCastingKeys];state.quickWeaveKey=restoreQuickWeaveKey(null,state.castingKeys);showCastingKeys();
  $('castingKeyNote').textContent='Default casting keys restored.';onChange();
 };
 function showSpells(){
  const list=$('savedSpells');list.replaceChildren();
  for(const spell of getRecipes()){
   const p=document.createElement('article'),title=document.createElement('strong'),hint=document.createElement('small'),actions=document.createElement('div');
   title.textContent=spell.name;hint.textContent=spell.hint||'Your own working';actions.className='recipe-actions';p.append(title,hint,actions);
   const inspect=document.createElement('button');inspect.textContent=spell.id.startsWith('custom_')?'Edit':'Inspect';inspect.onclick=()=>{editingId=spell.id.startsWith('custom_')?spell.id:null;$('spellFormula').value=spell.formula;$('spellName').value=editingId?spell.name:'';$('saveRecipeButton').textContent=editingId?'Update spell':'Save spell';$('glossaryNote').textContent=editingId?'Editing '+spell.name+'. PROJECT follows your aim. TARGET is the subject under your reticle at the start.':'A copy of '+spell.name+'. To change or save it, first learn all of its words.';compositionPreview();$('spellFormula').scrollIntoView({block:'center',behavior:'smooth'});};actions.append(inspect);
   for(let i=0;i<slotCount;i++){
    const button=document.createElement('button');button.textContent='Slot '+(i+1);button.classList.toggle('equipped',getProgress().slots[i]===spell.id);
    button.onclick=()=>{getProgress().slots[i]=spell.id;onChange();showSpells();};actions.append(button);
   }
   const state=getProgress(),label=document.createElement('label'),rune=document.createElement('input');
   label.className='rune-binding';label.textContent='Rune combo ';
   rune.maxLength=6;rune.value=state.runes[spell.id]||'';rune.placeholder='e.g. KF';rune.setAttribute('aria-label',spell.name+' rune combo');
   rune.onchange=()=>{
    const value=rune.value.trim(),key=runeKey(value),note=$('glossaryNote');
    if(value&&!key){note.textContent='Use two to six letters or digits.';rune.value=state.runes[spell.id]||'';return;}
    if(key&&Object.entries(state.runes).some(([id,assigned])=>id!==spell.id&&assigned===key)){
     note.textContent=key+' is already assigned.';rune.value=state.runes[spell.id]||'';return;
    }
    if(key)state.runes[spell.id]=key;else delete state.runes[spell.id];
    rune.value=key||'';note.textContent=key?spell.name+' · Q, '+key.split('').join(' ')+', Enter.':'Rune combo cleared.';onChange();
   };
   label.append(rune);actions.append(label);
   if(spell.id.startsWith('custom_')){const del=document.createElement('button');del.textContent='Remove';del.onclick=()=>{state.custom=state.custom.filter(s=>s.id!==spell.id);state.slots=state.slots.map(id=>id===spell.id?null:id);delete state.runes[spell.id];onChange();showSpells();};actions.append(del);}
   list.append(p);
  }
  const recents=$('recentWorkings');recents.replaceChildren();
  for(const source of getRecents()){
   const button=document.createElement('button');button.type='button';button.textContent=source;
   button.onclick=()=>{$('newSpell').click();$('spellFormula').value=source;compositionPreview();$('spellName').focus();};recents.append(button);
  }
  recents.parentElement.hidden=!recents.children.length;
 }
 $('saveSpell').onsubmit=e=>{
  e.preventDefault();
  const name=$('spellName').value.trim(), source=$('spellFormula').value.trim();
  try{
   if(!name||!source)throw Error('Enter a name and a formula.');
   save(name,source,editingId);e.currentTarget.reset();compositionPreview();editingId=null;$('saveRecipeButton').textContent='Save spell';showSpells();onChange();
   $('glossaryNote').textContent='Saved '+name+'. Press K to find it.';
  }catch(error){
   $('glossaryNote').textContent=error.message;
   if(error.wordIndex!==undefined){
    const field=$('spellFormula'),token=[...field.value.matchAll(/\S+/g)][error.wordIndex];
    field.focus();field.setSelectionRange(token?.index??field.value.length,token?token.index+token[0].length:field.value.length);
   }
  }
 };
 return {open,glossary};
}
