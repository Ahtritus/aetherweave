(() => {
  "use strict";
  const {compile,quick,quickActions,transferDefaults,properties}=SpellCompiler;
  const {world,explain,execute}=SpellEngine;
  const $=id=>document.getElementById(id);
  const examples={
    "Cistern keeper":"every 10 s for 1 min {\n  let level = sense volume of @barrel\n  if level below 20 L {\n    transfer up to 5 L water from @well into @barrel\n  } else {\n    sense volume of @barrel\n  }\n}",
    "Light on the target":"emit light at target with 80 lm for 5 s",
    "Warm a stone":"repeat 3 times {\n  transfer 100 J heat from @lamp into @stone\n}\nsense temperature of @stone",
    "Lift the crate":"move @crate up with 20 N for 1 s\nhold @crate with 12 N for 1 s\nsense speed of @crate",
    "Catch a bolt":"ward water at @stone with 4 L for 4 s\nproject heat at @crate with 24 J for 0.2 s"
  };
  let state=world(),mode="quick",drafts={quick:"",program:Object.values(examples)[0]},plan=null;
  const endpoints=Object.fromEntries(Object.entries(transferDefaults).map(([k,v])=>[k,{from:v.from,into:v.into}]));
  let activeResource="";
  function editSequence(sequence){
    $("source").value=sequence;render();$("source").focus();
  }
  for(const [key,action] of Object.entries(quickActions)){
    const button=document.createElement("button");
    const cap=document.createElement("kbd");cap.textContent=key;
    button.append(cap,action);button.dataset.key=key;
    button.onclick=()=>editSequence(key);$("actionKeys").append(button);
  }
  function selectEndpoints(key){
    activeResource=key;$("endpoints").hidden=!key;
    if(!key)return;
    const prop=key==="W"?"VOLUME":"TEMPERATURE";
    for(const role of ["from","into"]){
      const select=$(role);select.replaceChildren();
      for(const [id,o] of Object.entries(state.objects)){
        if(Object.hasOwn(o.props,prop))select.add(new Option(o.name,id));
      }
      select.value=endpoints[key][role];
    }
  }
  for(const role of ["from","into"]) $(role).onchange=()=>{
    endpoints[activeResource][role]=$(role).value;render();
  };
  const units={x:"m",y:"m",...properties};
  function facts(){
    const obj=state.objects[$("target").value];
    $("facts").replaceChildren();
    if(obj) for(const [key,val] of Object.entries({x:obj.x,y:obj.y,...obj.props})){
      const dt=document.createElement("dt"),dd=document.createElement("dd");
      dt.textContent=({x:"Horizontal position",y:"Height"})[key] || key[0]+key.slice(1).toLowerCase();
      dd.textContent=Number(val.toFixed(3))+" "+units[key];$("facts").append(dt,dd);
    }
    $("fuel").textContent=Number(state.objects.self.props.AETHER.toFixed(3))+" ae";
    $("water").textContent=Number(state.water.toFixed(2))+" L";
    $("clock").textContent=Number(state.time.toFixed(3))+" s";
  }
  function render(){
    const src=$("source").value;
    drafts[mode]=src; plan=null;
    selectEndpoints("");
    const first=src.trim()[0]?.toUpperCase();
    for(const b of $("actionKeys").children)b.setAttribute("aria-pressed",String(first===b.dataset.key));
    $("guide").replaceChildren();$("reading").classList.remove("error");
    try{
      let text=src;
      if(mode==="quick"){
        const q=quick(src,endpoints);text=q.source;
        selectEndpoints(q.resourceKey);
        if(!q.decoded){$("reading").textContent="Choose a starting action or type its key.";return;}
        for(const key of q.next){
          const b=document.createElement("button"); b.textContent=key+" · "+q.choices[key];
          b.onclick=()=>editSequence(src+key);$("guide").append(b);
        }
        if(!text){$("reading").textContent=q.decoded+" …\nChoose the next word.";return;}
      }
      plan=compile(text,state.objects,$("target").value);
      $("reading").textContent=explain(plan,state.objects);
    }catch(e){$("reading").classList.add("error");$("reading").textContent=e.message;}
    finally{$("cast").disabled=!plan;}
  }
  function switchMode(next){
    mode=next;const fast=mode==="quick";
    $("source").value=drafts[mode];$("source").classList.toggle("quick",fast);$("source").rows=fast?1:9;
    $("editorLabel").textContent=fast?"Casting sequence":"Spell program";
    $("actionKeys").hidden=!fast;$("source").placeholder=fast?"Type or choose an action":"Write a spell program";
    $("examples").hidden=fast;$("guide").hidden=!fast;
    $("shortcut").textContent=fast?"Enter to cast":"Ctrl / ⌘ + Enter to cast";
    for(const m of ["program","quick"]) $(m).setAttribute("aria-pressed",String(m===mode));
    render();
  }
  function cast(){
    render();if(!plan)return;
    const result=execute(plan,state);
    $("log").textContent=(result.failures?result.failures+" run(s) stopped.":"Cast complete.")+"\n"+result.log.join("\n");
    facts();
  }
  $("quick").onclick=()=>switchMode("quick");$("program").onclick=()=>switchMode("program");
  $("target").add(new Option("No selection",""));
  for(const [id,o] of Object.entries(state.objects)) $("target").add(new Option(o.name,id));
  $("target").value="crate";$("target").onchange=()=>{facts();render();};
  $("sample").add(new Option("Choose a formula…",""));
  for(const label of Object.keys(examples)) $("sample").add(new Option(label,label));
  $("sample").onchange=()=>{if($("sample").value){$("source").value=examples[$("sample").value];$("sample").value="";render();}};
  $("cast").onclick=cast;$("source").oninput=render;
  $("reset").onclick=()=>{state=world();facts();render();$("log").textContent="Practice world reset.";};
  document.addEventListener("keydown",e=>{
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==="k"){e.preventDefault();switchMode("quick");$("source").focus();$("source").select();}
    if(e.target===$("source") && e.key==="Enter" && (mode==="quick" || e.ctrlKey || e.metaKey)){e.preventDefault();cast();}
  });
  const help=[
    ["Quick keys","E emits light (EL, ELFS, ELFT). M pushes the target up, down, toward you or away (MU, MD, MI, MO). H holds the target. Q senses a property, such as mass (QM) or temperature (QT). Append S for yourself or T for the selected object. R transfers water (RW) or heat (RH) between the displayed endpoints. Spaces and lowercase work."],
    ["Targets","SELF is the caster. TARGET uses the selected object. Named references include @well, @barrel, @crate, @stone, @lamp, @tower and @self. Default reach is 10 m. Append WITHIN 4 m to narrow it."],
    ["Forces and light","MOVE target UP, DOWN, TOWARD an object, or AWAY FROM an object WITH force FOR time. HOLD target WITH force FOR time brakes motion and resists gravity. EMIT LIGHT AT an anchor WITH intensity FOR time."],
    ["Transfers","TRANSFER EXACTLY or UPTO a quantity of WATER (L) or HEAT (J) FROM one object INTO another. Exact is the default. Partial transfers account for supply, space and aether."],
    ["Water walls","WARD WATER AT @stone WITH 4 L FOR 4 s raises a temporary wall using water from your waterskin. Put the wall between your caster and a projectile target to test an interception. Reset the practice world to refill."],
    ["Readings","SENSE a property OF an object. Properties are MASS (kg), VOLUME and CAPACITY (L), TEMPERATURE (°C), BRIGHTNESS (lux), SPEED (m/s) and AETHER (ae). Readings depend on the object."],
    ["Programs","LET name = value captures a reading. IF condition { actions } ELSE { actions } selects a branch. Compare with BELOW, ABOVE, EQUALS, ATLEAST or ATMOST. Combine using NOT, AND, OR, TRUE, FALSE and parentheses."],
    ["Time","Use THEN or a newline between actions. REPEAT n TIMES { actions } accepts 1–32 repetitions. EVERY interval FOR duration { actions } schedules a whole spell. Time units are ms, s and min. Cast advances the sandbox clock through the whole program."],
    ["Sandbox rules","Water costs 0.5 ae/L and heat costs 0.005 ae/J. Force costs 0.05 ae per N·s and light costs 0.01 ae per lm·s. Motion uses weak gravity and a level floor. Reach is checked at the start of each action. Light is reported over its duration. Brightness readings use the ambient level between actions."]
  ];
  for(const [label,description] of help){
    const p=document.createElement("p"),b=document.createElement("strong");b.textContent=label+". ";p.append(b,description);$("help").append(p);
  }
  switchMode("quick");facts();
})();
