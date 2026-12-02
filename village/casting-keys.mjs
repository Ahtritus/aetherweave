const reservedKeys=new Set('W A S D C R F T G J K M Q'.split(' '));

export const slotCount=8;
export const defaultCastingKeys=[...Array.from({length:slotCount},(_,i)=>String(i+1)),...Array.from({length:slotCount},(_,i)=>'Shift+'+(i+1))];
export const defaultQuickWeaveKey='V';
export const defaultRunes={missile:'RR',push:'FF',lantern:'LL'};

export function castingKey(value){
 const match=typeof value==='string'&&value.trim().match(/^(shift\s*\+\s*)?([a-z0-9])$/i);
 if(!match)return null;
 const key=match[2].toUpperCase();
 return reservedKeys.has(key)?null:(match[1]?'Shift+':'')+key;
}

export function eventCastingKey(event){
 if(event.ctrlKey||event.metaKey||event.altKey)return null;
 const code=event.code.match(/^(?:Key|Digit)([A-Z0-9])$/);
 return code?castingKey((event.shiftKey?'Shift+':'')+code[1]):null;
}

export function chooseQuickWeaveKey(value,castingKeys){
 const key=castingKey(value);
 return key&&!key.includes('+')&&!castingKeys.includes(key)?key:null;
}

export function restoreQuickWeaveKey(value,castingKeys){
 return chooseQuickWeaveKey(value,castingKeys)||['V','B','N','Y','U','I','O','P','Z','X','L','H','E'].find(key=>!castingKeys.includes(key))||'';
}

export function runeKey(value){
 const key=typeof value==='string'?value.replace(/\s/g,'').toUpperCase():'';
 return /^[A-Z0-9]{2,6}$/.test(key)?key:null;
}

export function restoreCastingKeys(keys){
 if(!Array.isArray(keys)||![8,defaultCastingKeys.length].includes(keys.length))return [...defaultCastingKeys];
 const parsed=keys.map(castingKey);
 if(!parsed.every(Boolean)||new Set(parsed).size!==parsed.length)return [...defaultCastingKeys];
 if(parsed.length===defaultCastingKeys.length)return parsed;
 const result=[...parsed.slice(0,4),...Array(4).fill(null),...parsed.slice(4),...Array(4).fill(null)],used=new Set(parsed);
 for(const [i,key] of result.entries())if(key===null){
  const candidates=[defaultCastingKeys[i],...defaultCastingKeys,'B','N','Y','U','I','O','P','Z','X','L','H','E'];
  result[i]=candidates.find(candidate=>!used.has(candidate));used.add(result[i]);
 }
 return result;
}

export function restoreRunes(saved,recipes){
 if(!saved||typeof saved!=='object')return {...defaultRunes};
 const keys=new Set(),bindings={};
 for(const {id} of recipes){
  const key=runeKey(saved[id]);
  if(key&&!keys.has(key)){keys.add(key);bindings[id]=key;}
 }
 return bindings;
}
