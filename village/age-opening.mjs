export const agePlates=[
 {title:'Creation',image:'A golden current draws mountains from a dark sea beneath the stars.',caption:'The Firstborn spoke into the Aether. The words took weight. The mountains rose, and living things found their names.',position:'0% 0%',duration:8000},
 {title:'Radiance',image:'Teachers and listeners gather beneath the arches of a sunlit aqueduct city.',caption:'In the Age of Radiance, mortals learned enough of the First Tongue to carry water, raise cities and keep the dark outside their doors.',position:'100% 0%',duration:9000},
 {title:'The Sundering',image:'A broken arch and a stream of light hang above an ash-covered chasm.',caption:'Then came the Sundering. The roads broke. The Firstborn fell silent. Generations kept what they could remember in songs, stone and craft.',position:'0% 100%',duration:8500},
 {title:'The Age of Embers',image:'A caravan approaches a village across a stream in morning light.',caption:'The forests grew over the ruins. Roads opened again, and people went back to taking glass and salt to market. But the gods were not the only things the world had forgotten.',position:'100% 100%',duration:10000}
];

export function finishAgeOpening(progress,replay){
 if(replay||progress.flags.ageOpeningSeen)return false;
 progress.flags.ageOpeningSeen=true;
 return true;
}

export function setupAgeOpening({progress,sound,save,onOpen,onClose,road=true}){
 const $=id=>document.getElementById(id),dialog=$('ageOpening'),next=$('ageNext'),pause=$('agePause'),scroll=$('ageScroll');
 let page=0,timer,paused=true,replay=false;
 const stopTimer=()=>clearTimeout(timer);
 function schedule(){stopTimer();if(!paused&&dialog.open)timer=setTimeout(advance,agePlates[page].duration);}
 function render(resetScroll=true){
  const plate=agePlates[page];
  const art=$('agePlate');
  art.style.backgroundPosition=plate.position;art.setAttribute('aria-label',plate.image);
  if(resetScroll&&art.animate&&typeof matchMedia==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   art.getAnimations().forEach(animation=>animation.cancel());
   art.animate([{opacity:.3},{opacity:1}],{duration:720,easing:'ease-out'});
  }
  $('ageTitle').textContent=plate.title;$('agePosition').textContent=`${page+1} of ${agePlates.length}`;$('ageCaption').textContent=plate.caption;
  $('agePrevious').disabled=page===0;next.textContent=page===agePlates.length-1?(road&&!replay?'Enter the forest road':'Finish replay'):'Next';
  if(resetScroll)scroll.scrollTop=0;
  pause.textContent=paused?'Play slides':'Pause slides';pause.setAttribute('aria-pressed',String(!paused));schedule();
 }
 function advance(){
  if(page===agePlates.length-1)dialog.close('finished');
  else{page++;render();}
 }
 function open({again=false}={}){
  replay=again;page=0;paused=true;
  $('ageSkip').textContent=again?'Close replay':'Skip to the road';
  onOpen();dialog.showModal();sound.update('prologue',false);render();next.focus();
 }
 next.onclick=advance;
 $('agePrevious').onclick=()=>{if(page>0){page--;render();}};
 pause.onclick=()=>{paused=!paused;render(false);};
 scroll.addEventListener('scroll',()=>{if(!paused&&scroll.scrollTop>0){paused=true;render(false);}},{passive:true});
 $('ageSkip').onclick=()=>dialog.close('skipped');
 dialog.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  if(event.key==='ArrowRight'){event.preventDefault();advance();}
  if(event.key==='ArrowLeft'&&page>0){event.preventDefault();page--;render();}
 });
 dialog.addEventListener('close',()=>{
  stopTimer();
  if(finishAgeOpening(progress,replay))save();
  sound.update(road?'greywood':'town',false);
  if(!replay&&road){sound.cue('discovery');sound.roadWind();}
  onClose();
 });
 return {open};
}
