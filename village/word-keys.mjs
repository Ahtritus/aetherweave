export const defaultKeys={EMIT:'E',MOVE:'M',HOLD:'H',SENSE:'Q',TRANSFER:'R',PROJECT:'P',FORCE:'FO',WATER:'WA',HEAT:'HE',LIGHT:'L',AETHER:'AE',MASS:'MA',VOLUME:'VO',TEMPERATURE:'TE',BRIGHTNESS:'BR',CAPACITY:'CA',SPEED:'SP',SELF:'S',TARGET:'T',OF:'O',FROM:'F',INTO:'I',AT:'A',TOWARD:'TO',AWAY:'AW',UP:'U',DOWN:'D',WITHIN:'WI',WITH:'W',FOR:'FR',UPTO:'UT',EXACTLY:'EX',EVERY:'EV',REPEAT:'RE',TIMES:'TI',LET:'LE',IF:'IF',THEN:'TH',ELSE:'EL',AND:'AN',OR:'OR',NOT:'NO',BELOW:'BE',ABOVE:'AB',EQUALS:'EQ',ATLEAST:'AL',ATMOST:'AM',TRUE:'TR',FALSE:'FA'};
defaultKeys.WARD='WD';
export function assignWordKeys(words,bindings={}){
 const used=new Set(Object.values(bindings).filter(Boolean));
 for(const word of words){
  if(Object.hasOwn(bindings,word))continue;
  let key=defaultKeys[word]||word.slice(0,3);
  if(used.has(key))key=[word.slice(0,2),word.slice(0,3),...Array.from({length:99},(_,i)=>String(i+1))].find(k=>!used.has(k));
  bindings[word]=key;used.add(key);
 }
 return bindings;
}
