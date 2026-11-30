export function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
export const houses=[['The Crooked Hart','inn'],['Bakehouse','baker'],['Cooper’s yard','cooper'],['Herbalist’s cottage','herbalist'],['Village exchange','merchant'],['Weaver’s house','weaver']];
export const folk=[
 ['Marta','Innkeeper','I kept the Hart open through the long frost. My sister Elin baked bread for everyone who slept here.','Elin','wiping a glass','water',2,3],
 ['Elin','Baker','Marta gave me my first oven. I still leave the first loaf of every batch on her doorstep.','Marta','kneading dough','wood',2,4],
 ['Odo','Cooper','I apprenticed Fen when my hands started to shake. His first barrel still holds water.','Fen','fitting barrel hoops','wood',3,5],
 ['Ada','Herbalist','My husband Bram mapped these meadows. I keep his garden growing while he walks the east road.','Bram','sorting herbs','water',2,3],
 ['Ivo','Factor','Nell keeps the accounts. She noticed the collector was failing before anyone saw the light fade.','Nell','counting coins','herbs',2,4],
 ['Lise','Weaver','Tomas brought madder roots back from his last journey. The red thread in my loom is his favourite colour.','Tomas','working the loom','herbs',1,2],
 ['Bram','Gardener','Ada and I planted this bed when we arrived. The rain barrel never lasts a whole dry week.','Ada','tending the garden','water',3,5],
 ['Fen','Apprentice','Master Odo says a tight hoop sings. I walk the lane looking for wood with a straight grain.','Odo','walking the lane','wood',1,2],
 ['Nell','Bookkeeper','I owe Ivo a clean ledger by sundown. The collector and the village purse are both running low.','Ivo','watching the square','herbs',1,2],
 ['Tomas','Courier','My route ends at Lise’s window. Today I promised to help her colour another skein.','Lise','walking his route','herbs',2,4]
];
export function layout(seed){
 const r=random(seed),buildings=houses.map(([name,role],i)=>({name,role,x:(i%3-1)*18+(r()-.5)*3,z:(i<3?-1:1)*13+(r()-.5)*2,w:8+r()*2,d:6+r(),roof:r()}));
 return {buildings,rand:r};
}
export const requests=[
 'Water for the Hart','Fuel for the second bake','Staves for a new barrel',
 'Water for the drying garden','Herbs for the exchange','Madder for the red sash',
 'Water for the seedlings','Wood for Fen’s first hoop','Herbs for the ledger room','A dye bundle for Lise'
];
export function economy(){return {coins:8,ae:35,stock:30,till:35,bag:{water:0,wood:0,herbs:0},jobs:{},purses:folk.map(()=>12),supplies:folk.map(()=>({}))}}
export function job(e,i){
 const [name,,,,,item,qty,pay]=folk[i];
 if(!e.jobs[i]){e.jobs[i]='accepted';return requests[i]+'. Bring '+qty+' '+item+' to '+name+' for '+pay+' coins.'}
 if(e.jobs[i]==='done')return name+' remembers your help.';
 if(e.bag[item]<qty)return 'Bring '+qty+' '+item+' to '+name+'.';
 if(e.purses[i]<pay)return 'Payment unavailable.';
 e.bag[item]-=qty;e.supplies[i][item]=(e.supplies[i][item] || 0)+qty;
 e.coins+=pay;e.purses[i]-=pay;e.jobs[i]='done';return name+' thanks you and pays '+pay+' coins.';
}
export const aetherPrice=e=>Math.ceil(2+3*(1-e.stock/50));
export function buy(e){
 const price=aetherPrice(e);
 if(e.coins<price||e.stock<10||e.ae>40)return 'Refill requires '+price+' coins, ten free reserve units and available stock.';
 e.coins-=price;e.till+=price;e.stock-=10;e.ae+=10;return 'Bought 10 ae for '+price+' coins.';
}
export function blocked(x,z,boxes,r=.32){return Math.abs(x)>1000-r||Math.abs(z)>1000-r||boxes.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)}
export function lineBlocked(a,b,boxes){
 const steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.4);
 for(let i=1;i<steps;i++){
  const t=i/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
  if(boxes.some(wall=>(wall.id===undefined||wall.id!==a.id&&wall.id!==b.id)&&Math.abs(x-wall.x)<wall.w/2+.03&&Math.abs(z-wall.z)<wall.d/2+.03))return true;
 }
 return false;
}

