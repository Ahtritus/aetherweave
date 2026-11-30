(() => {
  "use strict";
  const $=id=>document.getElementById(id), s=Field.create(), objects=s.objects;
  const {quick,compile,quickActions,transferDefaults}=SpellCompiler;
  const canvas=$("scene"), draw=Landscape.renderer(canvas), input=$("sequence");
  const pairs=Object.fromEntries(Object.entries(transferDefaults).map(([k,v])=>[k,{from:v.from,into:v.into}]));
  const held=new Set(),hitButtons={};
  let selected="crate",route="",node=null;
  function focusScene(){canvas.focus({preventScroll:true});}
  function edit(v){input.value=v;input.focus({preventScroll:true});refresh();}
  function keyButton(group,key,label,fn){
    const b=document.createElement("button"), k=document.createElement("kbd");
    k.textContent=key;b.append(k," "+label);b.onclick=fn;group.append(b);
  }
  for(const [k,v] of Object.entries(quickActions))keyButton($("actions"),k,v,()=>edit(k));
  function setRoute(key){
    if(key===route)return;
    route=key;$("routes").hidden=!key;
    if(!key)return;
    const prop=key==="W"?"VOLUME":"TEMPERATURE";
    for(const role of ["from","into"]){
      const select=$(role);select.replaceChildren();
      for(const o of Object.values(objects))if(prop in o.props)select.add(new Option(o.name,o.id));
      select.value=pairs[key][role];
    }
  }
  function inspect(){
    const o=objects[selected],p=o.props;
    $("objectName").textContent=o.name;
    const facts=[Field.distance(o,objects.self).toFixed(1)+" m away"];
    if("MASS" in p)facts.push(Number(p.MASS.toFixed(2))+" kg");
    if("VOLUME" in p)facts.push(Number(p.VOLUME.toFixed(2))+" / "+p.CAPACITY+" L");
    facts.push(p.TEMPERATURE.toFixed(2)+" °C");
    if(o.y>.03)facts.push(o.y.toFixed(1)+" m high");
    $("inspect").textContent=facts.join(" · ");
  }
  function price(){
    if(!node)return;
    try{
      const q=Field.quote(s,node);
      $("preview").textContent=SpellEngine.explain({body:[node]},objects)+" "+q.cost.toFixed(2)+" ae.";
      $("cast").disabled=false;
    }catch(e){$("preview").textContent=e.message;$("cast").disabled=true;}
  }
  function refresh(){
    node=null;$("cast").disabled=true;$("suggest").replaceChildren();
    try{
      const q=quick(input.value,pairs);setRoute(q.resourceKey);
      if(q.decoded)for(const [k,v] of Object.entries(q.choices))keyButton($("suggest"),k,v,()=>edit(input.value+k));
      if(!q.source){$("preview").textContent=q.decoded?q.decoded+" … Choose the next word.":"Choose a starting word or type a sequence.";return;}
      node=compile(q.source,objects,selected).body[0];price();
    }catch(e){$("preview").textContent=e.message;}
  }
  function cast(){
    refresh();if(!node)return;
    try{$("message").textContent=Field.cast(s,node);}
    catch(e){$("message").textContent=e.message;}
    focusScene();hud();price();
  }
  function choose(id){
    selected=id;inspect();refresh();
    for(const [key,b] of Object.entries(hitButtons))b.setAttribute("aria-pressed",String(key===id));
    focusScene();
  }
  for(const o of Object.values(objects)){
    const b=document.createElement("button"),label=document.createElement("span");
    b.className="hit";b.setAttribute("aria-label","Select "+o.name);label.textContent=o.name;b.append(label);
    b.onclick=()=>choose(o.id);$("hits").append(b);hitButtons[o.id]=b;
    const dims=({self:[23,40],crate:[34,25],barrel:[23,25],well:[49,53],lamp:[16,45],stone:[28,18]})[o.id];
    b.style.width=dims[0]/8+"%";b.style.height=dims[1]/4.8+"%";
  }
  function place(el,x,y){el.style.left=x/8+"%";el.style.top=y/4.8+"%";}
  function paint(){
    draw(s,selected);
    for(const o of Object.values(objects)){
      const [x,y]=Landscape.project(o.x,o.z,o.y);
      const b=hitButtons[o.id];place(b,x,y+3);b.style.zIndex=Math.round(10*(o.x+o.z));
    }
  }
  const counter=Landscape.project(Field.town.x,Field.town.z,2.7);place($("location"),...counter);
  function hud(){
    const ae=objects.self.props.AETHER;
    $("reserve").textContent=ae.toFixed(1)+" / 50";$("meter").value=ae;$("wallet").textContent=s.coins+" coins";
    inspect();price();
    if($("exchange").open){
      const d=Field.distance(objects.self,Field.town);
      $("ledger").textContent="Stock "+s.stock.toFixed(1)+" / 50 ae · Till "+s.till+" coins · Counter "+d.toFixed(1)+" m away.";
      $("buy").textContent="Buy 10 ae · "+Field.tradePrice(s)+" coins";
    }
  }
  $("market").onclick=()=>{held.clear();$("tradeNote").textContent=Field.distance(objects.self,Field.town)>3?"Walk within 3 m of the cottage counter to trade.":"You are within trading distance.";$("exchange").showModal();hud();};
  $("exchange").addEventListener("close",focusScene);
  for(const id of ["buy","sell"])$(id).onclick=()=>{
    try{$("tradeNote").textContent=Field.trade(s,id==="buy");$("message").textContent=$("tradeNote").textContent;}
    catch(e){$("tradeNote").textContent=e.message;}hud();
  };
  for(const role of ["from","into"])$(role).onchange=()=>{pairs[route][role]=$(role).value;refresh();};
  $("cast").onclick=cast;input.oninput=refresh;input.onfocus=()=>held.clear();
  canvas.onpointerdown=focusScene;
  const movement={w:"up",a:"left",s:"down",d:"right",arrowup:"up",arrowleft:"left",arrowdown:"down",arrowright:"right"};
  document.addEventListener("keydown",e=>{
    if($("exchange").open)return;
    const key=e.key.toLowerCase();
    if((e.ctrlKey || e.metaKey)&&key==="k"){e.preventDefault();input.focus();input.select();return;}
    if(e.target===input){if(key==="enter"){e.preventDefault();cast();}if(key==="escape"){focusScene();}return;}
    if(e.target.tagName==="SELECT" || e.metaKey || e.ctrlKey || e.altKey)return;
    if(movement[key]){e.preventDefault();held.add(movement[key]);return;}
    if(key==="enter" && e.target.tagName!=="BUTTON"){e.preventDefault();input.focus();input.select();}
    if(Object.hasOwn(quickActions,key.toUpperCase())){e.preventDefault();edit(key.toUpperCase());}
  });
  document.addEventListener("keyup",e=>held.delete(movement[e.key.toLowerCase()]));
  window.addEventListener("blur",()=>held.clear());
  for(const b of document.querySelectorAll("[data-dir]")){
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(b.dataset.dir);};
    b.onlostpointercapture=()=>held.delete(b.dataset.dir);
  }
  let last=performance.now(),lastHud=0;
  function frame(now){
    let remaining=Math.min(.1,(now-last)/1000);last=now;
    const h=Number(held.has("right"))-Number(held.has("left")),v=Number(held.has("down"))-Number(held.has("up"));
    while(remaining>0){const dt=Math.min(1/60,remaining);Field.tick(s,dt,v+h,v-h);remaining-=dt;}
    paint();if(now-lastHud>150){hud();lastHud=now;}requestAnimationFrame(frame);
  }
  choose(selected);hud();requestAnimationFrame(frame);
})();
