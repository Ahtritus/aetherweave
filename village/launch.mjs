import {listAdventureSeeds,saveSelection} from './saves.mjs';

const {chapter,seed}=saveSelection(location.search);
if(chapter){
 await import('./game.mjs');
}else{
 const $=id=>document.getElementById(id);
 const campaign=$('campaign'),seedInput=$('launchSeed'),saved=$('savedSeed');
 let seeds={'book-one':[],frontier:[]};
 try{seeds=listAdventureSeeds(localStorage);}
 catch{$('launchStatus').textContent='This browser has disabled local saves.';}
 function chooseCampaign(){
  const known=seeds[campaign.value];
  saved.replaceChildren(new Option('Choose a saved seed',''),...known.map(value=>new Option(String(value),value)));
  saved.hidden=$('savedSeedLabel').hidden=known.length===0;
  seedInput.value=known.includes(seed)?seed:known.at(-1)??seed;
  chooseSeed();
 }
 function chooseSeed(){
  const existing=seeds[campaign.value].includes(Number(seedInput.value));
  saved.value=existing?seedInput.value:'';
  $('launchAdventure').textContent=existing?'Resume adventure':'Start adventure';
 }
 campaign.onchange=chooseCampaign;
 seedInput.oninput=chooseSeed;
 saved.onchange=()=>{if(saved.value)seedInput.value=saved.value;chooseSeed();};
 chooseCampaign();
 document.body.classList.add('choosing-adventure');
 $('loading').hidden=true;
 $('launch').hidden=false;
 campaign.focus();
}
