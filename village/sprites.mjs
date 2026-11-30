import * as T from '../node_modules/three/build/three.module.js';

// Each resident has a six-frame sheet: front/back and three walking poses.
export function actorSprite(group, actor) {
 const id=actor.id||'traveller';
 const hash=Array.from(id).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
 const coat=new T.Color(actor.color||0x315e78);
 const ink='#252339',skin=['#edba85','#bf835f','#d8a078','#a87258'][hash%4];
 const hair=['#514047','#825338','#b4a18e','#493737'][hash%4];
 const shade='#'+coat.clone().multiplyScalar(.54).getHexString();
 const cloth='#'+coat.getHexString(),trim=['#ebbe68','#ed9065','#86c5bd','#d2a1b6'][hash%4];
 const mage=actor.style==='mage',guard=actor.style==='guard',hero=id==='self';
 const canvas=document.createElement('canvas');canvas.width=144;canvas.height=36;
 const ctx=canvas.getContext('2d');
 for(let dir=0;dir<2;dir++)for(let frame=0;frame<3;frame++){
  ctx.save();ctx.translate((dir*3+frame)*24,0);
  const rect=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const stride=frame===0?0:frame===1?1:-1;
  for(const s of [-1,1]){
   const x=s<0?7:13,y=27+s*stride;
   rect(ink,x,y,5,7);rect('#765746',x+1,y,3,4);rect('#ae825a',x,y+5,3,1);
  }
  ctx.translate(0,frame?0:-1);
  rect(ink,7,15,11,15);rect(ink,5,18,15,8);rect(ink,6,26,13,4);
  rect(shade,7,18,11,10);rect(cloth,8,16,8,10);rect(trim,7,27,10,1);
  for(const s of [-1,1]){
   const x=s<0?4:17,y=18-s*stride;
   rect(ink,x,y,4,9);rect(cloth,x+1,y,2,5);rect(skin,x+1,y+5,2,3);
  }
  rect(ink,7,6,11,10);rect(hair,8,6,9,9);rect(skin,9,9,8,6);
  if(dir){rect(hair,8,8,9,6);rect(shade,8,16,8,4);rect(cloth,9,17,6,9);rect(shade,9,20,1,7);rect(trim,7,26,10,1);rect('#866450',9,10,1,3);}
  else {rect(hair,8,8,6,2);rect(ink,10,11,1,1);rect(ink,15,11,1,1);rect('#a36c57',12,14,3,1);}
  if(mage||hero){for(let i=0;i<6;i++)rect(i%2?shade:cloth,12-i,2+i,2+i*2,2);
   rect(ink,4,9,17,2);rect(trim,7,8,12,1);rect(trim,17,17,2,8);}
  else if(guard){rect('#465767',7,6,11,4);rect('#aec0bf',9,5,7,2);rect('#d9aa62',12,3,2,4);rect('#91aeb0',7,16,11,4);}
  else if(hash%3===0){rect('#dbc394',6,7,14,2);rect('#805f47',9,5,8,2);}
  else if(hash%3===1){rect(trim,7,7,11,2);rect(hair,6,10,3,6);}
  if(hero&&dir){rect(ink,8,17,9,9);rect('#966644',9,18,7,7);rect('#d09a63',9,19,7,2);rect('#f4d781',12,21,2,2);rect('#c4b07b',7,18,2,8);rect('#2b555b',8,18,1,8);rect('#715240',18,15,2,17);rect('#f2c679',18,14,2,2);rect('#93dcca',17,11,4,3);}
  else if(!dir){rect('#514147',8,24,9,2);rect(trim,12,24,2,2);}
  if(hero||mage){
   // A travel cloak flares at the hem. Its lit shoulder and long folds
   // keep the back view readable while the player faces into the scene.
   const fold=hero?'#204252':'#3e4267',light=hero?'#50949a':'#838ab0';
   rect(ink,6,17,3,6);rect(fold,6,17,2,7);rect(light,7,16,4,2);
   rect(fold,5,22,4,4);rect(cloth,6,23,3,4);rect(ink,4,27,5,2);
   rect(trim,5,26,3,1);rect(fold,15,23,3,5);rect(trim,15,27,3,1);
   rect(cloth,9,6,7,1);rect(light,11,4,4,1);rect(trim,14,8,2,1);
   rect(ink,4,10,4,1);rect(shade,7,10,10,1);
   if(dir){
    rect(hair,8,12,1,3);rect('#97735a',9,12,1,2);rect('#704f46',15,11,2,3);
    if(hero){rect('#855342',10,20,5,3);rect('#b38052',10,20,5,1);rect('#ebc273',12,21,1,2);}
   }else{
    rect(skin,10,11,6,4);rect(ink,10,11,1,1);rect(ink,15,11,1,1);
    rect('#ac7b64',12,13,2,1);
    if(mage){rect('#cabfa4',10,14,6,2);rect('#e6dbc1',11,16,3,2);}
   }
  }
  if(!hero&&!mage&&!guard){
   if(['odo','alden'].includes(id)){rect('#5f4440',8,18,8,9);rect('#935f48',9,18,6,7);rect('#403d49',17,19,5,3);rect('#ad8257',18,22,2,5);}
   if(['elin','marta','ada'].includes(id)){rect('#d3c9a7',9,18,6,8);rect('#ece0c3',8,23,8,4);rect(trim,13,24,2,2);}
   if(id==='elin'){rect('#eee4c7',7,6,11,3);rect('#e1d5b2',9,4,7,3);}
   if(id==='sera'){rect('#975747',6,16,12,2);rect('#af8054',16,21,4,5);rect('#eee0ac',16,20,3,2);}
   if(id==='lord'){rect('#d1ae65',7,15,10,2);rect('#dbc28c',8,7,9,2);rect('#8f525c',12,7,2,2);}
   if(id==='bram'||id==='farmer'){rect('#b99156',5,8,15,2);rect('#c6a86e',9,5,8,3);rect('#755839',18,16,2,17);}
  }
  ctx.restore();
 }
 const map=new T.CanvasTexture(canvas);map.magFilter=map.minFilter=T.NearestFilter;map.generateMipmaps=false;map.colorSpace=T.SRGBColorSpace;map.repeat.x=1/6;
 const sprite=new T.Sprite(new T.SpriteMaterial({map,alphaTest:.45,depthWrite:true,toneMapped:false}));
 sprite.center.set(.5,0);sprite.scale.set(1.72,2.58,1);group.add(sprite);
 if(hero){
  const through=new T.Sprite(new T.SpriteMaterial({map,color:0x9ae6ef,opacity:.65,transparent:true,depthFunc:T.GreaterDepth,depthWrite:false,toneMapped:false}));
  through.scale.copy(sprite.scale);through.center.copy(sprite.center);through.renderOrder=9;group.add(through);
 }
 const shadow=new T.Mesh(new T.CircleGeometry(.37,12),new T.MeshBasicMaterial({color:0x393440,transparent:true,opacity:.36,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.11;group.add(shadow);
 const portrait=document.createElement('canvas');portrait.width=24;portrait.height=35;
 portrait.getContext('2d').drawImage(canvas,0,1,24,35,0,0,24,35);
 return {portrait,update(camera,heading,walking,time){
  shadow.visible=group.position.y<.12;const dx=camera.position.x-group.position.x,dz=camera.position.z-group.position.z;
  const back=dx*Math.sin(heading)+dz*Math.cos(heading)<0;
  const frame=walking?[0,1,0,2][Math.floor(time*9)%4]:0;
  map.offset.x=((back?3:0)+frame)/6;
 }};
}
