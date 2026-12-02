import {createAmbience} from './ambience.mjs';

const musicVolume={prologue:.46,town:.24,greywood:.27,combat:.44};
const cues={
 step:[.32,'footstep00','footstep01','footstep02','footstep03'],
 dodge:[.5,'cloth3'],hit:[.64,'chop'],joinery:[.35,'chop'],trade:[.43,'handleCoins'],select:[.3,'bookFlip1'],
 AETHER:[.55,'magical_2'],FORCE:[.5,'magical_3'],WATER:[.52,'magical_6'],HEAT:[.6,'magical_4'],
 EMIT:[.52,'magical_1'],utility:[.52,'magical_5'],discovery:[.72,'magical_7'],
 wolf:[.38,'cloth3'],spore:[.36,'magical_6'],boss:[.48,'magical_4']
};
const url=name=>new URL('./assets/audio/'+name+'.ogg',import.meta.url);

export function soundscape(...buttons){
 let enabled=true,unlocked=false,track='prologue',duck=1,lastUpdate=performance.now(),context,sfxGain,ambience;
 const music=new Map(),buffers=new Map();
 try{enabled=localStorage.getItem('alderwick.sound')!=='off';}catch{}
 function label(){
  for(const button of buttons){
   button.textContent=enabled?(unlocked?'Sound on':'Play audio'):'Sound off';
   button.setAttribute('aria-pressed',String(enabled&&unlocked));
  }
 }
 function startMusic(){
  if(!enabled||!unlocked||document.hidden)return;
  let audio=music.get(track);
  if(!audio){
   audio=new Audio(url(track));audio.loop=track!=='prologue';audio.volume=0;
   music.set(track,audio);
  }
  if(audio.paused&&!audio.ended)audio.play().catch(()=>{});
 }
 function unlock(){
  if(!enabled)return;
  if(!unlocked){unlocked=true;label();}
  startMusic();
  context??=new AudioContext();
  if(!sfxGain){
   sfxGain=context.createGain();sfxGain.connect(context.destination);
   const names=new Set(Object.values(cues).flatMap(([, ...files])=>files));
   for(const name of names)fetch(url(name)).then(res=>{
    if(!res.ok)throw Error('Missing audio: '+name);
    return res.arrayBuffer();
   }).then(bytes=>context.decodeAudioData(bytes)).then(buffer=>buffers.set(name,buffer)).catch(console.warn);
  }
  ambience??=createAmbience(context,sfxGain);
  sfxGain.gain.value=1;
  if(context.state==='suspended')context.resume().catch(()=>{});
 }
 function unlockFromInput(event){
  if(!(event.target instanceof Node)||!buttons.some(button=>button.contains(event.target)))unlock();
 }
 document.addEventListener('pointerdown',unlockFromInput);
 document.addEventListener('keydown',unlockFromInput);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)for(const audio of music.values())audio.pause();
  else startMusic();
 });
 for(const button of buttons)button.onclick=()=>{
  if(enabled&&!unlocked){unlock();return;}
  enabled=!enabled;
  try{localStorage.setItem('alderwick.sound',enabled?'on':'off');}catch{}
  if(enabled)unlock();
  else{
   for(const audio of music.values()){audio.volume=0;audio.pause();}
   if(sfxGain)sfxGain.gain.value=0;
  }
  label();
 };
 label();
 return {ambient(sources,listener,indoors=false,active=true){
  ambience?.(sources,listener,indoors,active&&enabled&&!document.hidden);
 },update(next,paused){
  const now=performance.now(),blend=1-Math.exp(-Math.min(100,now-lastUpdate)/520);lastUpdate=now;
  duck=paused?.35:1;
  if(next!==track){
   track=next;
   if(track==='prologue'&&music.has(track))music.get(track).currentTime=0;
   startMusic();
  }
  if(!enabled||document.hidden)return;
  for(const [name,audio] of music){
   const volume=name===track?musicVolume[name]*duck:0;
   audio.volume+=(volume-audio.volume)*blend;
   if(name!==track&&audio.volume<.005&&!audio.paused)audio.pause();
  }
 },roadWind(){
  if(!enabled||context?.state!=='running')return;
  const length=Math.floor(context.sampleRate*1.8),buffer=context.createBuffer(1,length,context.sampleRate),samples=buffer.getChannelData(0);
  let gust=0;
  for(let i=0;i<length;i++){gust=.94*gust+.06*(Math.random()*2-1);samples[i]=gust*Math.sin(Math.PI*i/length)**1.6;}
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  source.buffer=buffer;filter.type='lowpass';filter.frequency.value=440;gain.gain.value=.38;
  source.connect(filter);filter.connect(gain);gain.connect(sfxGain);source.start();
  source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
 },cue(kind){
  if(!enabled||context?.state!=='running')return;
  const [volume,...names]=cues[kind]||cues.utility;
  const buffer=buffers.get(names[Math.floor(Math.random()*names.length)]);
  if(!buffer)return;
  const voice=context.createBufferSource(),gain=context.createGain();
  voice.buffer=buffer;voice.playbackRate.value=.93+Math.random()*.14;gain.gain.value=volume;
  voice.connect(gain);gain.connect(sfxGain);voice.start();
  voice.onended=()=>{voice.disconnect();gain.disconnect();};
 }};
}
