import {inkCharacter} from './manga-world.mjs';
import {mangaEdition} from './book-ink.mjs';
import {clothBreeze} from './stillwater-plants.mjs';
import * as T from '../node_modules/three/build/three.module.js';
import {createCharacterRig} from './character-rig.mjs';

// Each resident has a six-frame sheet: front/back and three walking poses.
export function actorSprite(group, actor) {
 const id=actor.id||'traveller';
 const hash=Array.from(id).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
 const hero=id==='self',guard=actor.style==='guard',mage=actor.style==='mage'||hero;
 const width=64,height=96;
 const scale=2,canvas=document.createElement('canvas');canvas.width=width*6*scale;canvas.height=height*scale;
 const ctx=canvas.getContext('2d');ctx.scale(scale,scale);
 const coat=new T.Color(actor.color||0x456879);
 const shade=(color,weight)=>'#'+coat.clone().lerp(new T.Color(color),weight).getHexString();
 const cloth=shade(0x61513f,.33),dusk=shade(0x272621,.74),sunlit=shade(0xc4a882,.36);
 const skin=['#c18d68','#8c604b','#d8af88'][hash%3],hair=['#5c4636','#2e2824','#9d794e','#74706a'][hash%4];
 const rim='#312e28';
 for(let back=0;back<2;back++)for(let frame=0;frame<3;frame++){
  ctx.save();ctx.translate((back*3+frame)*width,0);
  const stride=[0,3,-3][frame];
  function shape(path,fill,edge){
   const outline=new Path2D(path);ctx.fillStyle=fill;ctx.fill(outline);
   if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.72;ctx.stroke(outline);}
  }
  shape('M22 61 L31 62 L29 '+(85+stride)+' l-3 5 -9 1 2-4 3-4Z','#303038','#776a62');
  shape('M32 62 L40 61 L42 '+(84-stride)+' l5 4 -1 2 -9-1 -3-7Z','#27262c','#897767');
  ctx.translate(0,frame?.6:0);
  const cloak='M28 24 Q19 25 17 37 Q17 52 '+(9-stride)+' 70 Q19 69 23 78 L30 74 35 80 Q39 73 '+(47+stride)+' 73 Q41 55 42 39 Q42 28 35 25Z';
  const dye=ctx.createLinearGradient(12,50,46,56);dye.addColorStop(0,dusk);dye.addColorStop(.31,cloth);dye.addColorStop(.52,sunlit);dye.addColorStop(.75,cloth);dye.addColorStop(1,dusk);
  shape(cloak,dye,rim);
  ctx.save();ctx.clip(new Path2D(cloak));
  for(let k=0;k<132;k++){
   const x=9+(k*47%41),y=26+(k*31%55);
   ctx.fillStyle=k%3?'#22170f35':'#d4bf8b36';
   ctx.fillRect(x+Math.sin(y*.065+x)*2,y,k%4===0?1.5:.55,.65);
  }
  for(let k=0;k<5;k++){ctx.strokeStyle=k%2?'#d0ae7c50':'#251d1949';ctx.beginPath();ctx.moveTo(24+k*2,34);ctx.quadraticCurveTo(22+k*2,54,14+k*7,76);ctx.stroke();}
  ctx.restore();
  shape('M40 32 Q45 35 44 43 L49 50 46 53 38 46 35 36Z',cloth,rim);
  shape('M46 49 Q53 46 52 53 L48 55 45 53Z',skin);
  shape('M25 26 Q23 20 25 14 Q27 9 34 11 Q40 13 38 23 L35 27Z',back?hair:skin,rim);
  if(mage){
   shape('M20 25 Q23 15 26 12 Q25 7 33 4 Q34 10 39 15 L41 22 36 27 36 18 Q30 15 26 21 L28 27Z',cloth,rim);
   shape('M19 26 L27 22 Q31 28 41 24 L38 31 30 33Z',hero?'#846849':'#82775f',rim);
  }else shape(guard?'M22 19 Q23 7 32 8 Q41 9 41 21 L34 19 25 22Z':'M23 22 Q21 8 31 9 Q41 8 39 22 L35 16 28 18 26 25Z',guard?'#77786d':hair,rim);
  if(!back){ctx.fillStyle='#29272c';ctx.fillRect(33,20,3,1);}
  if(!back)shape('M20 47 Q31 51 41 46 L41 49 Q30 54 20 50Z','#574034',rim);
  if(!back&&!guard)shape('M25 34 Q30 36 34 32 L35 34 Q30 39 25 36Z','#a28450');
  if(hero||mage){
   shape('M48 84 L51 25 54 20 53 29 50 84Z','#8f6a43','#423124');
   shape('M50 27 L51 21 55 18 54 25 53 28Z','#a49165','#544633');
  }
  if(back&&hero)shape('M22 38 Q27 35 34 38 L33 51 21 52Z','#725a48','#b6a17d');
  ctx.restore();
 }
 const map=new T.CanvasTexture(canvas);map.magFilter=map.minFilter=T.LinearFilter;map.generateMipmaps=false;map.colorSpace=T.SRGBColorSpace;map.repeat.x=1/6;
 const sprite=new T.Sprite(new T.SpriteMaterial({map,alphaTest:.5,depthWrite:true,toneMapped:false}));
 sprite.center.set(.5,0);sprite.scale.set(1.27,1.90,1);group.add(sprite);
 const featured=hero||id==='halden'||id==='chaplain';
 const profile={portrait:mangaEdition,mantle:mangaEdition&&hero,color:coat.getHex(),skin,hair,hooded:!mangaEdition&&(mage||id==='chaplain'),staff:mage,book:hero,guard,
  height:hero?1:.91+(hash%19)*.008,girth:hero?1:.86+((hash>>>8)%29)*.01};
 let model,detailed=false;
 if(mangaEdition){const image=ctx.getImageData(0,0,canvas.width,canvas.height);for(let i=0;i<image.data.length;i+=4){const tone=.2126*image.data[i]+.7152*image.data[i+1]+.0722*image.data[i+2];image.data[i]=image.data[i+1]=image.data[i+2]=tone;}ctx.putImageData(image,0,0);map.needsUpdate=true;}
 const shadow=new T.Mesh(new T.CircleGeometry(.37,12),new T.MeshBasicMaterial({color:mangaEdition?0x303030:0x393440,transparent:true,opacity:.36,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.11;group.add(shadow);
 const portrait=document.createElement('canvas');portrait.width=width*scale;portrait.height=height*scale;
 portrait.getContext('2d').drawImage(canvas,0,0,portrait.width,portrait.height,0,0,portrait.width,portrait.height);
 return {portrait,pose(strike,side){
  if(model){model.pose(strike,side);return;}
  sprite.material.rotation=-strike*side*.20;
  sprite.scale.set(1.27*(1+.12*strike),1.90*(1-.10*strike),1);
 },update(camera,heading,walking,time,daylight=1,detail=1){
  shadow.visible=group.position.y<.12;
  const dx=camera.position.x-group.position.x,dz=camera.position.z-group.position.z;
  const radius=(mangaEdition?8+detail*4:10+detail*9)+(detailed?2:0);
  detailed=featured||Math.hypot(dx,dz)<radius;
  if(detailed&&!model){model=createCharacterRig(group,profile);if(mangaEdition){inkCharacter(group,hero);group.traverse(part=>{if(part.isMesh)part.castShadow=false;});}}
  sprite.visible=!detailed;
  if(model)model.visible=detailed;
  if(detailed){model.update(heading,walking,time,0,mangaEdition?clothBreeze(time,group.position.x,group.position.z):0);return;}
  if(mangaEdition)sprite.material.color.setScalar(.25+.75*daylight);else sprite.material.color.setRGB(.20+.80*daylight,.27+.73*daylight,.40+.60*daylight);
  const back=dx*Math.sin(heading)+dz*Math.cos(heading)<0;
  const cycle=Math.floor(time*9)%4;
  const frame=walking?[0,1,0,2][cycle]:0;
  map.offset.x=((back?3:0)+frame)/6;
 }};
}
