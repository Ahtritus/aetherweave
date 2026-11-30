import {advanceProgram,startProgram} from './live-magic.mjs';

export const vessels=[
 {id:'voss_header',name:'Header tank',x:-11,z:-25.1,amount:24,capacity:30,color:0x6c888e},
 {id:'voss_cistern',name:'Glass cistern',x:-13.6,z:-25.1,amount:4,capacity:20,color:0x6f9e92}
];
export const workshopWords=['IF','ELSE','LET','REPEAT','TIMES','EVERY','SENSE','VOLUME','BRIGHTNESS','OF','BELOW','ABOVE','EQUALS','ATLEAST','ATMOST','AND','OR','NOT','TRUE','FALSE','TRANSFER','UPTO','EXACTLY','WATER','FROM','INTO','PROJECT','AETHER','FORCE'];

const keeperBody=`LET level = SENSE VOLUME OF @voss_cistern
IF level BELOW 12 L {
  TRANSFER UPTO 5 L WATER FROM @voss_header INTO @voss_cistern
} ELSE {
  SENSE VOLUME OF @voss_cistern
}`;
export const cisternKeeper=`EVERY 2 s FOR 6 s {
${keeperBody.split('\n').map(line=>'  '+line).join('\n')}
}`;
export const pressurePair='PROJECT FORCE AT TARGET WITH 18 J FOR 0.25 s WITHIN 14 m THEN PROJECT AETHER AT TARGET WITH 20 J FOR 0.3 s WITHIN 26 m';
const benches=[
 {name:'Cistern · one reading',formula:keeperBody,cases:['4 L in the cistern','16 L in the cistern']},
 {name:'Cistern · timed readings',formula:cisternKeeper,cases:['4 L in the cistern','16 L in the cistern']},
 {name:'Pressure · two shots',formula:pressurePair,cases:['Open firing lane','Screen in the firing lane']}
];

export function vesselProps(amount,capacity){
 return {MASS:12,TEMPERATURE:14,BRIGHTNESS:12,VOLUME:amount,CAPACITY:capacity};
}

function practiceField(bench,scenario){
 const state=Field.create();
 state.regen=0;state.bounds=[-24,24,-24,24];state.water=10;
 Object.assign(state.objects.self,{name:'You',x:0,z:0});state.objects.self.props.AETHER=50;
 for(const [i,v] of vessels.entries()){
  const amount=v.id==='voss_cistern'&&bench<2&&scenario===1?16:v.amount;
  state.objects[v.id]={id:v.id,name:v.name,x:2+i*2,y:0,z:0,props:vesselProps(amount,v.capacity)};
 }
 state.objects.bench_dummy={id:'bench_dummy',name:'Pressure dummy',x:6,z:0,y:0,projectileTarget:true,props:{HEALTH:100,MASS:80,BRIGHTNESS:12,TEMPERATURE:18}};
 if(bench===2&&scenario===1)state.shotBlocked=x=>x>=3&&x<=3.3;
 return state;
}

export function rehearse(plan,state,{dx=1,dy=0,dz=0}={}){
 const notes=[];
 const record=message=>notes.push(state.time.toFixed(2)+' s  '+message);
 state.onImpact=(target,damage)=>record(target.name+' took '+damage.toFixed(1)+' impact');
 state.onShotEnd=(_shot,why)=>{if(why==='cover')record('The screen caught the shot');};
 const working=startProgram(plan,state.time);
 try{
  let running=true;
  // The live interpreter reads on the same ticks used for movement and impacts.
  while(state.time<91&&(running||state.shots.length)){
   if(running)running=advanceProgram(working,state,node=>Field.cast(state,node,node.op==='WARD'?{dx:4,dz:0}:{dx,dy,dz}),record);
   if(running||state.shots.length)Field.tick(state,.02);
  }
 }catch(error){record('Working stopped. '+error.message);}
 return notes;
}

export function setupWorkshop({prepare,save,onSaved}){
 const $=id=>document.getElementById(id);
 const bench=$('bench'),scenario=$('benchScenario'),source=$('benchFormula'),name=$('benchName'),result=$('benchResult');
 function load(){
  const b=benches[Number(bench.value)];
  source.value=b.formula;
  scenario.replaceChildren(...b.cases.map((label,index)=>new Option(label,index)));
  result.textContent='';
  $('benchReading').textContent=Number(bench.value)<2?'Compare the cistern before and after each run.':'Compare the shots with the screen raised and lowered.';
 }
 for(const [i,b] of benches.entries())bench.add(new Option(b.name,i));
 bench.onchange=load;scenario.onchange=()=>{result.textContent='';};source.oninput=()=>{result.textContent='';};
 $('benchTest').onclick=()=>{
  const index=Number(bench.value),state=practiceField(index,Number(scenario.value));
  try{
   const target=index===2?'bench_dummy':'voss_cistern';
   const plan=prepare(source.value,state.objects,target);
   const initial=state.objects.voss_cistern.props.VOLUME,log=rehearse(plan,state);
   const figures=index===2?'Dummy vitality '+state.objects.bench_dummy.props.HEALTH.toFixed(1)+'/100':
    'Glass cistern '+initial.toFixed(1)+' → '+state.objects.voss_cistern.props.VOLUME.toFixed(1)+' L · Header tank '+state.objects.voss_header.props.VOLUME.toFixed(1)+' L';
   result.textContent=figures+' · '+(50-state.objects.self.props.AETHER).toFixed(2)+' ae spent\n\n'+log.join('\n');
  }catch(error){result.textContent=error.message;}
 };
 $('benchSave').onsubmit=event=>{
  event.preventDefault();
  try{save(name.value,source.value);onSaved();result.textContent='Saved '+name.value.trim()+'. Prepare it in the grimoire or bind it to a rune combo.';}
  catch(error){result.textContent=error.message;}
 };
 load();
}
