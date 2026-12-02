const maxEntries=512;
const idPattern=/^[a-z0-9_-]{1,64}$/;

export function heardTopic(progress,speakerId,topicId){
 return !!progress.dialogue?.some(entry=>entry.speakerId===speakerId&&entry.topicId===topicId);
}

export function restoreDialogue(entries){
 if(!Array.isArray(entries))return [];
 const saved=[],keys=new Set();
 for(const entry of entries){
  if(!entry||typeof entry!=='object')continue;
  const {speakerId,topicId,speaker,prompt,line}=entry;
  if(typeof speakerId!=='string'||typeof topicId!=='string'||!idPattern.test(speakerId)||!idPattern.test(topicId))continue;
  if(typeof speaker!=='string'||typeof prompt!=='string'||typeof line!=='string'||!speaker||!line)continue;
  const key=speakerId+'/'+topicId;if(keys.has(key))continue;
  keys.add(key);saved.push({speakerId,topicId,speaker:speaker.slice(0,80),prompt:prompt.slice(0,160),line:line.slice(0,3500)});
  if(saved.length===maxEntries)break;
 }
 return saved;
}

export function recordTopic(progress,speakerId,topicId,speaker,prompt,line){
 const entries=progress.dialogue??=[];
 if(!topicId||heardTopic(progress,speakerId,topicId)||entries.length>=maxEntries)return false;
 entries.push({speakerId,topicId,speaker,prompt,line});return true;
}

export function unheardActions(progress,speakerId,actions){
 return actions.filter(([, ,topicId])=>!topicId||!heardTopic(progress,speakerId,topicId));
}

export function renderDialogueLog(details,entries){
 details.hidden=!entries?.length;
 const list=details.querySelector('div');list.replaceChildren();
 for(const entry of [...(entries||[])].reverse()){
  const item=document.createElement('article'),speaker=document.createElement('strong'),line=document.createElement('p');
  speaker.textContent=entry.prompt?entry.speaker+' · '+entry.prompt:entry.speaker;
  line.textContent=entry.line;item.append(speaker,line);list.append(item);
 }
}
