export const agePlates=[
 {title:'Creation',image:'A golden current draws mountains from a dark sea beneath the stars.',caption:'The Firstborn spoke into the Aether. The words took weight. The mountains rose, and living things found their names.',position:'0% 0%',duration:8000},
 {title:'Radiance',image:'Teachers and listeners gather beneath the arches of a sunlit aqueduct city.',caption:'In the Age of Radiance, mortals learned enough of the First Tongue to carry water, raise cities and keep the dark outside their doors.',position:'100% 0%',duration:9000},
 {title:'The Sundering',image:'A broken arch and a stream of light hang above an ash-covered chasm.',caption:'Then came the Sundering. The roads broke. The Firstborn fell silent. Generations kept what they could remember in songs, stone and craft.',position:'0% 100%',duration:8500},
 {title:'The Age of Embers',image:'A caravan approaches a village across a stream in morning light.',caption:'Now the roads are filling again, and the old inscriptions have begun to answer. You travel with Halden Mercer to Alderwick.',position:'100% 100%',duration:9000}
];

export function finishAgeOpening(progress,replay){
 if(replay||progress.flags.ageOpeningSeen)return false;
 progress.flags.ageOpeningSeen=true;
 return true;
}

export function setupAgeOpening({progress,sound,save,onOpen,onClose,road=true}){
 const $=id=>document.getElementById(id),dialog=$('ageOpening'),next=$('ageNext'),pause=$('agePause');
 let page=0,timer,paused=false,replay=false;
 const stopTimer=()=>clearTimeout(timer);
 function schedule(){stopTimer();if(!paused&&dialog.open)timer=setTimeout(advance,agePlates[page].duration);}
 function render(){
  const plate=agePlates[page];
  $('agePlate').style.backgroundPosition=plate.position;$('agePlate').setAttribute('aria-label',plate.image);
  $('ageTitle').textContent=plate.title;$('agePosition').textContent=`${page+1} of ${agePlates.length}`;$('ageCaption').textContent=plate.caption;
  $('agePrevious').disabled=page===0;next.textContent=page===agePlates.length-1?(road&&!replay?'Enter the forest road':'Finish replay'):'Next';
  pause.textContent=paused?'Play slides':'Pause slides';schedule();
 }
 function advance(){
  if(page===agePlates.length-1)dialog.close('finished');
  else{page++;render();}
 }
 function open({again=false}={}){
  replay=again;page=0;paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('ageSkip').textContent=again?'Close replay':'Skip to the road';
  onOpen();dialog.showModal();sound.update('prologue',false);render();next.focus();
 }
 next.onclick=advance;
 $('agePrevious').onclick=()=>{if(page>0){page--;render();}};
 pause.onclick=()=>{paused=!paused;render();};
 $('ageSkip').onclick=()=>dialog.close('skipped');
 dialog.addEventListener('close',()=>{
  stopTimer();
  if(finishAgeOpening(progress,replay))save();
  sound.update(road?'greywood':'town',false);
  if(!replay&&road){sound.cue('discovery');sound.roadWind();}
  onClose();
 });
 return {open};
}
