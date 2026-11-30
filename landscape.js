/* Isometric terrain is painted once. Dynamic sprites share its projection and depth order. */
(() => {
  const W=800,H=480, sx=24,sz=10.6;
  const project=(x,z,y=0)=>[383+(x-z)*sx,129+(x+z)*sz-y*23];
  function renderer(canvas){
    const ctx=canvas.getContext("2d");
    const ground=document.createElement("canvas");ground.width=W;ground.height=H;
    let g=ground.getContext("2d"),seed=88271;
    function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    function poly(pts,color){g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
    function oval(x,y,w,h,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();}
    function line(x,y,xx,yy,color,width=1){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke();}
    function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h);}
    function box(x,z,y,w,d,h,colors){
      const a=project(x,z,y+h),b=project(x+w,z,y+h),c=project(x+w,z+d,y+h),e=project(x,z+d,y+h);
      poly([e,c,project(x+w,z+d,y),project(x,z+d,y)],colors[1]);
      poly([b,c,project(x+w,z+d,y),project(x+w,z,y)],colors[2]);poly([a,b,c,e],colors[0]);
    }
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#c9d9bb");sky.addColorStop(.46,"#93bca6");sky.addColorStop(1,"#487f7b");rect(0,0,W,H,sky);
    for(let k=0;k<4;k++){
      const pts=[[0,H]];
      for(let x=-20;x<W+30;x+=16)pts.push([x,46+k*32+17*Math.sin(x*.011+k*2)+19*Math.sin(x*.024+k)+rand()*9]);
      pts.push([W+30,H]);poly(pts,["#b3c7a9","#9bbba5","#87ae99","#79a48f"][k]);
    }
    for(let i=0;i<500;i++){
      const x=rand()*W,y=186+rand()*316;
      line(x,y,x+3+rand()*32,y,"rgba(212,236,193,.19)");
    }
    oval(405,349,286,65,"rgba(36,75,65,.24)");
    for(let i=0;i<14;i++)box(i,11, -1.15,1,1,1.15,["#91a477","#8c805e","#665e51"]);
    for(let j=0;j<12;j++)box(13,j,-1.15,1,1,1.15,["#91a477","#807456","#6a6253"]);
    for(let i=0;i<14;i++)for(let j=0;j<12;j++){
      const path=(Math.abs(j-(4.3+i*.21))<1.05 || Math.abs(i-(3.1+j*.22))<.82);
      const colors=path?["#c6b68c","#cbbb92","#c8b88d"]:["#9da96c","#a4ae72","#a6b477","#9fab6c","#acb77b"];
      poly([project(i,j),project(i+1,j),project(i+1,j+1),project(i,j+1)],colors[Math.floor(rand()*colors.length)]);
      for(let k=0;k<12;k++){
        const [x,y]=project(i+rand(),j+rand());
        if(path){oval(x,y,rand()*1.9+.5,.7,rand()>.4?"#b5a77f":"#d9cba2");}
        else{line(x,y,x+1,y-1-rand()*2,rand()>.4?"#869961":"#becc87");if(rand()>.91)rect(x,y-3,2,2,rand()>.5?"#e5db94":"#e3d5b7");}
      }
    }
    for(let i=0;i<270;i++){
      const front=rand()>.5;const [x,y]=front?project(rand()*14,12):project(14,rand()*12);
      const h=rand()*19;
      rect(x,y+h,2+rand()*4,1+rand()*2,h<4?"#83945e":front?"#a69975":"#807862");
    }
    const scenery=[];
    function tree(x,z,size,shade){
      scenery.push({x,z,paint(){
        const [u,v]=project(x,z),s=size;
        oval(u+3,v,12*s,4*s,"rgba(46,70,42,.23)");rect(u-2*s,v-18*s,5*s,19*s,"#695a46");
        for(let i=0;i<4;i++){
          const w=(16-i*2.8)*s,b=v-(10+i*8)*s;
          poly([[u-1,b-20*s],[u+w,b-1*s],[u+w*.55,b-2*s],[u+w*.4,b+2*s],[u-w*.2,b+4*s],[u-w,b]],shade?"#3c6857":"#476d50");
          poly([[u-1,b-20*s],[u+1*s,b-7*s],[u-3*s,b-6*s],[u-2*s,b],[u-w*.6,b+1*s],[u-w,b]],shade?"#66916e":"#789370");
        }
      }});
    }
    for(const [x,z,s] of [[.5,1,1.1],[1,2.3,1.18],[5.8,.5,.96],[7,.8,1.18],[8,.5,.8],[10,1,1.4],[11.5,1,1.1],[12.6,1.6,1.22],[13,2.6,.85],[.65,8,1],[.5,10,1.25],[2,10.5,.88],[10.7,10.9,.85],[12.6,10.4,1.05]])tree(x,z,s,x>7);
    function cottage(){
      const x=1.5,z=.9,w=3.4,d=2.2,ht=1.9;
      const timber=["#967a54","#695139","#594333"];
      box(x,z,0,w,d,.25,["#9c9780","#837e6c","#6e705d"]);box(x,z,.25,w,d,ht-.25,["#dccba4","#dbc99d","#b6a37f"]);
      for(const step of [0,1.1,2.3,3.25])box(x+step,z+d-.09,.2,.1,.14,ht-.2,timber);
      box(x+.4,z+d,.2,.65,.06,1.15,["#927155","#70593f","#514638"]);
      for(const step of [1.4,2.55]){box(x+step,z+d,.78,.47,.08,.56,["#8c7859","#49746a","#456455"]);box(x+step-.06,z+d,.72,.6,.13,.12,timber);}
      const corner=(a,b,h)=>project(x+a,z+b,h);
      const roof=(t)=>ht+1.25*(1-Math.abs(2*t-1));
      for(let side=0;side<2;side++)for(let row=0;row<5;row++){
        const k=side?4-row:row;
        const t0=side?.5+k*.116:-.08+k*.116,t1=t0+.116;
        for(let col=0;col<10;col++){
          let a=-.24+col*.39,b=a+.395;
          poly([corner(a,t0*d,roof(t0)),corner(b,t0*d,roof(t0)),corner(b,t1*d,roof(t1)),corner(a,t1*d,roof(t1))],
            (side?["#4d7977","#57817b","#527671"]:["#749a87","#799e8a","#719884"])[(row+col*2)%3]);
        }
      }
      box(x+.45,z+.32,ht+.6,.36,.4,.95,["#a9947c","#827966","#6f6859"]);
      const [sx,sy]=project(x+3.1,z+d,1.55);line(sx,sy,sx+13,sy+4,"#5d4b36",2);rect(sx+4,sy+5,12,9,"#94663e");rect(sx+8,sy+8,5,2,"#e9c77f");
    }
    scenery.push({x:3.3,z:2.7,paint:cottage});
    function fence(x,z,len){
      scenery.push({x:x+len/2,z,paint(){
        for(const h of [.22,.48])box(x,z,h,len,.07,.1,["#b5a071","#a18a5f","#776849"]);
        for(let n=0;n<=len;n++)box(x+n,z,0,.13,.15,.74,["#d3c396","#9c895f","#776c4e"]);
      }});
    }
    fence(7,1.5,3);fence(2.3,9.8,3);
    function sprite(o,t,walk){
      const [x,y]=project(o.x,o.z,o.y);
      if(o.id==="crate"){
        box(o.x-.36,o.z-.36,o.y,.72,.72,.7,["#d5ad72","#ac8054","#886644"]);
        for(const k of [-.29,.22])box(o.x+k,o.z+.35,o.y,.08,.05,.7,["#ba925d","#d0a574","#9a764c"]);
        line(x-16,y-15,x,y+3,"#d2a777",3);line(x,y+3,x+14,y-14,"#aa8558",2);
      } else if(o.id==="well"){
        oval(x,y,22,10,"#767e6b");rect(x-22,y-12,44,12,"#949889");oval(x,y-12,22,10,"#c0be9d");oval(x,y-12,15,6,"#456f73");oval(x,y-11,11,3,"#719d9a");
        for(const dx of [-17,16]){rect(x+dx,y-40,4,28,"#896c4c");rect(x+dx,y-40,1,28,"#b69a6a");}
        line(x-17,y-38,x+18,y-38,"#796346",4);line(x+1,y-38,x+1,y-15,"#c6b48a",1);
        poly([[x-25,y-42],[x-7,y-53],[x+26,y-42],[x+9,y-35]],"#71918a");poly([[x-25,y-42],[x+9,y-35],[x+9,y-31],[x-25,y-38]],"#4d6e65");
      }else if(o.id==="barrel"){
        oval(x,y,10,4,"#8a6546");rect(x-10,y-18,20,18,"#aa8052");
        for(const v of [-14,-5]){rect(x-10,y+v,20,2,"#5c6860");}
        oval(x,y-18,10,4,"#c6a36d");oval(x,y-18,7,2.6,o.props.VOLUME?"#669c9b":"#745c42");
      }else if(o.id==="lamp"){
        rect(x-2,y-37,4,37,"#504f43");poly([[x-6,y-39],[x,y-44],[x+6,y-39],[x+4,y-30],[x-4,y-30]],"#696454");rect(x-3,y-38,6,6,"#e8bd64");
      }else if(o.id==="stone"){
        poly([[x-13,y],[x-8,y-9],[x+2,y-13],[x+11,y-7],[x+13,y],[x+3,y+4]],"#7f8a86");poly([[x-8,y-9],[x+2,y-13],[x+11,y-7],[x+4,y-4],[x-11,y-4]],"#b9c0ac");
      }else{
        const step=Math.sin(walk*13)*2;
        rect(x-5,y-7,4,7+step,"#413c35");rect(x+1,y-7,4,7-step,"#514338");
        poly([[x-4,y-23],[x+5,y-23],[x+9,y-8],[x+4,y-4],[x-8,y-6]],"#524268");
        poly([[x-2,y-22],[x+4,y-22],[x+6,y-7],[x,y-8]],"#866e93");
        rect(x-4,y-29,9,9,"#dcb089");rect(x-5,y-30,10,3,"#52414b");rect(x-5,y-29,3,6,"#56404a");
        poly([[x-8,y-29],[x-1,y-40],[x+3,y-36],[x+6,y-30],[x+10,y-27],[x+2,y-26]],"#625575");
        line(x+8,y-3,x+12,y-23,"#715d44",2);oval(x+12,y-24,2,2,"#c1e3d6");
      }
    }
    return function draw(s,selected){
      const bounds=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
      const width=Math.round(bounds.width*dpr),height=Math.round(bounds.height*dpr);
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      g=ctx;g.setTransform(width/W,0,0,height/H,0,0);g.drawImage(ground,0,0);
      const objects=Object.values(s.objects);
      for(const o of objects){
        const [x,y]=project(o.x,o.z);
        oval(x+3,y+1,Math.max(3,10-o.y),3,"rgba(49,62,50,.27)");
        if(o.id===selected){g.strokeStyle="#fff2a7";g.lineWidth=2;g.beginPath();g.ellipse(x,y,19,8,0,0,Math.PI*2);g.stroke();}
      }
      const layers=scenery.concat(objects.map(o=>({x:o.x,z:o.z,paint:()=>sprite(o,s.time,s.walk)})));
      layers.sort((a,b)=>(a.x+a.z)-(b.x+b.z)).forEach(l=>l.paint());
      for(const e of s.effects){
        const o=s.objects[e.id], [x,y]=project(o.x,o.z,o.y+.55),age=s.time-e.start;
        const color=e.op==="TRANSFER"?(e.resource==="WATER"?"#acebff":"#ffc282"):e.op==="EMIT"?"#ffeab0":"#dbd3ff";
        if(e.op==="EMIT"){
          const glow=g.createRadialGradient(x,y,1,x,y,49);glow.addColorStop(0,"rgba(255,240,159,.9)");glow.addColorStop(1,"rgba(255,229,163,0)");oval(x,y,49,49,glow);
        }else if(e.into){
          const b=s.objects[e.into], [bx,by]=project(b.x,b.z,b.y+.5);
          for(let i=0;i<9;i++){const f=(age+i/9)%1;oval(x+(bx-x)*f,y+(by-y)*f-26*Math.sin(f*Math.PI),2,2,color);}
        }else{
          g.strokeStyle=color;g.lineWidth=1.8;g.beginPath();g.ellipse(x,y,12+age*7,5+age*3,0,0,Math.PI*2);g.stroke();
        }
      }
    };
  }
  globalThis.Landscape={renderer,project,W,H};
})();
