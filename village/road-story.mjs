import {heardTopic} from './dialogue.mjs';

const haldenChoices=[['I’m bound for Alderwick.','passage'],['What are you carrying?','cargo'],['What happened to the bridge?','crossing'],['What do you know about the stone?','stone']];
const willowChoice=['Where is the Willow Inn?','willow'];
const weaverChoice=['I found the words on that stone.','weaver-stone'];

function heardOnRoad(progress,speaker,topic){
 const oldFlags={greeting:'caravanMet',cargo:'caravanCargo',stone:'caravanBell',repaired:'caravanPaidHeard'};
 return heardTopic(progress,speaker,topic)||!!(speaker==='halden'&&progress.flags[oldFlags[topic]]);
}

export function roadConversation(progress,speaker,topic){
 const {bridge}=progress;
 const opening=bridge.repaired?'repaired':'greeting';
 const reply=topic??(heardOnRoad(progress,speaker,opening)?null:opening);
 const available=id=>id!==reply&&!heardOnRoad(progress,speaker,id);
 if(speaker==='halden'){
  const firstWeave=heardOnRoad(progress,speaker,'weaver');
  if(topic==='weaver'){
   if(firstWeave||bridge.repaired||(!bridge.pebbleMoved&&!progress.flags.bridgeHandoff))return {line:'',reply:null,prompt:'',choices:[]};
   return {
    line:'“You’re a weaver?”\n\nHalden looks from your hand to the '+(bridge.pebbleMoved?'pebble':'timber')+'. “Could’ve mentioned that before we spent half an hour arguing about the damned bridge.” His smile fades. “Wait. Who taught you those words?”',
    reply:'weaver',prompt:'The first Push',choices:[weaverChoice]
   };
  }
  if(topic===weaverChoice[1]&&(!firstWeave||heardOnRoad(progress,speaker,topic)))return {line:'',reply:null,prompt:'',choices:[]};
  const lines={
   greeting:'“First time in Alderwick? Good ale, decent folk. Usually the worst thing that happens is someone waters the ale.” Halden looks down the road. “Bridge went out before dawn. Iven wants to turn back. I’d rather see what the river left us.”',
   passage:'Then we have the same problem. I have glass that needs to arrive whole and two people I’d like to bring home dry. Walk with us as far as the river.',
   cargo:'Lamp glass from Mereth, packed in lambswool. Two sacks of white salt for Sister Ilyen. Elara asked me to bring a small mirror for the inn. She said the last one came back in the wagon after she’d already sold it.',
   crossing:'Nessa heard a crack under the wagon and got the team back in time. One of the stringers slid uphill. You can see it from here. If we get it between those stakes, she and Iven can haul it into the old socket.',
   stone:'I passed that stone every spring for twelve years. Yesterday there was light inside the cuts. I heard the Alderwick bell strike three times, and then heard the very same three strikes again. I may be old, but I know an echo when I hear one.',
   'weaver-stone':'Halden glances toward the crossing. “Yesterday, Alderwick’s bell struck three times. Then it struck the same three, clear as anything, from down under the bridge. The cuts lit on the second ringing. I could see them from the wagon.” He lowers his voice. “Tell Elara at the Willow Inn. Tell her where the sound came from.”',
   repaired:'That timber was heavier than it looked. Here’s six crowns for your part. Find Elara at the Willow Inn and tell her you came with me. If she asks about the bell, tell her I heard it twice too.',
   willow:'Follow the road through the east gate. Look for a willow branch on a board by the door. Elara keeps a good fire and a very precise count of her spoons.'
  };
  const options=bridge.repaired?[willowChoice,...haldenChoices.filter(([,id])=>id==='cargo'||id==='stone')]:haldenChoices;
  const remaining=firstWeave?[weaverChoice,...options]:options;
  const choices=(reply==='weaver-stone'?[]:remaining).filter(([,id])=>available(id));
  const prompt=[...remaining,willowChoice].find(([,id])=>id===reply)?.[0]||'';
  return {line:lines[reply]||'What else can I tell you?',reply,prompt,choices};
 }
 const nessa=speaker==='crew-a';
 const lines={
  repaired:nessa?'Step on the middle of the boards. They’ll settle some before evening. I want to feel that wagon get to the far side before I call it a bridge.':'Go ahead to Alderwick. I’ll walk the wheels across one at a time. The glass will make more noise than I will.',
  handoff:nessa?'See those two short stakes? Slide the loose beam between them. Iven and I can lift from there without putting a foot in the water.':'Nessa can read a split in wood like I read weather. I’ll follow her count when the beam comes down.',
  greeting:nessa?'Nessa. Mind the edge. The old stone sill is sound, but it’s no place to stand in wet boots.':'Iven. I drive when the road is dry and carry when it isn’t. Today was supposed to be dry.'
 };
 const prompt='How can I help?';
 return {line:lines[reply]||'Mind your footing by the river.',reply,prompt:reply==='handoff'?prompt:'',choices:!bridge.repaired&&available('handoff')?[[prompt,'handoff']]:[]};
}

export function hasRoadConversation(progress,speaker){
 const {reply,choices}=roadConversation(progress,speaker);
 return !!reply||choices.length>0;
}

export function caravanNotes(progress){
 const {bridge,flags}=progress;
 const notes=[];
 if(flags.caravanMet)notes.push('Halden Mercer is bound for Alderwick with Nessa and Iven. The river has taken a timber out of the crossing.');
 if(flags.caravanCargo)notes.push('Halden carries Mereth lamp glass, shrine salt for Sister Ilyen and a mirror for Elara Wren.');
 if(heardTopic(progress,'halden','weaver'))notes.push('Halden called me a weaver after my first Push. He wanted to know who taught me the words.');
 if(heardTopic(progress,'halden','weaver-stone'))notes.push('Halden heard the same three bell strokes twice. The second ringing came from under the bridge. That was when the cuts in the stone lit. Tell Elara at the Willow Inn.');
 else if(flags.caravanBell)notes.push('Halden saw light in the standing stone and heard the same three bell strokes twice. Ask Elara at the Willow Inn.');
 if(bridge.repaired)notes.push('Nessa and Iven laid a new deck over the crossing. Halden paid six crowns and named the Willow Inn.');
 return notes;
}
