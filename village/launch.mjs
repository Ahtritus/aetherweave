import {activateRun,createRun} from './run-session.mjs';
import {soundscape} from './audio.mjs';
import {bindMotionSettings} from './motion-settings.mjs';

document.documentElement.dataset.edition=new URLSearchParams(location.search).get('art')==='painted'?'painted':'manga';
const initialBody=document.body.cloneNode(true);
for(const script of initialBody.querySelectorAll('script'))script.remove();

const development=document.body.hasAttribute('data-development');
const sound=soundscape({persistPreference:development});
function bindSound(){
 sound.bindButtons(...['sound','prologueSound','ageSound'].map(id=>document.getElementById(id)));
}

function showLoadError(error){
 console.error(error);
 const loading=document.getElementById('loading');
 loading.hidden=false;
 loading.querySelector('p').textContent=error.message||'The game could not load. Refresh the page to try again.';
}

async function start(){
 let run=createRun();
 if(development){
  const {saveSelection,openAdventure}=await import('./saves.mjs');
  const {chapter,seed}=saveSelection(location.search);
  const local=openAdventure(localStorage,chapter||'book-one',seed);
  run={publicRun:false,progress:local.progress,write:local.write};
 }
 run.sound=sound;
 run.enterTown=async retireRoad=>{
  retireRoad();
  document.body.replaceWith(initialBody.cloneNode(true));
  bindSound();bindMotionSettings();
  try{await import('./game.mjs');}catch(error){showLoadError(error);}
 };
 activateRun(run);
 bindSound();bindMotionSettings();
 if(run.progress.checkpoint==='road')await import('./road.mjs');
 else await import('./game.mjs');
}

start().catch(showLoadError);
