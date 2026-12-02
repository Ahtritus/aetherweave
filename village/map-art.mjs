import {random} from './world.mjs';

export function paintMapBase(ctx,width,height,sx,sz,seed){
 const rng=random(seed^0x552b), paper=ctx.createLinearGradient(0,0,width,height);
 paper.addColorStop(0,'#d3c39a');paper.addColorStop(1,'#ac9d77');
 ctx.fillStyle=paper;ctx.fillRect(0,0,width,height);
 for(let i=0;i<1550;i++){
  ctx.fillStyle=i%3?'#584e3328':'#eee1b938';ctx.fillRect(rng()*width,rng()*height,.7+rng()*3,.5+rng());
 }
 const shore=new Path2D();shore.moveTo(0,0);shore.lineTo(sx(-59),0);
 shore.bezierCurveTo(sx(-52),sz(-34),sx(-65),sz(-12),sx(-55),sz(5));
 shore.bezierCurveTo(sx(-48),sz(23),sx(-64),sz(46),sx(-57),height);
 shore.lineTo(0,height);shore.closePath();ctx.fillStyle='#607b75';ctx.fill(shore);ctx.strokeStyle='#435f58';ctx.stroke(shore);
 ctx.save();ctx.clip(shore);ctx.strokeStyle='#c6c4a26b';
 for(let n=0;n<58;n++){
  const x=rng()*94,y=rng()*height;
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+10,y-3,x+22,y+1);ctx.stroke();
 }
 ctx.restore();
 const town=new Path2D();town.moveTo(sx(-45),sz(-5));town.lineTo(sx(-45),sz(-38));
 town.quadraticCurveTo(sx(-44),sz(-45),sx(-35),sz(-45));town.lineTo(sx(38),sz(-45));
 town.quadraticCurveTo(sx(45),sz(-44),sx(45),sz(-35));town.lineTo(sx(45),sz(38));
 town.quadraticCurveTo(sx(43),sz(45),sx(36),sz(45));town.lineTo(sx(-37),sz(45));
 town.quadraticCurveTo(sx(-45),sz(43),sx(-45),sz(33));town.closePath();
 ctx.fillStyle='#d0bd8b';ctx.fill(town);ctx.strokeStyle='#7a674b';ctx.lineWidth=3;ctx.stroke(town);
 for(let i=0;i<160;i++){
  const wx=49+rng()*148,wz=(rng()-.5)*113,x=sx(wx),y=sz(wz),r=1.6+rng()*3.4;
  if(Math.abs(wz)<6||Math.hypot(wx-112,wz+15)<12)continue;
  ctx.fillStyle=i%2?'#657258':'#7c8561';ctx.beginPath();ctx.moveTo(x,y-r*1.5);ctx.lineTo(x-r,y+r*.6);ctx.lineTo(x+r,y+r*.6);ctx.closePath();ctx.fill();
 }
 const paths=new Path2D();paths.moveTo(sx(-54),sz(0));paths.bezierCurveTo(sx(2),sz(-3),sx(36),sz(3),sx(52),sz(0));
 paths.bezierCurveTo(sx(75),sz(-6),sx(86),sz(7),sx(128),sz(0));
 paths.moveTo(sx(0),sz(-44));paths.bezierCurveTo(sx(2),sz(-18),sx(-2),sz(16),sx(0),sz(58));
 ctx.strokeStyle='#816e52';ctx.lineWidth=5;ctx.stroke(paths);ctx.strokeStyle='#e7d7a8';ctx.lineWidth=3.2;ctx.stroke(paths);
}
