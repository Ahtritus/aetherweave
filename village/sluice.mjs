export const sluiceSite = {
 windlass:{id:'sluice_windlass',x:119,z:8},
 basin:{id:'sluice_basin',x:116,z:10},
 seam:{x:123,z:8},
 trail:[{x:105.4,z:2.1},{x:108,z:2.4},{x:110,z:3.7},{x:112,z:5.5},{x:114,z:7},{x:116,z:8}],
 vents:[{x:133,z:4.5},{x:133,z:8},{x:133,z:11.5}]
};

export const waterWallFormula = 'WARD WATER AT TARGET WITH 4 L FOR 4 s WITHIN 8 m';
export const keeperLedger = '“The black roots chased the sound of falling water. We shut the lower cut to save the upper wheel. If one gate fails, the other must hold.” The last entry is signed by Anwen’s grandmother.';

export function beginSluice(p){
 if(!p.flags.riverHome||p.flags.sluiceStarted)return null;
 p.flags.sluiceStarted=true;
 p.trackedQuest='sluice';
 return 'Anwen: The keeper was my grandmother. I found her sketch of a water wall. Take her working and her waterskin. I filled it from the well. Follow the road past the watchtower.';
}

export function fillWaterskin(field){
 const capacity=SpellEngine.wardWaterCapacity;
 if(field.water>=capacity)return 'Your waterskin is full.';
 field.water=capacity;
 return 'Waterskin filled · '+capacity+' L.';
}

export function sluiceOutcome(p,choice){
 if(!p.flags.sluiceSecured||p.sluiceOutcome||!['open','sealed'].includes(choice))return null;
 p.sluiceOutcome=choice;
 p.gold+=12;
 return choice==='open'
  ? 'Anwen opens the lower cut from the mill. “The old channel can run again. We’ll watch the grate at every shift change.” She pays you twelve crowns.'
  : 'Anwen pins the lower cut shut. “The mill has water enough. We’ll keep the roots away from the old channel while we learn what draws them.” She pays you twelve crowns.';
}

export function sluiceObjective(p){
 if(p.sluiceOutcome)return {title:p.sluiceOutcome==='open'?'The lower cut runs':'The lower cut is sealed',hint:'Anwen keeps the keeper’s ledger at the mill. Water Wall remains in your grimoire.',target:'miller',label:'Visit Anwen'};
 if(p.flags.sluiceSecured)return {title:'Bring Anwen the ledger',hint:'Return to the millrace and decide with Anwen whether to open the lower cut.',target:'miller',label:'Return to Anwen'};
 if(p.flags.sluiceStarted)return {title:'Defend the lower sluice',hint:'Bring water and prepare Water Wall. At the windlass, face the bronze seam and stop all three root bolts before they hit the machinery.',target:sluiceSite.windlass.id,label:'Reach the lower sluice'};
 return {title:'The Lower Sluice',hint:'Ask Anwen about the black roots to begin.',target:'miller',label:'Speak to Anwen'};
}

const volleyTimes=[1.6,3,4.4], waveSize=volleyTimes.length;
const isSluiceBolt=shot=>shot.owner==='sluice_roots';

export function startSluiceDefense(p,field){
 if(!p.flags.sluiceStarted||p.flags.sluiceSecured||field.sluiceDefense)return null;
 return field.sluiceDefense={start:field.time,launched:0,caught:0};
}

export function cancelSluiceDefense(field){
 field.sluiceDefense=null;
 for(const shot of field.shots)if(isSluiceBolt(shot))shot.done=true;
 field.shots=field.shots.filter(shot=>!isSluiceBolt(shot));
}

export function stepSluiceDefense(field){
 const attempt=field.sluiceDefense;
 if(!attempt)return;
 const {windlass,vents}=sluiceSite,player=field.objects.self;
 if(Math.hypot(windlass.x-player.x,windlass.z-player.z)>21){
  cancelSluiceDefense(field);
  return 'The unattended windlass slips back. Return to try again.';
 }
 const next=attempt.launched;
 if(next>=waveSize||field.time<attempt.start+volleyTimes[next])return;
 const vent=vents[next],dx=windlass.x-vent.x,dz=windlass.z-vent.z,length=Math.hypot(dx,dz);
 attempt.launched++;
 field.shots.push({...vent,y:1,dx:dx/length,dy:0,dz:dz/length,speed:10,range:length+1,travel:0,
  owner:'sluice_roots',target:windlass.id,resource:'AETHER',damage:12,push:0,radius:0,color:0xbded90});
}

export function sluiceWarning(field){
 const attempt=field.sluiceDefense;
 if(!attempt||attempt.launched>=waveSize)return null;
 const wait=volleyTimes[attempt.launched]-(field.time-attempt.start);
 return wait<=.85?attempt.launched:null;
}

export function resolveSluiceBolt(p,field,shot,outcome){
 const attempt=field.sluiceDefense;
 if(!attempt||!isSluiceBolt(shot))return null;
 if(outcome!=='ward'){
  cancelSluiceDefense(field);
  return {message:outcome==='windlass'?'A root bolt jams the windlass. Refill if needed and turn it again.':'A bolt escaped the water wall. The windlass slips back. Try again.'};
 }
 attempt.caught++;
 if(attempt.caught<waveSize)return {message:'Water Wall caught the bolt · '+attempt.caught+' / '+waveSize+'.'};
 p.flags.sluiceSecured=true;
 cancelSluiceDefense(field);
 return {secured:true,message:'The windlass locks. You unfold the keeper’s ledger from its case. Bring it to Anwen.'};
}
