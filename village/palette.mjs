import {waterWallFormula} from './sluice.mjs';
import {chooseQuickWeaveKey,defaultCastingKeys,eventCastingKey,restoreQuickWeaveKey,runeKey,slotCount} from './casting-keys.mjs';
import {aethariPhrase,readAethariDraft} from './live-magic.mjs';
import {glyphImage} from './glyphs.mjs';
import {inspectWorking,workingGlyph} from './working-set.mjs';
import {magnitudeTiers,pushPhrase,reviseMagnitude} from './magnitude.mjs';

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

export function firstPushStep(source){
 const words=source.replace(/#[^\n]*/g,'').trim().toLowerCase().split(/\s+/).filter(Boolean);
 const order=['keth','torr','tov'];
 return words.length<=order.length&&words.every((word,i)=>word===order[i])?words.length:-1;
}

export function setupGrimoire({getObjects,getTarget,quote,onOpen,onClose,getProgress,getRecipes,getReady,ready,prepare,save,onChange,getRecents=()=>[],firstSpell=()=>false}){
 const $=id=>document.getElementById(id), compiler=SpellCompiler;
 const words=[...compiler.words,...Object.keys(compiler.aethariWords).map(id=>id.toUpperCase())];
 const bindings=getProgress().bindings;
 const dialog=$('glossary'),formula=$('spellFormula'),slotSelect=$('inscribeSlot');
 const steps=['keth','torr','tov'];
 const tierSelect=$('draftTier'),scopeSelect=$('draftScope');
 magnitudeTiers.forEach(({name},i)=>tierSelect.add(new Option(name,i)));
 tierSelect.onchange=()=>setDraft(reviseMagnitude(formula.value.trim(),Number(tierSelect.value),scopeSelect.value));
 scopeSelect.onchange=()=>compositionPreview();
 let editingId=null;
 const guided=()=>!editingId&&firstSpell();
 function showPage(next){
  for(const tab of $('grimoireTabs').children)tab.setAttribute('aria-pressed',String(tab.dataset.page===next));
  for(const page of dialog.querySelectorAll('[data-grimoire-page]'))page.hidden=page.dataset.grimoirePage!==next;
 }
 for(const tab of $('grimoireTabs').children)tab.onclick=()=>showPage(tab.dataset.page);
 function setDraft(text){formula.value=text;compositionPreview();}
 function append(text,field=formula){const start=field.selectionStart??field.value.length,end=field.selectionEnd??start,prefix=start&&!/\s$/.test(field.value.slice(0,start))?' ':'';field.setRangeText(prefix+text+' ',start,end,'end');field.focus();compositionPreview();}
 function fillSlots(preferred){
  const state=getProgress(),recipes=getRecipes();slotSelect.replaceChildren();
  slotSelect.add(new Option('Library only',''));
  state.slots.forEach((id,slot)=>slotSelect.add(new Option(state.castingKeys[slot]+' · '+(recipes.find(recipe=>recipe.id===id)?.name||'Empty'),String(slot))));
  const empty=state.slots.indexOf(null);
  slotSelect.value=preferred??(empty<0?'':String(empty));
 }
 function resetDraft(){
  editingId=null;$('spellName').value='';$('advancedCompose').open=false;
  $('saveRecipeButton').textContent='Inscribe';$('saveReadyButton').textContent='Inscribe and ready';
  $('glossaryNote').textContent='';fillSlots();setDraft('');
 }
 function wordChips(){
  const list=$('composeWords');list.replaceChildren();
  const known=getProgress().words,tiles=$('guidedWords');tiles.replaceChildren();
  for(const word of known){
   const b=document.createElement('button'),key=document.createElement('kbd'),glyph=glyphImage(word.toLowerCase());
   b.type='button';key.textContent=bindings[word]||'—';if(glyph)b.append(glyph);b.append(key,' '+word);b.onclick=()=>append(word);list.append(b);
   const definition=compiler.aethariWords[word.toLowerCase()];if(!definition||definition.family==='modifier')continue;
   const tile=document.createElement('button'),title=document.createElement('strong'),caption=document.createElement('small');
   tile.type='button';tile.dataset.word=definition.id;tile.className='guided-word';title.textContent=definition.translation;caption.textContent=definition.spokenName;
   if(glyph)tile.append(glyphImage(definition.id));
   tile.append(title,caption);tile.onclick=()=>{
    const draft=guided()?formula.value.replace(/#[^\n]*/g,'').trim():formula.value.trim();
    setDraft([draft,definition.spokenName].filter(Boolean).join(' '));
    if(!guided())return;
    const step=firstPushStep(formula.value);
    if(step===steps.length)$('spellName').focus();
    else tiles.querySelector('.suggested')?.focus();
   };tiles.append(tile);
  }
  const presets=$('composePresets');presets.replaceChildren();
  for(const [name,source] of [['Cast a light','EMIT LIGHT AT SELF'],['Send a bolt of aether','PROJECT AETHER AT TARGET WITH 12 J FOR 0.2 s WITHIN 20 m'],['Lift yourself','MOVE SELF UP'],['Lift an object','MOVE TARGET UP'],['Hold an object','HOLD TARGET'],['Raise a water wall',waterWallFormula]]){
   if(!source.split(' ').filter(w=>compiler.words.includes(w)).every(w=>known.includes(w)))continue;
   const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>setDraft(source);presets.append(b);
  }
  for(const [name,source] of [['Push an object',pushPhrase(2)],['Shape a sphere of light','Luma Orbis']]){
   if(!known.includes('MIN')||!source.toUpperCase().split(' ').every(word=>known.includes(word)))continue;
   const button=document.createElement('button');button.type='button';button.textContent=name;button.onclick=()=>setDraft(source);presets.append(button);
  }
  $('composeLead').textContent=tiles.children.length?'Choose words by meaning to weave a phrase.':presets.children.length?'Choose an effect to start a draft.':'Read an inscription or learn a word from a teacher to start composing.';
 }
 $('chainSpell').onclick=()=>append('THEN');
 $('newSpell').onclick=resetDraft;
 $('undoWord').onclick=()=>setDraft((formula.value.trim().match(/\([^()]*\)|\S+/g)||[]).slice(0,-1).join(' '));
 function displayMagnitude(source){
  $('draftMagnitude').hidden=true;
  if(!getProgress().words.includes('MIN')||!aethariPhrase(source))return;
  try{
   const definition=readAethariDraft(source),hasForm=!!definition.form;
   $('draftScopeLabel').hidden=!hasForm;
   if(!hasForm)scopeSelect.value='essence';
   const scope=scopeSelect.value==='form'?definition.form.magnitude:definition.operations[0].magnitude;
   tierSelect.value=String(Math.log2(scope.multiplier)+2);$('draftMagnitude').hidden=false;
  }catch{}
 }
 function compositionPreview(){
  const preview=$('composePreview'),draft=formula.value.trim(),tokens=draft.match(/\([^()]*\)|\S+/g)||[];
  displayMagnitude(draft);
  const words=$('draftWords');words.replaceChildren();
  for(const token of tokens.slice(0,12)){
   const item=document.createElement('li'),glyph=glyphImage(token.toLowerCase());
   if(glyph)item.append(glyph);item.append(token);words.append(item);
  }
  if(tokens.length>12){const remainder=document.createElement('li');remainder.textContent='+'+(tokens.length-12);words.append(remainder);}
  const stepIndex=firstPushStep(draft),step=steps[stepIndex],tutorial=guided();
  const name=$('spellName'),create=$('saveReadyButton'),saveOnly=$('saveRecipeButton');
  dialog.classList.toggle('first-spell',tutorial);
  $('composeTitle').textContent=tutorial?'Create your first spell':'Compose a working';
  $('wordingLabel').textContent=tutorial?'Write the words instead':'Advanced wording';
  $('firstPhraseExample').hidden=!tutorial;
  for(const tile of $('guidedWords').children){
   const selected=tile.dataset.word===step;
   tile.classList.toggle('suggested',selected);
   tile.disabled=tutorial&&!selected;
  }
  $('undoWord').disabled=!tokens.length;
  saveOnly.hidden=tutorial;
  saveOnly.disabled=false;create.disabled=tutorial&&stepIndex!==steps.length;
  if(tutorial){
   const guidance=['Choose Force (Keth) to begin.','Choose Push (Torr) to move something away.','Choose Selected object (Tov) to cast at what you point to.','Name your spell, then choose Create and ready spell.'];
   $('composeLead').textContent=guidance[stepIndex]||'Use Force, Push and Selected object in that order. Choose Undo or clear the draft to try again.';
   create.textContent='Create and ready spell';
   if(stepIndex===steps.length&&!name.value)name.value='Push';
   if(stepIndex!==steps.length){preview.textContent=stepIndex<0?'The phrase is Keth Torr Tov.':'Moves the object you aim at. Costs 5 aether per cast.';return;}
  }else if(!editingId)create.textContent='Inscribe and ready';
  if(!draft){preview.textContent='Your reading appears as you add words.';return;}
  if(step==='torr'){
   preview.textContent='Force is the essence. Choose what it should do.';return;
  }
  try{
   const source=spellSource(draft,bindings,compiler),objects=getObjects(),aim=getTarget();
   const targets=aim||aethariPhrase(source)?[aim]:[undefined,...Object.keys(objects)];
   let failure;
   for(const target of targets){
    try{
     const {translation,cost,warnings}=inspectWorking(prepare({source},target),objects,quote);
     preview.textContent=[translation,cost,...warnings].join('\n');
     return;
    }catch(error){failure??=error;}
   }
   throw failure;
  }catch(error){preview.textContent=error.message;}
 }
 formula.addEventListener('input',compositionPreview);
 function glossary(page=getRecipes().length?'library':'compose',source){
  if(document.querySelector('dialog[open]'))return;
  $('wordFilter').value='';showWords();showSpells();showCastingKeys();wordChips();
  if(source){resetDraft();setDraft(source);$('advancedCompose').open=!aethariPhrase(source);}
  else{fillSlots(slotSelect.options.length?slotSelect.value:undefined);compositionPreview();}
  showPage(page);
  onOpen();dialog.showModal();
  const nextControl=page==='compose'&&guided()?$('guidedWords').querySelector('.suggested')||$('spellName'):null;
  (nextControl||$('grimoireTabs').querySelector('[aria-pressed=true]')).focus();
 }
 $('words').onclick=()=>glossary();dialog.addEventListener('close',onClose);
 function showWords(){
  const filter=$('wordFilter').value.toUpperCase(), list=$('wordList');list.replaceChildren();
  const state=getProgress(),deciphered=['deciphered','attuned'].includes(state.bridge?.inscription),catalog=state.chapter==='book-one'?words.filter(word=>state.words.includes(word)||deciphered&&steps.includes(word.toLowerCase())):words;
  $('wordCount').textContent=state.words.length?state.words.length+' words available to weave':'No attuned words yet';
  for(const word of catalog.filter(w=>w.includes(filter))){
   const label=document.createElement('label'),input=document.createElement('input');
   const known=getProgress().words.includes(word);
   const definition=compiler.aethariWords[word.toLowerCase()];
   if(definition){label.append(glyphImage(definition.id));label.dataset.glyphState=known?'attuned':deciphered?'deciphered':'unread';}
   label.append(definition?definition.spokenName+' · '+definition.translation+' · '+(known?'Attuned':deciphered?'Deciphered':'Unknown'):word,input);input.value=bindings[word] || '';input.placeholder=known?'Key':'Locked';input.maxLength=3;input.disabled=!known;label.classList.toggle('unknown',!known);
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
  const current=getReady();$('grimoireReady').textContent=current?'Ready · '+(current.selection.source||current.name):'';
  $('libraryEmpty').hidden=getRecipes().length>0;
  for(const spell of getRecipes()){
   const p=document.createElement('article'),title=document.createElement('strong'),heading=document.createElement('div'),hint=document.createElement('small'),actions=document.createElement('div');
   title.textContent=spell.name;hint.textContent=spell.hint||'Your own working';heading.className='library-title';heading.append(workingGlyph(spell.formula),title);actions.className='recipe-actions';p.append(heading,hint,actions);
   const inspect=document.createElement('button');inspect.textContent=spell.id.startsWith('custom_')?'Edit':'Make a copy';inspect.onclick=()=>{
    resetDraft();editingId=spell.id.startsWith('custom_')?spell.id:null;
    $('spellName').value=editingId?spell.name:'';$('saveRecipeButton').textContent=editingId?'Save changes':'Inscribe';$('saveReadyButton').textContent=editingId?'Save and ready':'Inscribe and ready';
    const slot=getProgress().slots.indexOf(spell.id);if(editingId)fillSlots(slot<0?'':String(slot));
    $('advancedCompose').open=!aethariPhrase(spell.formula);setDraft(spell.formula);showPage('compose');$('grimoireTabs').querySelector('[data-page="compose"]').focus();
   };actions.append(inspect);
   const equip=document.createElement('button');equip.textContent='Ready';equip.onclick=()=>{if(ready({id:spell.id}))dialog.close('ready');};actions.prepend(equip);
   const state=getProgress(),label=document.createElement('label'),rune=document.createElement('input');
   const slotLabel=document.createElement('label'),slotList=document.createElement('select');
   const assigned=state.slots.flatMap((id,i)=>id===spell.id?[state.castingKeys[i]]:[]);
   slotList.add(new Option(assigned.length?'Prepared · '+assigned.join(', '):'Assign slot',''));
   state.slots.forEach((id,i)=>slotList.add(new Option(state.castingKeys[i]+' · '+(getRecipes().find(recipe=>recipe.id===id)?.name||'Empty'),String(i))));
   slotList.setAttribute('aria-label','Assign slot for '+spell.name);
   slotList.onchange=()=>{if(slotList.value==='')return;state.slots[Number(slotList.value)]=spell.id;onChange();showSpells();};
   slotLabel.append(slotList);actions.append(slotLabel);
   label.className='rune-binding';label.textContent='Rune combo ';
   rune.maxLength=6;rune.value=state.runes[spell.id]||'';rune.placeholder='e.g. KF';rune.setAttribute('aria-label',spell.name+' rune combo');
   rune.onchange=()=>{
    const value=rune.value.trim(),key=runeKey(value),note=$('glossaryNote');
    if(value&&!key){note.textContent='Use two to six letters or digits.';rune.value=state.runes[spell.id]||'';return;}
    if(key&&Object.entries(state.runes).some(([id,assigned])=>id!==spell.id&&assigned===key)){
     note.textContent=key+' is already assigned.';rune.value=state.runes[spell.id]||'';return;
    }
    if(key)state.runes[spell.id]=key;else delete state.runes[spell.id];
    rune.value=key||'';note.textContent=key?spell.name+' · Shift+Q, '+key.split('').join(' ')+', Enter.':'Rune combo cleared.';onChange();
   };
   label.append(rune);actions.append(label);
   if(spell.id.startsWith('custom_')){const del=document.createElement('button');del.textContent='Remove';del.onclick=()=>{state.custom=state.custom.filter(s=>s.id!==spell.id);state.slots=state.slots.map(id=>id===spell.id?null:id);delete state.runes[spell.id];onChange();showSpells();};actions.append(del);}
   list.append(p);
  }
  const recents=$('recentWorkings');recents.replaceChildren();
  for(const source of getRecents()){
   const button=document.createElement('button');button.type='button';button.textContent=source;
   button.onclick=()=>{resetDraft();setDraft(source);$('advancedCompose').open=!aethariPhrase(source);showPage('compose');$('spellName').focus();};recents.append(button);
  }
  recents.parentElement.hidden=!recents.children.length;
 }
 $('saveSpell').onsubmit=e=>{
  e.preventDefault();
  const name=$('spellName').value.trim(),source=formula.value.trim(),slot=slotSelect.value,readyNow=e.submitter===$('saveReadyButton')||guided();
  try{
   if(guided()&&firstPushStep(source)!==steps.length)throw Error('Add Force, Push and Selected object in that order.');
   if(!source)throw Error('Add a word or choose a starting phrase.');
   if(!name){$('spellName').focus();throw Error('Give this working a name.');}
   const id=save(name,source,editingId);if(slot!=='')getProgress().slots[Number(slot)]=id;
   resetDraft();onChange();
   if(readyNow&&ready({id},slot===''?undefined:Number(slot))){dialog.close('ready');return;}
   showSpells();showPage('library');$('grimoireTabs').querySelector('[data-page="library"]').focus();
   $('glossaryNote').textContent=name+(slot===''?' is in the Grimoire. Find it in Quick Weave.':' is prepared in slot '+(Number(slot)+1)+'.');
  }catch(error){
   $('glossaryNote').textContent=error.message;
   if(error.wordIndex!==undefined){
    $('advancedCompose').open=true;
    const field=formula,token=[...field.value.matchAll(/\([^()]*\)|\S+/g)][error.wordIndex];
    field.focus();field.setSelectionRange(token?.index??field.value.length,token?token.index+token[0].length:field.value.length);
   }
  }
 };
 return glossary;
}
