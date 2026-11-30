import {waterWallFormula} from './sluice.mjs';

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
 if(/^[a-z0-9]+$/i.test(source)&&!compiler.words.includes(source.toUpperCase())){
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
  if(isUnit||compiler.words.includes(token.toUpperCase())||token!==token.toUpperCase())return token;
  return Object.keys(bindings).find(w=>bindings[w]===token)||token;
 }).join('');
}

export function setupPalette({getObjects,getTarget,setTarget,quote,flashReach,cast,onOpen,onClose,getProgress,getRecipes,prepare,save,onChange}){
 const $=id=>document.getElementById(id), compiler=SpellCompiler;
 const bindings=getProgress().bindings;
 let spells=getRecipes();
 let active=0, rows=[], current=null,editingId=null;
 function targetOptions(){
  const target=$('castTarget');target.replaceChildren();
  target.add(new Option('Choose a target…',''));
  for(const [id,o] of Object.entries(getObjects()).filter(([,o])=>o.props.HEALTH!==0))target.add(new Option(id==='self'?'You (SELF)':o.name,id));
  target.value=getTarget()||'';
 }
 $('castTarget').onchange=()=>{setTarget($('castTarget').value);refresh();};
 function append(text,field=$('spellFormula')){const start=field.selectionStart??field.value.length,end=field.selectionEnd??start,prefix=start&&!/\s$/.test(field.value.slice(0,start))?' ':'';field.setRangeText(prefix+text+' ',start,end,'end');field.focus();field.dispatchEvent(new Event('input'));}
 function wordChips(){
  const list=$('composeWords');list.replaceChildren();
  for(const word of getProgress().words){const b=document.createElement('button'),key=document.createElement('kbd');b.type='button';key.textContent=bindings[word]||'—';b.append(key,' '+word);b.onclick=()=>append(word);list.append(b);}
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
  if(plan.body.some(n=>!['PROJECT','WARD','EMIT','MOVE','HOLD','SENSE','TRANSFER'].includes(n.op)))return text;
  try{
   const cost=plan.body.reduce((total,n)=>total+quote(n).cost,0),reserve=getObjects().self.props.AETHER;
   text+='\n'+(plan.body.length>1?'Estimated sequence cost':'Aether cost')+' · '+cost.toFixed(2)+' ae'+(reserve+1e-9<cost?' · '+reserve.toFixed(1)+' ae available':'');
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
  if(!$('spellFormula').value.trim()){$('composePreview').textContent='';return;}
  try{const source=spellSource($('spellFormula').value,bindings,compiler),target=getTarget()||Object.keys(getObjects()).find(k=>getObjects()[k].movable);const plan=compiler.compile(source,getObjects(),target,{aimProjectiles:true});$('composePreview').textContent=describe(plan);}
  catch(error){$('composePreview').textContent=error.message;}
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
   name.textContent=spell.name;desc.textContent=spell.hint || 'Your own working';kbd.textContent=getProgress().slots.includes(spell.id)?String(getProgress().slots.indexOf(spell.id)+1):'';
   button.append(name,desc,kbd);button.classList.toggle('active',i===active);
   button.onclick=()=>{ $('seq').value=spell.name;active=i;refresh();$('seq').focus(); };
   list.append(button);
  });
  const input=$('seq').value.trim(), candidate=current?.formula || input;
  $('targetLabel').textContent='Projectiles follow your aim. Utility target · '+(getObjects()[getTarget()]?.name || 'Choose a person or object above');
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
  onOpen();targetOptions();$('seq').value='';active=0;$('palette').showModal();refresh();$('seq').focus();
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
  onOpen();$('wordFilter').value='';showWords();showSpells();wordChips();$('glossary').showModal();
 }
 $('words').onclick=glossary;$('glossary').addEventListener('close',onClose);
 function showWords(){
  const filter=$('wordFilter').value.toUpperCase(), list=$('wordList');list.replaceChildren();
  $('wordCount').textContent=getProgress().words.length+' / '+compiler.words.length+' words understood';
  for(const word of compiler.words.filter(w=>w.includes(filter))){
   const label=document.createElement('label'),input=document.createElement('input');
   const known=getProgress().words.includes(word);
   label.append(word,input);input.value=bindings[word] || '';input.placeholder=known?'Key':'Locked';input.maxLength=3;input.disabled=!known;label.classList.toggle('unknown',!known);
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
 function showSpells(){
  const list=$('savedSpells');list.replaceChildren();
  for(const spell of getRecipes()){
   const p=document.createElement('article'),title=document.createElement('strong'),hint=document.createElement('small'),actions=document.createElement('div');
   title.textContent=spell.name;hint.textContent=spell.hint||'Your own working';actions.className='recipe-actions';p.append(title,hint,actions);
   const inspect=document.createElement('button');inspect.textContent=spell.id.startsWith('custom_')?'Edit':'Inspect';inspect.onclick=()=>{editingId=spell.id.startsWith('custom_')?spell.id:null;$('spellFormula').value=spell.formula;$('spellName').value=editingId?spell.name:'';$('saveRecipeButton').textContent=editingId?'Update spell':'Save spell';$('glossaryNote').textContent=editingId?'Editing '+spell.name+'. PROJECT follows your aim. Utility TARGET follows your selection.':'A copy of '+spell.name+'. To change or save it, first learn all of its words.';compositionPreview();$('spellFormula').scrollIntoView({block:'center',behavior:'smooth'});};actions.append(inspect);
   for(let i=0;i<4;i++){
    const button=document.createElement('button');button.textContent='Slot '+(i+1);button.classList.toggle('equipped',getProgress().slots[i]===spell.id);
    button.onclick=()=>{getProgress().slots[i]=spell.id;onChange();showSpells();};actions.append(button);
   }
   if(spell.id.startsWith('custom_')){const del=document.createElement('button');del.textContent='Remove';del.onclick=()=>{const state=getProgress();state.custom=state.custom.filter(s=>s.id!==spell.id);state.slots=state.slots.map(id=>id===spell.id?null:id);onChange();showSpells();};actions.append(del);}
   list.append(p);
  }
 }
 $('saveSpell').onsubmit=e=>{
  e.preventDefault();
  const name=$('spellName').value.trim(), source=$('spellFormula').value.trim();
  try{
   if(!name||!source)throw Error('Enter a name and a formula.');
   save(name,source,editingId);e.currentTarget.reset();compositionPreview();editingId=null;$('saveRecipeButton').textContent='Save spell';showSpells();onChange();
   $('glossaryNote').textContent='Saved '+name+'. Press K to find it.';
  }catch(error){$('glossaryNote').textContent=error.message;}
 };
 return {open,glossary};
}
