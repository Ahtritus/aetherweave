import {newProgress} from './adventure.mjs';
import {reachAlderwick} from './bridge.mjs';

export let activeRun;

export function createRun(){
 return {publicRun:true,progress:newProgress(7,'book-one')};
}

export function activateRun(run){activeRun=run;}

export function prepareTownArrival(run,{mana,hp,ready}){
 const {progress}=run;
 if(!reachAlderwick(progress))return false;
 progress.mana=mana;progress.hp=hp;
 try{run.write?.();}
 catch(error){progress.checkpoint='road';throw error;}
 run.ready=ready;
 return true;
}
