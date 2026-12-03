const castDelay=node=>node.op==='WARD'?.24:node.op==='RING'?0:node.duration||0;

export function aethariPhrase(source){
 const phrase=source.replace(/#[^\n]*/g,'').trim();
 const first=phrase.match(/^\S+/)?.[0].toLowerCase();
 return Object.hasOwn(SpellCompiler.aethariWords,first)?phrase:null;
}

export function readAethariDraft(source){
 const phrase=aethariPhrase(source);
 if(!phrase)throw Error('Choose an Aethari working to change its magnitude or add a word.');
 return SpellCompiler.normalizeAethari(phrase,{allowImpliedTarget:true});
}

export function compileLive(source,objects,target,{aimProjectiles=true}={}){
 const phrase=aethariPhrase(source);
 if(!phrase)return validateLiveProgram(SpellCompiler.compile(source,objects,target,{aimProjectiles}));
 const definition=SpellCompiler.normalizeAethari(phrase,{aim:Field.aimedObject(objects[target])});
 const operation=definition.operations[0];
 const scale=operation.magnitude.multiplier;
 if(operation.id==='revive-embers'||operation.id==='bolt'){
  const node=operation.id==='revive-embers'
   ?{op:'REVIVE',resource:'HEAT',id:target??null,strength:2000*scale,reach:6,definition}
   :{op:'PROJECT',resource:operation.resource,id:aimProjectiles?null:target,strength:24*scale,duration:.35,reach:12,definition,seek:operation.seek};
  return validateLiveProgram({interval:0,span:0,runs:1,body:[node]});
 }
 if(operation.id==='rotate'||operation.id==='grow'){
  const node={op:operation.id==='rotate'?'ROTATE':'GROW',id:target??null,strength:scale,reach:6,definition};
  return validateLiveProgram({interval:0,span:0,runs:1,body:[node]});
 }
 if(definition.operations[0].id==='illuminate'){
  const profile=SpellEngine.lightSpec(definition);
  const node={op:'EMIT',resource:'LIGHT',id:'self',reach:0,...profile,...(operation.sustained?{upkeep:.65*scale,initialCost:2*scale+profile.radius*.25}:{}),definition};
  return validateLiveProgram({interval:0,span:0,runs:1,body:[node]});
 }
 if(operation.id==='revolve'){
  const node={op:'RING',resource:operation.resource,id:'self',definition,...SpellEngine.ringSpec(definition)};
  return validateLiveProgram({interval:0,span:0,runs:1,body:[node]});
 }
 const node={op:'IMPULSE',id:target??null,definition};
 return validateLiveProgram({interval:0,span:0,runs:1,body:[node]});
}

function measure(nodes){
 const total={steps:0,duration:0};
 for(const node of nodes){
  let part={steps:0,duration:castDelay(node)};
  if(node.op==='REPEAT'){
   const body=measure(node.body);
   part={steps:node.count*body.steps,duration:node.count*body.duration};
  }
  if(node.op==='IF'){
   const yes=measure(node.body),no=measure(node.other);
   part={steps:Math.max(yes.steps,no.steps),duration:Math.max(yes.duration,no.duration)};
  }
  total.steps+=1+part.steps;total.duration+=part.duration;
 }
 return total;
}

export function validateLiveProgram(plan){
 const {steps,duration}=measure(plan.body);
 if(plan.interval&&(plan.interval<.5||plan.span>30||plan.runs>8||duration>plan.interval+1e-9))
  throw Error('Timed workings need 0.5 s or more between runs, with up to eight runs in 30 s. Leave time for one full run.');
 if(steps*plan.runs>24||duration>60)
  throw Error('Use up to 24 executed steps and at most 60 s of actions.');
 return plan;
}

function* instructions(nodes,scope){
 for(const node of nodes){
  if(node.op==='REPEAT'){
   for(let i=0;i<node.count;i++)yield* instructions(node.body,new Map(scope));
   continue;
  }
  const matches=yield {node,scope};
  if(node.op==='IF')yield* instructions(matches?node.body:node.other,new Map(scope));
 }
}

function* runs(plan,startedAt){
 for(let i=1;i<=plan.runs;i++){
  if(plan.interval)yield {at:startedAt+i*plan.interval,run:i};
  yield* instructions(plan.body,new Map());
 }
}

export function startProgram(plan,time){
 const iterator=runs(plan,time);
 return {iterator,next:iterator.next().value,readyAt:time};
}

// Every decision reads the field when reached. Branch scopes are copied by the
// iterator, so a variable inside a repeat or branch stays local to that block.
export function advanceProgram(program,field,cast,record=()=>{}){
 while(program.next&&field.time+1e-8>=program.readyAt){
  const {at,run,node,scope}=program.next;
  if(at!==undefined){
   if(field.time+1e-8<at){program.readyAt=at;return true;}
   record('Run '+run);
   program.next=program.iterator.next().value;
   continue;
  }
  let result;
  if(node.op==='IF'||node.op==='LET'){
   result=SpellEngine.read(node.expr,scope,e=>Field.read(field,e));
   if(node.op==='IF')record(result?'Condition true':'Condition false');
   else{
    scope.set(node.name,result);
    record(node.name.toLowerCase()+' = '+String(typeof result==='number'?Number(result.toFixed(3)):result));
   }
  }else{
   record(cast(node));
   program.readyAt=field.time+castDelay(node);
  }
  program.next=program.iterator.next(result).value;
 }
 return !!program.next;
}
