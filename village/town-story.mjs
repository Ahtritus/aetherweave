export const townPlaces=[
 ['hall','Charter Hall','Town hall',-2,-15,12,8],
 ['temple','The Chapel of the Sounding','Temple',-30,-38.3,11,8],
 ['court','The Weighhouse Court','Court',20,-30,11,8],
 ['jail','Low Lock','Jail',38,-38,9,7],
 ['tower','The Lye Glass','Alchemist’s tower',-16,-33,8,9],
 ['dice','The Three Eels','Dice den',-37,26,8,7],
 ['stables','Bridle House','Stables',-30,37,11,7],
 ['tenements','Ropemakers’ Row','Homes',30,29,13,7],
 ['merchant_manor','House Vane','Merchant manor',13,-39,10,6]
];

export const outlyingPlaces=[
 {id:'docks',name:'Lowwater Quay',role:'Docks',x:-52,z:0,w:7,d:19,approach:{x:-52,z:1}},
 {id:'fair',name:'The Turning Fair',role:'Festival',x:2,z:57,w:24,d:14,approach:{x:2,z:54}}
];

export const townChronicle=[
 ['The Salt March','Alderwick lies where barges from the salt estuary meet the upland grain road. The Crown holds its bridges through toll charters. Below the ridge, the Greywood keeps its own old boundaries.'],
 ['Before the Sundering','Ferry keeper Alys Reed founded Alderwick at a ford. Her charter gave boat families the right to keep one channel open while House Ashcombe collected road tolls. The chapel bell marked safe crossing depth.'],
 ['Year 0 · The Sundering','During a siege, Ashcombe engineers used aether to raise the water at the ford. The river and its bed tore free. The town dates its charters from that night. The Crown called it a miracle in the first dispatch and an accident in the second.'],
 ['Year 26 · The low cut','Ferry crews dug a canal from the estuary. It still carries salt, grain and freight, while most of the old river passes overhead. The Charter Houses taxed sealed aether cells to pay for the works and kept collecting after the debt was paid.'],
 ['Year 162 · The missing reach','Keeper Iona Reed closed the eastern sluice. The bailiffs filed a report of silt. The millers kept working on purchased aether, and House Vane received a lease on water from the reach.'],
 ['Year 168 · The Turning','The Warden answers to the Crown. The Charter Houses want to renew the toll lease. The Reed Compact wants the original ferry rights heard in court. The chapel keeps the parish rolls, the Guild keeps the east road open, and the fair earns its winter money in one week.']
];

export const wardResidents=[
 {id:'reeve',name:'Maud Flint',role:'Town clerk',building:'hall',color:0x80634e,story:'The Warden wants his seal back before the fair closes. Without it we cannot stamp a notice, and with it anyone could stamp a lie.'},
 {id:'chaplain',name:'Sister Iseult Reed',role:'Parish archivist',building:'temple',color:0x605970,story:'We ring for the people lost when the river rose. We have their names, even the ones the charter calls uncounted.'},
 {id:'justice',name:'Magistrate Hester Locke',role:'Circuit magistrate',building:'court',color:0x59646c,story:'Give me dates, marks and a witness willing to sign. I can put all three on the public record.'},
 {id:'gaoler',name:'Jory Pike',role:'Gaoler',building:'jail',color:0x707d72,story:'I have a ferryman in Low Lock for taking an unstamped fare. I also have three copies of the warrant. A man could drown in copies.'},
 {id:'ferryman',name:'Holt Reed',role:'Detained ferryman',building:'jail',inside:true,offset:3,zOffset:-1,color:0x6f765d,story:'The bailiff called that trip a fare. I took two families across when their punt broke a rib. He can ask them what I charged.'},
 {id:'alchemist',name:'Doctor Cera Voss',role:'Town assayer',building:'tower',style:'mage',color:0x467e77,story:'The duke pays me to certify the aether cells. The millers pay me in eggs to tell them how little is left in one.'},
 {id:'dicekeeper',name:'Bess Crowl',role:'Dice-house keeper',building:'dice',inside:true,color:0x81634b,story:'The Three Eels keeps debts on slate. A bad winter taught me how easily a scrap of paper can change hands.'},
 {id:'ostler',name:'Tamsin Vale',role:'Ostler',building:'stables',color:0x6f744c,story:'The circus pays in advance and the court never does. Guess whose horses get the dry stalls.'},
 {id:'ropemaker',name:'Tern Coil',role:'Ropemaker',building:'tenements',color:0x897254,story:'Every knot on the quay has a name. Every rent increase comes with the same name underneath.'},
 {id:'vane',name:'Sabine Vane',role:'Charter Houses delegate',building:'merchant_manor',color:0x874a5b,story:'My house buys grain before the harvest. I’d rather see a disputed levy audited than see next year’s seed go to a creditor.'},
 {id:'wharfinger',name:'Mira Salt',role:'Wharfinger and Reed Compact delegate',x:-51,z:4,color:0x577b70,story:'The sky gets a ballad. We get mud, pilings and a toll for every sack that lands on them.'},
 {id:'ringmaster',name:'Nico Vell',role:'Travelling circus master',x:2,z:55,color:0x9a5653,story:'I can swallow a torch, but I cannot make a tax disappear. For that trick people buy a seat at Charter Hall.'},
 {id:'puppeteer',name:'Una Thread',role:'Puppeteer',x:-7,z:56,color:0xa3875c,story:'In my show, the Crown sends its smallest clerk to count all the fish that fell upward. He counts his own boots twice.'}
];

