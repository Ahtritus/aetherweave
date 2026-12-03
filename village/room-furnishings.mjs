import * as T from '../node_modules/three/build/three.module.js';
import {box,paintedMaterial,round,tube} from './art.mjs';

const timber=0x72543c,iron=0x464843,linen=0xc5b48b;

export function furnishBookRoom(room,b,addBarrier){
 const {w,d}=b,left=-w/2,right=w/2,back=-d/2;
 const wood=(color,...size)=>{const mesh=box(room,color,...size);mesh.material=paintedMaterial(color,'wood');return mesh;};
 const block=(x,z,width,depth)=>addBarrier(b.x+x,b.z+z,width,depth);
 function bench(x,z,width,depth=.62,height=.55){
  wood(timber,x,height,z,width,.12,depth);
  for(const side of [-1,1])wood(0x634832,x+side*(width/2-.17),height/2,z,.14,height,depth*.79);
  block(x,z,width,depth);
 }
 function barrels(x,z,count=2){
  for(let i=0;i<count;i++){
   const bx=x+(i%2)*.85,bz=z+Math.floor(i/2)*.88,wide=i%2?.34:.39,height=i%2?.75:.91;
   tube(room,0x8f6b45,bx,height/2,bz,wide,height);
   for(const y of [height*.22,height*.72])tube(room,iron,bx,y,bz,wide+.019,.052);
   block(bx,bz,wide*1.75,wide*1.75);
  }
 }
 function sacks(x,z,count=3){
  for(let i=0;i<count;i++){
   const sx=x+(i%2)*.67,sz=z+Math.floor(i/2)*.64;
   const bag=round(room,i%2?0xa38a66:linen,sx,.35,sz,.32,.28,.38);
   bag.rotation.y=i*.72;
   tube(room,0x786242,sx,.6,sz,.085,.1);
   block(sx,sz,.55,.58);
  }
 }
 function chest(x,z,width=.92){
  wood(0x70543c,x,.35,z,width,.57,.62);
  wood(0xa37b51,x,.66,z,width+.04,.12,.65);
  for(const side of [-1,1])box(room,iron,x+side*width*.30,.73,z,.075,.035,.66);
  block(x,z,width,.62);
 }
 function rug(x,z,width,depth,color){
  const runner=new T.Group();runner.position.set(x,.10,z);room.add(runner);
  const cloth=(shade,...size)=>{const piece=box(runner,shade,...size);piece.material=paintedMaterial(shade,'cloth');piece.castShadow=false;return piece;};
  cloth(color,0,0,0,width,.026,depth);
  for(const side of [-1,1]){
   cloth(0xc0a47a,0,.013,side*(depth/2-.12),width-.13,.012,.075);
   cloth(0xa28665,side*(width/2-.17),.013,0,.045,.012,depth-.23);
   for(let i=0;i<7;i++)cloth(0xb29a72,(i-3)*width/7,.007,side*(depth/2+.026),.028,.009,.092);
  }
  for(const z of [-depth*.29,0,depth*.29]){
   cloth(0xa37f63,0,.016,z,.23,.011,.23).rotation.y=Math.PI/4;
   cloth(color,0,.022,z,.115,.008,.115).rotation.y=Math.PI/4;
  }
 }
 function rack(x,z,width,stock){
  wood(0x5b4436,x,.83,z,width,1.55,.30);
  for(const y of [.64,1.38])wood(timber,x,y,z+.23,width,.077,.40);
  for(let i=0;i<4;i++){
   const sx=x+(i-1.5)*(width*.2);
   if(stock==='books')box(room,[0x8f5a47,0x536e64,0xa18c54][i%3],sx,1.57,z+.18,.19,.31,.25).rotation.z=(i%2-.4)*.25;
   else tube(room,[0x926447,0x9a8971,0x57736a][i%3],sx,1.54+i%2*.04,z+.22,.10,.22+i%2*.08);
  }
  block(x,z,width,.67);
 }
 function bed(x,z,color){
  wood(timber,x,.36,z,1.06,.6,1.95);
  box(room,linen,x,.69,z,1.01,.12,1.78);
  box(room,color,x,.77,z+.25,1.02,.10,1.21);
  round(room,0xe0cead,x,.82,z-.61,.35,.10,.23);
  block(x,z,1.06,1.95);
 }
 function hearth(x,z){
  box(room,0x776153,x,.55,z,1.45,1,.99);
  box(room,iron,x,.36,z+.35,1.04,.45,.51);
  for(let i=0;i<4;i++)round(room,[0xaf5831,0xe89247][i%2],x+(i-1.5)*.19,.57,z+.51,.13,.12,.13);
  const glow=new T.PointLight(0xff9a51,9,5);glow.position.set(x,.85,z+.61);room.add(glow);
  block(x,z,1.45,1.1);
 }

 switch(b.id){
  case 'inn':
   hearth(-2.85,back+.91);barrels(2.25,back+.89,3);
   bench(-2.6,-1.32,2.25,1.05,.94);bench(-2.72,-.15,1.7,.55);
   for(let i=0;i<4;i++)tube(room,[0xc5a866,0x849884][i%2],-3.25+i*.44,1.10,-1.28,.095,.19);
   rug(.21,.64,1.9,4,0x813f44);rack(-.05,back+.49,1.42,'jugs');
   bench(right-.92,2.14,1.22,.88,.84);
   const folded=box(room,0x917452,right-.92,.916,2.14,.54,.034,.54);
   folded.material=paintedMaterial(0xa79069,'cloth');folded.rotation.y=.19;
   tube(room,0xbda873,right-1.14,1.04,2.11,.093,.21);
   chest(left+.82,2.66,.91);
   break;
  case 'smith':
   bench(left+1.88,back+.78,2.62,.8,.88);
   for(let i=0;i<4;i++)box(room,iron,left+.88+i*.61,1.00,back+.77,.13,.09,.52).rotation.y=i*.19;
   chest(right-.96,back+.75);barrels(right-1.68,-.30);
   wood(0x5a4230,2.28,.4,1.32,.81,.71,.65);
   box(room,iron,2.28,.81,1.32,1.24,.24,.44);
   box(room,0x7b807c,2.28,.98,1.32,.72,.13,.48);
   block(2.28,1.32,1,.68);
   break;
  case 'mill':
   sacks(-1.8,back+.72,4);sacks(-1.75,1.1,1);
   bench(1.22,back+.91,1.27,1.04,.6);
   tube(room,0x656452,1.22,.93,back+.91,.58,.36);
   tube(room,iron,1.22,1.29,back+.91,.09,.46);
   wood(0xa48051,1.8,1.24,back+.91,1.06,.18,.16);
   break;
  case 'temple':
   rug(0,.24,1.55,4.6,0x545865);
   for(const x of [-2.1,2.1])for(const z of [-1.12,.18,1.47])bench(x,z,1.38);
   box(room,0xa79f89,0,.52,back+.86,2.33,.88,1);
   box(room,0x647477,0,1.0,back+.86,1.34,.1,.77);
   for(const x of [-.78,.78])tube(room,0xe2c389,x,1.09,back+.86,.071,.18);
   block(0,back+.86,2.33,1);
   break;
  case 'exchange':
   bench(left+1.72,.38,2.5,1.02,.95);rack(left+1.6,back+.45,2.08,'jugs');
   for(const x of [right-2,right-.89])chest(x,back+.81,.9);
   sacks(right-1.55,-.7,2);rug(.26,-.38,1.55,2.6,0x68755d);
   break;
  case 'bakery':
   hearth(right-1.16,back+.73);bench(left+2.13,back+.8,3,.84,.93);
   for(let i=0;i<5;i++)round(room,0xbb874e,left+1.13+i*.47,1.07,back+.78,.19,.13,.25);
   sacks(right-1.81,.8,3);
   break;
  case 'apothecary':case 'herbalist':case 'tower':case 'goldsmith':case 'weaver':
   rack(left+1.46,back+.47,1.96,b.id==='tower'?'books':'jugs');
   bench(right-1.73,back+.95,2.32,.86,.92);chest(right-.91,.87);
   for(let i=0;i<4;i++){
    const x=right-2.51+i*.45;
    if(b.id==='weaver')wood([0x8b5353,0x68867d,linen,0x897c99][i],x,1.06,back+.96,.35,.17,.58);
    else if(b.id==='goldsmith')tube(room,0xd1ac61,x,1.02,back+.96,.13,.075);
    else round(room,[0x64806b,0x9b924d][i%2],x,1.07,back+.96,.13,.13,.17);
   }
   break;
  case 'tavern':case 'dice':
   hearth(right-1.22,back+.76);barrels(left+.9,back+.83);
   bench(left+1.72,-1.12,2.35,1.07,.91);bench(right-1.8,.22,2.08,.96,.89);
   for(const x of [left+1.23,left+2.13])tube(room,0xc7a978,x,1.06,-1.12,.092,.19);
   rug(-.15,.69,1.64,2.72,b.id==='dice'?0x5e6951:0x8a6048);
   break;
  case 'hall':case 'court':case 'guild':
   bench(0,back+1.08,w*.50,.97,.94);rack(left+1.6,back+.48,2.1,'books');
   bench(left+1.7,.51,2.15);bench(right-1.7,1.13,2.15);
   rug(0,.84,1.9,d*.46,b.id==='guild'?0x4b7066:0x776775);
   for(const x of [-.66,.56])box(room,linen,x,1.016,back+1.11,.45,.025,.34).rotation.y=x*.36;
   break;
  case 'manor':case 'merchant_manor':
   hearth(left+1.3,back+.91);rack(right-1.9,back+.43,2.5,'books');
   bench(-1.57,-.58,2.5,1.17,.91);bed(right-1.03,-.58,0x5f727a);
   rug(.23,1.04,2.4,d*.48,0x735368);chest(left+1.14,1.22,1.09);
   break;
  case 'jail':
   bench(left+1.78,back+.68,2.12,.86,.7);chest(left+1.05,1.1);
   break;
  case 'stables':case 'farm':case 'provisions':
   sacks(left+1.0,back+.77,4);barrels(right-1.96,back+.90,3);
   bench(right-1.65,.89,2.13,.64);chest(left+1.13,.38);
   break;
  default:
   bed(left+1.05,back+1.45,0x677965);hearth(right-1.1,back+.79);
   bench(right-1.64,.35,2.1,.88,.84);chest(left+1.0,1.35);
   rug(-.05,.65,1.6,d*.46,0x956c54);
 }
}
