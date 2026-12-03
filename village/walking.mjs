const directions=['w','arrowup','s','arrowdown','a','arrowleft','d','arrowright'];
const minimumStep=.085;
export const isWalkKey=key=>directions.includes(key);

export function createWalkKeys(){
 const held=new Set(),remaining=new Map();
 return {
  add(key){
   if(!held.has(key)&&isWalkKey(key))remaining.set(key,minimumStep);
   held.add(key);
  },
  delete(key){held.delete(key);},
  has(key){return held.has(key);},
  clear(){held.clear();remaining.clear();},
  sample(dt){
   const active=(a,b)=>Number(held.has(a)||held.has(b)||remaining.has(a)||remaining.has(b));
   const forward=active('w','arrowup')-active('s','arrowdown');
   const strafe=active('d','arrowright')-active('a','arrowleft');
   for(const [key,time] of remaining){
    if(time<=dt)remaining.delete(key);
    else remaining.set(key,time-dt);
   }
   return {forward,strafe};
  }
 };
}

export function createWalkMotor(){
 let vx=0,vz=0;
 return {
  reset(){vx=vz=0;},
  step(player,input,speed,dt,canMove,instant=false){
   const blend=instant?1:1-Math.exp(-(input.x||input.z?18:25)*dt);
   vx+=(input.x*speed-vx)*blend;
   vz+=(input.z*speed-vz)*blend;
   if(Math.abs(vx)<.025)vx=0;
   if(Math.abs(vz)<.025)vz=0;
   const startX=player.x,startZ=player.z;
   const x=startX+vx*dt,z=startZ+vz*dt;
   if(vx&&canMove(x,startZ))player.x=x;
   else vx=0;
   if(vz&&canMove(player.x,z))player.z=z;
   else vz=0;
   return Math.hypot(player.x-startX,player.z-startZ);
  }
 };
}
