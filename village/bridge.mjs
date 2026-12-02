import {awardCrowns,know} from './adventure.mjs';

export const bridgeSite=Object.freeze({
 start:[0,12], wagon:[-3.5,10.7], halden:[1.5,10.3], pillar:[2.1,6.5],
 pebble:[.8,4.1], beam:[-.85,.65], handoff:[-.85,-.35], gate:[0,-15.5],
 bankNear:-3.7,bankFar:-7.2,crossingHalfWidth:1.85
});
export const bridgeWords=['keth','torr','tov'];
export const repairDuration=5.3;
const inscriptionStates=['unread','read','deciphered','attuned'];

export function advanceInscription(progress){
 const state=progress.bridge.inscription;
 if(state==='attuned')return state;
 const next=inscriptionStates[inscriptionStates.indexOf(state)+1];
 progress.bridge.inscription=next;
 if(next==='attuned')know(progress,...bridgeWords.map(id=>id.toUpperCase()));
 return next;
}

export function bridgeBlocked(x,z,margin,repaired){
 if(Math.abs(x)>7-margin||z>16-margin||z<-17+margin)return true;
 return z<bridgeSite.bankNear+margin&&z>bridgeSite.bankFar-margin&&
  (!repaired||Math.abs(x)>bridgeSite.crossingHalfWidth-margin);
}

export function observeBridge(progress,objects){
 if(!progress.bridge.pebbleMoved&&Math.hypot(objects.pebble.x-bridgeSite.pebble[0],objects.pebble.z-bridgeSite.pebble[1])>=.3){
  progress.bridge.pebbleMoved=true;
  return 'practice';
 }
 if(progress.bridge.repaired||progress.flags.bridgeHandoff)return '';
 const beam=objects.beam;
 if(beam.z<=-.12&&beam.z>=bridgeSite.bankNear&&Math.abs(beam.x-bridgeSite.handoff[0])<=1.45){
  progress.flags.bridgeHandoff=true;
  return 'handoff';
 }
 return '';
}

export function firstPushReactionReady(elapsed,object){
 return elapsed>=1.45||elapsed>=.72&&Math.hypot(object.vx,object.vz)<.35;
}

export function finishBridge(progress){
 if(progress.bridge.repaired||!progress.flags.bridgeHandoff)return false;
 progress.bridge.repaired=true;delete progress.flags.bridgeHandoff;
 awardCrowns(progress,'bridge-payment',6);return true;
}

const smooth=t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
export function repairPose(time,origin){
 const approach=smooth(time/.95),carry=smooth((time-.95)/1.7),settle=smooth((time-2.35)/.45);
 const x=mix(origin.x,-1.26,carry),z=mix(origin.z,(bridgeSite.bankNear+bridgeSite.bankFar)/2,carry);
 const lift=smooth((time-.86)/.3)*(1-settle),angle=mix(0,Math.PI/2,carry);
 return {approach,carry,x,z,lift,angle,settle,deckStart:2.63,boardInterval:.128,rails:smooth((time-4.72)/.52)};
}

export function drawRoadCharge(progress){
 if(progress.mana>=10)return false;
 progress.mana=10;
 return true;
}

export function reachAlderwick(progress){
 if(!progress.bridge.repaired||progress.checkpoint==='town')return false;
 progress.checkpoint='town';
 return true;
}
