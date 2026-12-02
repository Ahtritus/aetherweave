export const magnitudeTiers=Object.freeze([
 {name:'Much less',words:'Min Min'}, {name:'Lesser',words:'Min'}, {name:'Ordinary',words:''},
 {name:'Greater',words:'Ghar'}, {name:'Much greater',words:'Ghar Ghar'}
]);

export function pushPhrase(index){return ['Keth',magnitudeTiers[index].words,'Torr Tov'].filter(Boolean).join(' ');}

export function reviseMagnitude(source,index,scope='essence'){
 const words=magnitudeTiers[index]?.words;
 if(words===undefined)return source;
 try{
  const definition=SpellCompiler.normalizeAethari(source),operation=definition.operations[0];
  if(operation.id==='impulse')return scope==='essence'?pushPhrase(index):source;
  if(!definition.form){
   const names=definition.wordIds.filter(id=>SpellCompiler.aethariWords[id].family!=='modifier').map(id=>SpellCompiler.aethariWords[id].spokenName);
   return [names[0],words,...names.slice(1)].filter(Boolean).join(' ');
  }
  const unchanged=magnitude=>magnitudeTiers[Math.log2(magnitude.multiplier)+2].words;
  const essence=scope==='essence'?words:unchanged(operation.magnitude);
  const form=scope==='form'?words:unchanged(definition.form.magnitude);
  const binding=definition.wordIds.includes('kaer')?(operation.sustained?'Kaer Sae Aev':'Kaer Sae'):'';
  return ['Luma',essence,form?`(${form} Orbis)`:'Orbis',binding].filter(Boolean).join(' ');
 }catch{return source;}
}

export function magnitudeScroll({getWorking,prepare,reading,apply,notify}){
 let travel=0,last=0,source=null;
 return event=>{
  if(!event.altKey)return false;
  const working=getWorking();
  if(!working)return true;
  const now=event.timeStamp;
  if(now-last>280||working.formula!==source)travel=0;
  source=working.formula;last=now;
  travel+=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?100:1);
  if(Math.abs(travel)<36)return true;
  const direction=Math.sign(travel);travel=0;
  try{
   if(!Object.hasOwn(SpellCompiler.aethariWords,source.trim().split(/\s+/)[0].toLowerCase()))throw Error('Ready an Aethari working to change its magnitude.');
   const definition=SpellCompiler.normalizeAethari(source),tier=Math.log2(definition.operations[0].magnitude.multiplier)+2;
   const index=Math.max(0,Math.min(4,tier+direction)),next=reviseMagnitude(source,index);
   const plan=prepare({source:next}),cost=reading(plan);
   apply(next);notify(`${magnitudeTiers[index].name} · ${cost}`);
  }catch(error){notify(error.message);}
  return true;
 };
}

const lightTrials=[['Ordinary','Luma Orbis'],['Greater Light','Luma Ghar Orbis'],['Greater Sphere','Luma (Ghar Orbis)']];
const trials={push:magnitudeTiers.map(({name},i)=>[name,pushPhrase(i)]),light:lightTrials};

function fixture(){
 const state=Field.create();state.regen=0;state.bounds=[-10,15,-5,5];
 Object.assign(state.objects.self,{name:'You',x:0,z:0});state.objects.self.props.AETHER=50;
 const stone={id:'lesson_puck',name:'Clay puck',x:2,y:0,z:0,vx:0,vy:0,vz:0,movable:true,props:{MASS:2}};
 const sensor=(name,x)=>({name,x,y:0,z:0,props:{BRIGHTNESS:12}});
 state.objects={self:state.objects.self,lesson_puck:stone,near:sensor('Near glass',1),far:sensor('Far glass',3)};
 return {state,stone};
}

export function magnitudeTrial(prepare,source,perform=false){
 const {state,stone}=fixture(),[node]=prepare(source,state.objects,stone.id).body;
 const {cost,impulse}=Field.quote(state,node);
 if(!perform)return {node,cost,impulse};
 const start=stone.x;
 Field.cast(state,node);
 const speed=stone.vx;
 for(let i=0;i<75;i++)Field.tick(state,.02);
 return {node,cost,impulse,travel:stone.x-start,speed,spent:50-state.objects.self.props.AETHER,
  near:state.objects.near.props.BRIGHTNESS-12,far:state.objects.far.props.BRIGHTNESS-12};
}

export function setupMagnitudeLesson({prepare,openGrimoire}){
 const $=id=>document.getElementById(id),dialog=$('magnitudeLesson'),type=$('magnitudeKind'),choices=$('magnitudeTier');
 const reading=$('magnitudeReading'),result=$('magnitudeResult'),rig=$('magnitudeRig');
 let source='';
 const number=n=>Number(n.toFixed(2));
 function preview(){
  source=trials[type.value][Number(choices.value)][1];
  $('magnitudePhrase').textContent=source;result.textContent='';rig.removeAttribute('data-ran');
  rig.dataset.kind=type.value;rig.style.setProperty('--puck','0%');rig.style.setProperty('--spread','0%');
  try{
   const {node,cost,impulse}=magnitudeTrial(prepare,source);
   reading.textContent=type.value==='push'?`${cost} ae · ${impulse} N·s · 6 m reach`:`${number(cost)} ae · ${node.strength} lm · ${number(node.radius)} m radius`;
   $('magnitudeRun').disabled=false;
  }catch(error){reading.textContent=error.message;$('magnitudeRun').disabled=true;}
 }
 function refresh(){
  choices.replaceChildren(...trials[type.value].map(([name],i)=>new Option(name,i)));
  choices.value=type.value==='push'?'2':'0';preview();
 }
 type.onchange=refresh;choices.onchange=preview;
 $('magnitudeRun').onclick=()=>{
  try{
   const {node,travel,speed,near,far,spent}=magnitudeTrial(prepare,source,true);
   if(type.value==='push'){
    rig.style.setProperty('--puck',Math.min(100,travel/7*100)+'%');
    result.textContent=`The puck moved ${number(travel)} m and started at ${number(speed)} m/s. The bench spent ${number(spent)} ae.`;
   }else{
    rig.style.setProperty('--spread',Math.min(100,node.radius/9.6*100)+'%');
    rig.style.setProperty('--glow',Math.min(.92,.22+node.strength/420));
    result.textContent=`Near glass: ${number(near)} extra lux. Far glass: ${number(far)} extra lux. The bench spent ${number(spent)} ae.`;
   }
   rig.setAttribute('data-ran','');
  }catch(error){result.textContent=error.message;}
 };
 $('magnitudeCopy').onclick=()=>{dialog.close();openGrimoire('compose',source);};
 return ()=>{
  refresh();
  try{
   const ordinary=magnitudeTrial(prepare,pushPhrase(2),true),greater=magnitudeTrial(prepare,pushPhrase(3),true);
   $('magnitudeDemonstration').textContent=`Maeron’s demonstration moved the puck ${number(ordinary.travel)} m with ordinary Push and ${number(greater.travel)} m with Ghar. Your trials use the same puck and starting position.`;
  }catch{$('magnitudeDemonstration').textContent='Attune the bridge words to compare Maeron’s Push workings.';}
 };
}
