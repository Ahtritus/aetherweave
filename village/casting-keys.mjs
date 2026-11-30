const reservedKeys=new Set('W A S D C R F T G J K M Q'.split(' '));

export const defaultCastingKeys=['1','2','3','4','Shift+1','Shift+2','Shift+3','Shift+4'];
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

export function runeKey(value){
 const key=typeof value==='string'?value.replace(/\s/g,'').toUpperCase():'';
 return /^[A-Z0-9]{2,6}$/.test(key)?key:null;
}

export function restoreCastingKeys(keys){
 if(!Array.isArray(keys)||keys.length!==defaultCastingKeys.length)return [...defaultCastingKeys];
 const parsed=keys.map(castingKey);
 return parsed.every(Boolean)&&new Set(parsed).size===parsed.length?parsed:[...defaultCastingKeys];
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
