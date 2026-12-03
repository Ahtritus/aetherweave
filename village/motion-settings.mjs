const storageKey='aetherweave.motion';
const choices=['system','reduced','normal'];
let choice='system',system,initialized=false;

export function usesReducedMotion(preference,systemReduced){
 return preference==='reduced'||preference!=='normal'&&systemReduced;
}

export function reducedMotion(){return usesReducedMotion(choice,!!system?.matches);}

function syncMotion(){document.documentElement.dataset.motion=reducedMotion()?'reduced':'normal';}

export function bindMotionSettings(){
 if(!initialized){
  initialized=true;system=window.matchMedia('(prefers-reduced-motion: reduce)');
  try{const saved=localStorage.getItem(storageKey);if(choices.includes(saved))choice=saved;}catch{}
  system.addEventListener('change',syncMotion);
 }
 const input=document.getElementById('motionMode');
 input.value=choice;syncMotion();
 input.onchange=()=>{
  if(!choices.includes(input.value))return;
  choice=input.value;
  try{localStorage.setItem(storageKey,choice);}catch{}
  syncMotion();
 };
}
