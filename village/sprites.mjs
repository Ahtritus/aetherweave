import * as T from '../node_modules/three/build/three.module.js';

// Each resident has a six-frame sheet: front/back and three walking poses.
export function actorSprite(group, actor) {
 const id=actor.id||'traveller';
 const hash=Array.from(id).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
 const hero=id==='self',guard=actor.style==='guard',mage=actor.style==='mage'||hero;
 const width=64,height=96;
 const canvas=document.createElement('canvas');canvas.width=width*6;canvas.height=height;
 const ctx=canvas.getContext('2d');
 const coat=new T.Color(actor.color||0x456879);
 const cloth='#'+coat.clone().lerp(new T.Color(0x516c73),.48).getHexString();
 const skin=['#bc947b','#98745e','#c1a18b'][hash%3];
 const rim=hero?'#9ee6ea':guard?'#b7bcbd':'#94b5a7';
 for(let back=0;back<2;back++)for(let frame=0;frame<3;frame++){
  ctx.save();ctx.translate((back*3+frame)*width,0);
  const stride=[0,3,-3][frame];
  function shape(path,fill,edge){
   const outline=new Path2D(path);ctx.fillStyle=fill;ctx.fill(outline);
   if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.85;ctx.stroke(outline);}
  }
  shape('M22 61 L31 62 L29 '+(85+stride)+' l-3 5 -9 1 2-4 3-4Z','#303038','#776a62');
  shape('M32 62 L40 61 L42 '+(84-stride)+' l5 4 -1 2 -9-1 -3-7Z','#27262c','#897767');
  ctx.translate(0,frame?.6:0);
  const cloak='M28 24 Q19 25 17 37 Q17 52 '+(9-stride)+' 70 Q19 69 23 78 L30 74 35 80 Q39 73 '+(47+stride)+' 73 Q41 55 42 39 Q42 28 35 25Z';
  const dye=ctx.createLinearGradient(13,35,44,44);dye.addColorStop(0,'#1b2931');dye.addColorStop(.38,cloth);dye.addColorStop(.59,'#526063');dye.addColorStop(.83,'#283941');dye.addColorStop(1,'#151924');
  shape(cloak,dye,rim);
  ctx.save();ctx.clip(new Path2D(cloak));
  for(let k=0;k<230;k++){
   const x=9+(k*47%41),y=26+(k*31%55);
   ctx.fillStyle=k%3?'#0b151a6e':'#c6dedc99';
   ctx.fillRect(x+Math.sin(y*.065+x)*2,y,k%4===0?2:1,1);
  }
  for(let k=0;k<6;k++){ctx.strokeStyle='#b9cbb653';ctx.beginPath();ctx.moveTo(24+k*2,32);ctx.quadraticCurveTo(22+k*2,53,13+k*6,76);ctx.stroke();}
  ctx.restore();
  shape('M40 32 Q45 35 44 43 L49 50 46 53 38 46 35 36Z',cloth,rim);
  shape('M46 49 Q53 46 52 53 L48 55 45 53Z',skin);
  shape('M25 26 Q23 20 25 14 Q27 9 34 11 Q40 13 38 23 L35 27Z',back?'#393f46':skin,'#9fb0b1');
  if(mage){
   shape('M20 25 Q23 15 26 12 Q25 7 33 4 Q34 10 39 15 L41 22 36 27 36 18 Q30 15 26 21 L28 27Z',cloth,rim);
   shape('M19 26 L27 22 Q31 28 41 24 L38 31 30 33Z','#728382','#adb7a7');
  }else shape(guard?'M22 19 Q23 7 32 8 Q41 9 41 21 L34 19 25 22Z':'M23 22 Q21 8 31 9 Q41 8 39 22 L35 16 28 18 26 25Z',guard?'#586574':'#54473f',rim);
  if(!back){ctx.fillStyle='#29272c';ctx.fillRect(33,20,3,1);}
  if(hero||mage){
   shape('M48 84 L51 25 54 20 53 29 50 84Z','#926e55','#be9666');
   shape('M48 25 L51 16 55 21 53 27Z','#b1f3fb','#609ebe');
  }
  if(back&&hero)shape('M22 38 Q27 35 34 38 L33 51 21 52Z','#725a48','#b6a17d');
  ctx.restore();
 }
 const map=new T.CanvasTexture(canvas);map.magFilter=map.minFilter=T.NearestFilter;map.generateMipmaps=false;map.colorSpace=T.SRGBColorSpace;map.repeat.x=1/6;
 const sprite=new T.Sprite(new T.SpriteMaterial({map,alphaTest:.45,depthWrite:true,toneMapped:false}));
 sprite.center.set(.5,0);sprite.scale.set(1.27,1.90,1);group.add(sprite);
 if(hero){
  const through=new T.Sprite(new T.SpriteMaterial({map,color:0x9ae6ef,opacity:.65,transparent:true,depthFunc:T.GreaterDepth,depthWrite:false,toneMapped:false}));
  through.scale.copy(sprite.scale);through.center.copy(sprite.center);through.renderOrder=9;group.add(through);
 }
 const shadow=new T.Mesh(new T.CircleGeometry(.37,12),new T.MeshBasicMaterial({color:0x393440,transparent:true,opacity:.36,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.11;group.add(shadow);
 const portrait=document.createElement('canvas');portrait.width=24;portrait.height=35;
 portrait.getContext('2d').drawImage(canvas,0,0,width,height,0,0,24,35);
 return {portrait,update(camera,heading,walking,time,daylight=1){
  sprite.material.color.setRGB(.20+.80*daylight,.27+.73*daylight,.40+.60*daylight);
  shadow.visible=group.position.y<.12;const dx=camera.position.x-group.position.x,dz=camera.position.z-group.position.z;
  const back=dx*Math.sin(heading)+dz*Math.cos(heading)<0;
  const frame=walking?[0,1,0,2][Math.floor(time*9)%4]:0;
  map.offset.x=((back?3:0)+frame)/6;
 }};
}
