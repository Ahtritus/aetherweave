import {Vector3} from '../node_modules/three/build/three.module.js';

export function createDodge(player,motor,effects,sound,reducedMotion){
 const from=new Vector3(),to=new Vector3(),direction={x:0,z:-1};
 let started=-Infinity,ready=0,remaining=0,distance=0;
 return {
  direction,
  get active(){return remaining>0;},
  start(time,input,heading){
   if(time<ready)return false;
   direction.x=input.moving?input.x:Math.sin(heading);
   direction.z=input.moving?input.z:Math.cos(heading);
   started=time;ready=time+.82;remaining=.24;distance=0;
   player.invulnerable=Math.max(player.invulnerable||0,.38);
   from.set(player.x,player.y,player.z);to.copy(from);
   sound.cue('dodge');
   if(!reducedMotion())effects.burst(player,'DODGE',time,.54,4.4);
   return true;
  },
  step(time,dt,canMove){
   const moved=motor.step(player,direction,18,Math.min(dt,remaining),canMove,true);
   remaining=Math.max(0,remaining-dt);distance+=moved;
   to.set(player.x,player.y,player.z);
   if(!remaining){
    motor.reset();
    if(distance>.45&&!reducedMotion())effects.burst(player,'DODGE',time,.48,4.1);
   }
   return moved;
  },
  draw(time,paused){
   const age=time-started;
   effects.dodgeStreak(from,to,reducedMotion()?0:Math.max(0,1-age/.46));
   return paused?0:Math.max(0,1-age/.34)**1.4;
  },
  cancel(){
   started=-Infinity;remaining=0;motor.reset();
  }
 };
}
