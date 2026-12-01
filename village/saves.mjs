import {newProgress,restoreProgress,saveVersion} from './adventure.mjs';

const oldPrefix='aetherweave.frontier.v2.';
const prefix=chapter=>`aetherweave.${chapter}.v${saveVersion}.`;

export function saveSelection(search){
 const query=new URLSearchParams(search), raw=query.get('seed');
 const seed=raw&&/^\d{1,10}$/.test(raw)&&Number(raw)<=0xffffffff?Number(raw):7;
 const requested=query.get('chapter');
 const chapter=['frontier','book-one'].includes(requested)?requested:!requested&&query.has('seed')?'frontier':null;
 return {chapter,seed};
}

export function listAdventureSeeds(storage){
 const campaigns={'book-one':new Set(),frontier:new Set()};
 for(let i=0;i<storage.length;i++){
  const key=storage.key(i);
  for(const chapter of Object.keys(campaigns)){
   const match=[prefix(chapter),...(chapter==='frontier'?[oldPrefix]:[])].find(value=>key?.startsWith(value));
   const suffix=match?key.slice(match.length):'';
   if(/^\d{1,10}$/.test(suffix)&&Number(suffix)<=0xffffffff)campaigns[chapter].add(Number(suffix));
  }
 }
 return Object.fromEntries(Object.entries(campaigns).map(([chapter,seeds])=>[chapter,[...seeds].sort((a,b)=>a-b)]));
}

export function openAdventure(storage,chapter,seed){
 const key=prefix(chapter)+seed;
 let expected=storage.getItem(key);
 const legacy=expected===null&&chapter==='frontier'?storage.getItem(oldPrefix+seed):null;
 const raw=expected??legacy;
 let progress=newProgress(seed,chapter);
 if(raw!==null){
  const saved=JSON.parse(raw);
  if(saved?.seed!==seed||(legacy===null?(saved.version!==saveVersion||saved.chapter!==chapter):saved.version!==2))
   throw Error('This adventure save could not be read.');
  progress=restoreProgress(saved,seed,chapter);
 }
 function write(state=progress){
  const current=storage.getItem(key),next=JSON.stringify(state);
  if(current===next){expected=current;return;}
  if(current!==expected)throw Error('This adventure changed in another tab. Reload before saving.');
  storage.setItem(key,next);expected=next;
 }
 return {progress,write,reset:()=>write(newProgress(seed,chapter)),migrated:legacy!==null};
}
