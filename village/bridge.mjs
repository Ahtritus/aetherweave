import {awardCrowns,know} from './adventure.mjs';

export const bridgeSite=Object.freeze({
 start:[0,12], wagon:[-3.5,10.7], halden:[1.5,10.3], pillar:[2.1,6.5],
 pebble:[.8,4.1], beam:[-.85,.65], handoff:[-.85,-.35], gate:[0,-15.5],
 bankNear:-3.7,bankFar:-7.2,crossingHalfWidth:1.85
});
export const bridgeWords=['keth','torr','tov'];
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
  return 'The pebble moved. Aim at the loose beam and push it toward the marked bank.';
 }
 if(progress.bridge.repaired)return '';
 const beam=objects.beam;
 if(beam.z<=-.12&&beam.z>=bridgeSite.bankNear&&Math.abs(beam.x)<=1.85){
  progress.bridge.repaired=true;
  awardCrowns(progress,'bridge-payment',6);
  return 'Halden’s crew sets the beam and lays the planks. Halden pays 6 crowns and recommends the Willow Inn.';
 }
 return '';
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