export const wardStories={
 chaplain:[['Read the ferry charter', 'Alys Reed’s ferries owe one lamp at the ford and safe passage to any household named in the roll. The lease in the Warden’s name was never entered in this copy.','charter']],
 wharfinger:[['Compare the quay tallies','A halfpenny for every grain sack, another for every aether cell, and a charge for mending the lock. The lock has shown the same split plank for three years. Mira signs the back.','tallies']],
 ringmaster:[['Ask about the wax on the dog','Buttons stole a sausage. The red around his mouth is beet relish. Look under the puppet stage for the old tin of props.','dogRumor']],
 puppeteer:[['Watch the clerk count his boots','The puppet takes a bow. In the last row of the stage, someone has scratched “PATCH NOTES: 0 fish returned to ground.”','puppet']],
 gaoler:[['Ask who signed the warrant','Hester signed after an Ashcombe bailiff swore that ferrymen had closed the lock. I saw Holt trying to prise it open with an oar. Ask Mira about the charges on her tally.']],
 ferryman:[['Ask about the lock','I brought my spare oar because the lock beam had split. The cargo clerk watched me cut an oarlock to make a brace. If the court wants to know when it broke, the cargo clerk has the date.']],
 alchemist:[['Ask about the black grit','The grain is scoria from the copper screen. Handle it with tongs. Iona’s old labels describe the roots reaching for water, even in a stoppered jar.']],
 dicekeeper:[['Ask what people bet on','Four to one that the missing seal comes back before the fair ends. Six to one that anyone ever pays back the levy. Sabine Vane put money on both.']],
 ostler:[['Ask about Buttons','Buttons belongs to the circus. No town he visits can hold on to him for a whole afternoon. He follows Una’s bell at supper.']],
 ropemaker:[['Ask about the quay rents','Mira went to the court three times. They sent her back for a witness each time. This year she got someone to sign every tally.']],
 vane:[['Ask who owns the low cut','House Ashcombe leased us a right to water it wasn’t delivering. My father bought it. I still have to pay a crew if the Crown tears up his lease.']]
};

export function townObjective(p){
 const f=p.flags;
 if(f.sealPublic||f.sealEscrow)return {title:'The hearing at Alderwick',hint:f.sealPublic?'Hester has posted the ferry charter and the levy tallies. The river lease is open to challenge.':'The Warden has frozen the quay surcharges while Hester audits the lease.',target:'hall_notice',label:'Read the hearing notice',area:'Charter Ward'};
 if(!f.sealOpened)return {title:'The missing seal',hint:'Find Maud Flint at Charter Hall. The town seal went missing before the Turning Fair.',target:'reeve',label:'Speak to Maud Flint',area:'Charter Ward'};
 if(!f.charter)return {title:'The ferry charter',hint:'Sister Iseult at the chapel keeps the original ferry rights in the parish rolls.',target:'chaplain',label:'Read the ferry charter',area:'Charter Ward'};
 if(!f.tallies)return {title:'The price of a crossing',hint:'Ask Mira Salt at Lowwater Quay for her signed quay tallies. Take the west gate from the square.',target:'wharfinger',label:'Find Mira Salt',area:'Lowwater Quay'};
 if(!f.townSeal)return {title:'Follow the fair',hint:f.dogRumor?'Look inside the prop tin beside Una’s puppet stage.':'Ask Nico at the Turning Fair about the dog with a red muzzle.',target:f.dogRumor?'puppet_tin':'ringmaster',label:f.dogRumor?'Find the prop tin':'Ask Nico Vell',area:'Southgate Fair'};
 return {title:'A seal for the hearing',hint:'Take the recovered seal, the ferry charter and the signed tallies to Magistrate Hester Locke at the Weighhouse Court.',target:'justice',label:'Speak to Hester Locke',area:'Charter Ward'};
}

export function openSealInquiry(p){
 p.flags.sealOpened=true;
 return 'A bailiff lent the seal to Una to make wax props for the charter pageant. Neither will admit it in writing. Find the seal and bring Hester the old ferry charter and the quay tallies before anyone stamps a new lease.';
}
export function sealDecision(p,outcome){
 const f=p.flags;
 if(f.sealPublic||f.sealEscrow)return 'The court has already entered its decision.';
 if(!f.sealOpened||!f.charter||!f.tallies||!f.townSeal)return 'Bring me the original charter, Mira’s signed tallies and the missing seal.';
 if(outcome==='public'){
  f.sealPublic=true; p.gold+=8;
  return 'Hester enters both exhibits in open court. Mira can now challenge the lease. The town pays you eight crowns as a witness.';
 }
 if(outcome==='escrow'){
  f.sealEscrow=true; p.gold+=12;
  return 'Hester holds the seal and the Warden suspends the quay surcharge during the audit. His office pays you twelve crowns from the recovery purse.';
 }
}
