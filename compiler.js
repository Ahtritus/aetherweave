/* Both input languages produce the same instruction tree. */
(() => {
  "use strict";
  const properties = {
    MASS: "kg", VOLUME: "L", CAPACITY: "L", TEMPERATURE: "°C",
    BRIGHTNESS: "lux", SPEED: "m/s", AETHER: "ae"
  };
  const units = {kg:"kg", l:"L", j:"J", n:"N", lm:"lm", lux:"lux", ae:"ae",
    m:"m", s:"s", min:"s", ms:"s", "m/s":"m/s", "°c":"°C", c:"°C"};
  const comparison = {BELOW:"<", ABOVE:">", EQUALS:"=", ATLEAST:">=", ATMOST:"<=",
    "<":"<", ">":">", "=":"=", "==":"=", "<=":"<=", ">=":">="};
  const quickActions = {E:"Emit", M:"Move", H:"Hold", Q:"Sense", R:"Transfer", P:"Project"};
  const measurements = {M:"MASS", V:"VOLUME", C:"CAPACITY", T:"TEMPERATURE", B:"BRIGHTNESS", P:"SPEED", A:"AETHER"};
  const directions = {U:"UP", D:"DOWN", I:"TOWARD SELF", O:"AWAY FROM SELF"};
  const transferDefaults = {
    W:{resource:"WATER", amount:"5 L", from:"well", into:"barrel"},
    H:{resource:"HEAT", amount:"100 J", from:"lamp", into:"stone"}
  };
  const names = {S:"SELF", T:"TARGET"};
  const title = word => word[0]+word.slice(1).toLowerCase();
  function quick(input, endpoints) {
    const keys = input.toUpperCase().replace(/\s/g, "");
    let choices = quickActions, source = "", resourceKey = "", measurement = "";
    const decoded = [];
    for (const [index,key] of Array.from(keys).entries()) {
      if (!Object.hasOwn(choices,key)) {
        const expected = Object.entries(choices).map(([k,v]) => k+" ("+v+")");
        throw Error(expected.length ? "At key "+(index+1)+", choose "+expected.join(" or ")+"."
          : "The sequence is complete. Remove the extra key.");
      }
      decoded.push(choices[key]);
      choices = {};
      const action = keys[0];
      if (index === 0) {
        if (action==="E") choices={L:"Light"};
        if (action==="M") choices={U:"Up",D:"Down",I:"Toward you",O:"Away from you"};
        if (action==="H") source="HOLD TARGET WITH 12 N FOR 1 s";
        if (action==="Q") choices=Object.fromEntries(Object.entries(measurements).map(([k,v])=>[k,title(v)]));
        if (action==="R") choices={W:"Water",H:"Heat"};
        if (action==="P") choices={A:"Aether",F:"Force",W:"Water",H:"Heat"};
      } else if (action==="E") {
        if (key==="F") {source=""; choices={S:"Self",T:"Target"};}
        else {
          source="EMIT LIGHT AT "+(names[key] || "SELF")+" WITH 80 lm FOR 5 s";
          if (key==="L") choices={F:"From"};
        }
      } else if (action==="M") {
        source="MOVE TARGET "+directions[key]+" WITH 20 N FOR 1 s";
      } else if (action==="Q") {
        if (index===1) {
          measurement=measurements[key];
          choices={S:"Self",T:"Target"};
        }
        source="SENSE "+measurement+" OF "+(index===1?"TARGET":names[key]);
      } else if (action==="P") {
        const resource={A:'AETHER',F:'FORCE',W:'WATER',H:'HEAT'}[key];
        source='PROJECT '+resource+' AT TARGET WITH 20 J FOR 0.3 s WITHIN 26 m';
      } else if (action==="R") {
        resourceKey=key;
        const spec=transferDefaults[key];
        const {from,into}=endpoints?.[key] || spec;
        if (![from,into].every(id=>typeof id==="string" && /^[a-z_]\w*$/i.test(id))) throw Error("Choose both transfer endpoints.");
        source="TRANSFER UPTO "+spec.amount+" "+spec.resource+" FROM @"+from+" INTO @"+into;
      }
    }
    return {source, next:Object.keys(choices), choices, decoded:decoded.join(" "), resourceKey};
  }
  function lex(source) {
    if (source.length > 16000) throw Error("Keep the program under 16,000 characters.");
    const tokens = [];
    const pattern = /[ \t]+|#[^\r\n]*|\r?\n|@[a-z_]\w*|at[ \t]+least\b|at[ \t]+most\b|up[ \t]+to\b|m\/s\b|°c\b|[a-z_]\w*|-?(?:\d+(?:\.\d+)?|\.\d+)|<=|>=|==|[=<>{}();]|./giy;
    let line = 1, col = 1;
    for (const match of source.matchAll(pattern)) {
      const raw = match[0];
      if (!/^[ \t#]/.test(raw)) tokens.push({v:raw.trim().toUpperCase().replace(/[ \t]/g,"") || "\n",line,col});
      if (raw.endsWith("\n")) { line++; col = 1; } else col += raw.length;
    }
    tokens.push({v:"<END>",line,col});
    return tokens;
  }
  function compile(source, objects, selected, {aimProjectiles=false}={}) {
    const tokens = lex(source);
    let i = 0, depth = 0;
    const peek = () => tokens[i].v;
    const fail = (msg, t=tokens[i]) => { throw Error("Line " + t.line + ", column " + t.col + ". " + msg); };
    const take = (v) => { if (peek() !== v) return false; i++; return true; };
    const need = v => { if (!take(v)) fail("Expected " + v + "."); };
    const separators = () => { while (take("\n") || take(";")) {} };
    function ref() {
      const word = peek();
      const id = word === "SELF" ? "self" : word === "TARGET" ? selected : word.slice(1).toLowerCase();
      if (!["SELF","TARGET"].includes(word) && !word.startsWith("@")) fail("Choose SELF, TARGET, or a named object.");
      if (!id || !Object.hasOwn(objects,id)) fail(word === "TARGET" ? (aimProjectiles?"Point at a person or object to use TARGET.":"Select a target for this spell.") : "Unknown object " + word + ".");
      i++; return id;
    }
    function quantity(unit, positive=false) {
      const t = tokens[i], number = Number(peek());
      if (!Number.isFinite(number)) fail("Expected a measured number.");
      i++;
      const suffix = peek().toLowerCase();
      if (!Object.hasOwn(units,suffix) || (unit && units[suffix] !== unit)) fail("Expected " + (unit || "a unit") + ".");
      i++;
      const n = number * (suffix === "min" ? 60 : suffix === "ms" ? 0.001 : 1);
      if (!Number.isFinite(n) || Math.abs(n)>1e9 || (positive && n<=0)) fail("Quantity outside the supported range.", t);
      return {kind:"literal", unit:units[suffix], n};
    }
    function reach(max=64) {
      if (!take("WITHIN")) return Math.min(10,max);
      const r = quantity("m", true).n;
      if (r>max) fail("Maximum reach is "+max+" m.");
      return r;
    }
    function sense() {
      const prop = peek();
      if (!Object.hasOwn(properties,prop)) fail("Choose a measurable property.");
      i++; need("OF");
      const id = ref();
      if (!Object.hasOwn(objects[id].props,prop)) fail(objects[id].name + " has no " + prop.toLowerCase() + " reading.");
      return {kind:"sense", unit:properties[prop], prop,id,reach:reach()};
    }
    function value(vars) {
      if (take("SENSE")) return sense();
      if (vars.has(peek())) { const name=tokens[i++].v; return {kind:"variable",name,unit:vars.get(name)}; }
      if (["TRUE","FALSE"].includes(peek())) return {kind:"literal",unit:"bool",n:tokens[i++].v==="TRUE"};
      return quantity();
    }
    function atom(vars) {
      if (take("(")) { const node=condition(vars); need(")"); return node; }
      const left=value(vars);
      if (!Object.hasOwn(comparison,peek())) {
        if (left.unit!=="bool") fail("Compare the measurement with a value.");
        return left;
      }
      const op=comparison[tokens[i++].v], right=value(vars);
      if (left.unit!==right.unit || (left.unit==="bool" && op!=="=")) fail("Comparison requires compatible units.");
      return {kind:"compare",left,right,op};
    }
    function neg(vars) {
      let invert=false;
      while (take("NOT")) invert=!invert;
      const expr=atom(vars);
      return invert ? {kind:"not",expr} : expr;
    }
    function and(vars) {
      let expr=neg(vars);
      while (take("AND")) expr={kind:"and", left:expr,right:neg(vars)};
      return expr;
    }
    function condition(vars) {
      let expr=and(vars);
      while (take("OR")) expr={kind:"or",left:expr,right:and(vars)};
      return expr;
    }
    function block(vars) {
      separators(); need("{");
      if (++depth>12) fail("Blocks may nest up to 12 levels.");
      const body=list(new Map(vars),"}"); need("}"); depth--; return body;
    }
    function statement(vars) {
      const op=peek(); i++;
      if (op==="LET") {
        const name=peek();
        if (!/^[A-Z_]\w*$/.test(name) || reserved.has(name) || vars.has(name)) fail("Choose an unused variable name.");
        i++; need("="); const expr=value(vars); vars.set(name,expr.unit); return {op,name,expr};
      }
      if (op==="IF") {
        const expr=condition(vars); take("THEN"); const body=block(vars), end=i;
        separators(); let other=[];
        if (take("ELSE")) other=block(vars); else i=end;
        return {op,expr,body,other};
      }
      if (op==="REPEAT") {
        const count=Number(peek());
        if (!Number.isInteger(count) || count<1 || count>32) fail("Use a repeat count from 1 to 32.");
        i++; need("TIMES"); return {op,count,body:block(vars)};
      }
      if (op==="SENSE") return {op,expr:sense()};
      if (op==="WARD") {
        need("WATER");need("AT");
        const id=aimProjectiles&&take("TARGET")?null:ref();
        if(id==="self")fail("Place a water wall in front of you.");
        need("WITH");const amount=quantity("L",true).n;
        need("FOR");const duration=quantity("s",true).n;
        if(amount<2||amount>6||duration<1||duration>7)fail("Use 2–6 L of water for 1–7 seconds.");
        return {op,resource:"WATER",id,amount,duration,reach:reach(10)};
      }
      if (op==="PROJECT") {
        const resource=peek();i++;
        if (!["AETHER","FORCE","WATER","HEAT"].includes(resource)) fail("Project AETHER, FORCE, WATER, or HEAT.");
        need("AT");
        const aimed=aimProjectiles && take("TARGET");
        const id=aimed?null:ref();
        const radial=aimProjectiles&&id==="self"&&resource!=="AETHER";
        if(id==="self"&&!radial)fail("Choose a target other than yourself.");
        need("WITH");const strength=quantity("J",true).n;
        need("FOR");const duration=quantity("s",true).n;
        if(strength<1 || strength>60 || duration<.1 || duration>2)fail("Project 1–60 J over 0.1–2 seconds.");
        const projectile={op,resource,id:aimProjectiles?null:id,strength,duration,reach:reach(32)};
        return radial?{...projectile,radial:true}:projectile;
      }
      if (op==="TRANSFER") {
        const partial=take("UPTO"); if (!partial) take("EXACTLY");
        const amount=quantity(null,true), resource=peek(); i++;
        if (!["HEAT","WATER"].includes(resource)) fail("Choose WATER or HEAT.",tokens[i-1]);
        const water=resource==="WATER";
        if (amount.unit!==(water?"L":"J")) fail("Use " + (water?"litres":"joules") + " for " + resource + ".");
        need("FROM"); const from=ref(); need("INTO"); const into=ref();
        if (from===into) fail("Choose two different endpoints.");
        for (const id of [from,into]) {
          if (!Object.hasOwn(objects[id].props,water?"VOLUME":"TEMPERATURE")) fail(objects[id].name+" cannot transfer "+resource.toLowerCase()+".");
        }
        return {op,resource,amount:amount.n,partial,from,into,reach:reach()};
      }
      if (["MOVE","HOLD","EMIT"].includes(op)) {
        if (op==="EMIT") { need("LIGHT"); if(!take('FROM'))need("AT"); }
        const id=ref();
        if (op!=="EMIT" && !objects[id].movable) fail(objects[id].name+" is fixed in place.");
        let dir,anchor;
        if (op==="MOVE") {
          dir=peek();
          if (!["UP","DOWN","TOWARD","AWAY"].includes(dir)) fail("Choose UP, DOWN, TOWARD, or AWAY FROM.");
          i++; if (dir==="AWAY") need("FROM");
          if (["TOWARD","AWAY"].includes(dir)) anchor=ref();
          if(anchor===id)fail('A target cannot move toward or away from itself. Choose another target, or use UP to levitate yourself.');
        }
        const strength=take('WITH')?quantity(op==="EMIT"?"lm":"N",true).n:op==='EMIT'?80:objects[id].props.MASS*(op==='HOLD'?18:dir==='UP'?12:6);
        const duration=take('FOR')?quantity("s",true).n:op==='EMIT'?5:2;
        return {op,id,dir,anchor,strength,duration,reach:reach()};
      }
      fail("Unknown instruction " + op + ".",tokens[i-1]);
    }
    function list(vars,until) {
      const nodes=[]; separators();
      while (peek()!==until && peek()!=="<END>") {
        nodes.push(statement(vars));
        if (take("THEN")) { separators(); if ([until,"<END>"].includes(peek())) fail("Expected another instruction after THEN."); }
        else if (![until,"<END>","\n",";"].includes(peek())) fail("Separate instructions with a newline or THEN.");
        separators();
      }
      if (!nodes.length) fail("Enter at least one instruction.");
      return nodes;
    }
    separators(); let interval=0, span=0, body;
    if (take("EVERY")) {
      interval=quantity("s",true).n; need("FOR"); span=quantity("s",true).n;
      body=block(new Map()); separators(); need("<END>");
    } else body=list(new Map(),"<END>");
    const runs=interval ? Math.floor(span/interval+1e-10) : 1;
    const cost=(nodes,metric)=>nodes.reduce((sum,n)=>{
      if(n.op==="REPEAT") return sum+1*(metric==="steps")+n.count*cost(n.body,metric);
      if(n.op==="IF") return sum+1*(metric==="steps")+Math.max(cost(n.body,metric),cost(n.other,metric));
      return sum+(metric==="steps"?1:n.op==='WARD'?0:n.duration || 0);
    },0);
    if (runs<1 || runs>256 || runs*cost(body,"steps")>2048) throw Error("Use 1–256 runs and at most 2,048 executed steps.");
    if (interval && cost(body,"duration")>interval) throw Error("One run takes longer than the interval.");
    return {interval,span,runs,body};
  }
  const reserved=new Set(("SENSE MOVE HOLD TRANSFER EMIT PROJECT WARD FORCE WATER HEAT LIGHT AETHER MASS VOLUME TEMPERATURE BRIGHTNESS CAPACITY SPEED SELF TARGET OF FROM INTO AT TOWARD AWAY UP DOWN WITHIN WITH FOR UPTO EXACTLY EVERY REPEAT TIMES LET IF THEN ELSE AND OR NOT BELOW ABOVE EQUALS ATLEAST ATMOST TRUE FALSE").split(" "));
  const aethariWords = Object.freeze({
    keth: Object.freeze({
      id: "keth", family: "essence", spokenName: "Keth", glyphId: "keth",
      translation: "Force", description: "Kinetic energy and physical force",
      discovery: "bridge-inscription", requiresAttunement: true,
      operations: Object.freeze(["impulse"])
    }),
    torr: Object.freeze({
      id: "torr", family: "behaviour", spokenName: "Torr", glyphId: "torr",
      translation: "Push", description: "Repel an object from the caster",
      discovery: "bridge-inscription", requiresAttunement: true,
      operation: "impulse", direction: "away", origin: "caster",
      requiredProperties: Object.freeze(["movable", "mass", "transform"])
    }),
    tov: Object.freeze({
      id: "tov", family: "designation", spokenName: "Tov", glyphId: "tov",
      translation: "Selected object", description: "Use the object selected by aim",
      discovery: "bridge-inscription", requiresAttunement: true,
      selection: "aim", targetKind: "object"
    }),
    min: Object.freeze({id:"min",family:"modifier",spokenName:"Min",glyphId:"min",translation:"Lesser",description:"Reduce the magnitude of the preceding essence or grouped form",discovery:"maeron",requiresAttunement:true,multiplier:.5}),
    ghar: Object.freeze({id:"ghar",family:"modifier",spokenName:"Ghar",glyphId:"ghar",translation:"Greater",description:"Increase the magnitude of the preceding essence or grouped form",discovery:"maeron",requiresAttunement:true,multiplier:2}),
    luma: Object.freeze({id:"luma",family:"essence",spokenName:"Luma",glyphId:"luma",translation:"Light",description:"Illumination",discovery:"maeron",requiresAttunement:true,operations:Object.freeze(["illuminate"])}),
    orbis: Object.freeze({id:"orbis",family:"form",spokenName:"Orbis",glyphId:"orbis",translation:"Sphere",description:"A spherical manifestation",discovery:"maeron",requiresAttunement:true}),
    cyr: Object.freeze({id:'cyr',family:'form',spokenName:'Cyr',glyphId:'cyr',translation:'Ring',description:'A perimeter with a clear centre',discovery:'edric',requiresAttunement:true}),
    vael: Object.freeze({id:'vael',family:'essence',spokenName:'Vael',translation:'Fire',discovery:'edric',requiresAttunement:true,projectile:'HEAT',seeking:true}),
    nyr: Object.freeze({id:'nyr',family:'essence',spokenName:'Nyr',translation:'Water',discovery:'edric',requiresAttunement:true,projectile:'WATER',seeking:true}),
    draev: Object.freeze({id:'draev',family:'behaviour',spokenName:'Draev',translation:'Launch',discovery:'edric',requiresAttunement:true}),
    velis: Object.freeze({id:'velis',family:'behaviour',spokenName:'Velis',translation:'Restore',discovery:'edric',requiresAttunement:true}),
    kaer: Object.freeze({id:'kaer',family:'behaviour',spokenName:'Kaer',translation:'Bind',discovery:'elara',requiresAttunement:true}),
    sae: Object.freeze({id:'sae',family:'designation',spokenName:'Sae',translation:'Self',discovery:'elara',requiresAttunement:true}),
    aev: Object.freeze({id:'aev',family:'upkeep',spokenName:'Aev',translation:'Sustain',discovery:'elara',requiresAttunement:true}),
    roth: Object.freeze({id:'roth',family:'behaviour',spokenName:'Roth',translation:'Rotate',discovery:'anwen',requiresAttunement:true}),
    thren: Object.freeze({id:'thren',family:'behaviour',spokenName:'Thren',glyphId:'thren',translation:'Revolve',description:'Carry a working around its centre',discovery:'edric',requiresAttunement:true}),
    veyra: Object.freeze({id:'veyra',family:'essence',spokenName:'Veyra',translation:'Life',discovery:'gardener',requiresAttunement:true}),
    veyth: Object.freeze({id:'veyth',family:'behaviour',spokenName:'Veyth',translation:'Grow',discovery:'gardener',requiresAttunement:true}),
    kyren: Object.freeze({id:'kyren',family:'behaviour',spokenName:'Kyren',translation:'Seek',discovery:'maeron',requiresAttunement:true}),
    vanyr: Object.freeze({id:'vanyr',family:'essence',spokenName:'Vanyr',translation:'Steam',discovery:'forge-vane',requiresAttunement:true,projectile:'STEAM'}),
    aeris: Object.freeze({id:'aeris',family:'essence',spokenName:'Aeris',translation:'Air',discovery:'anwen',requiresAttunement:true,projectile:'AIR'}),
    dhor: Object.freeze({id:'dhor',family:'essence',spokenName:'Dhor',translation:'Earth',discovery:'edric',requiresAttunement:true,projectile:'EARTH'}),
    nyris: Object.freeze({id:'nyris',family:'essence',spokenName:'Nyris',translation:'Ice',discovery:'frost-trough',requiresAttunement:true,projectile:'ICE'}),
    voldhar: Object.freeze({id:'voldhar',family:'essence',spokenName:'Voldhar',translation:'Magma',discovery:'stone-mould',requiresAttunement:true,projectile:'MAGMA'})
  });

  // Aim may supply a property-qualified selection for an omitted designation.
  // The definition retains a target slot so execution can resolve it at cast time.
  function normalizeAethari(phrase, {aim, allowImpliedTarget = false} = {}) {
    const tokens = typeof phrase === "string" ? (phrase.match(/\([^()]*\)|\S+/g) ?? []) : phrase;
    const wordIds = [];let cursor=0;
    function fail(code, message, wordIndex = cursor) {
      throw Object.assign(new Error(message), {code, wordIndex});
    }
    function currentWord() {
      const token = tokens[cursor];
      const id = typeof token === "string" ? token.toLowerCase() : "";
      if (!Object.hasOwn(aethariWords, id)) fail("unknown-word", `Unknown Aethari word ${token}.`);
      return aethariWords[id];
    }
    function read(family, expected) {
      if (cursor === tokens.length) fail("missing-word", `Add ${expected}.`);
      const word = currentWord();
      if (word.family !== family) {
        fail("misplaced-word", `Expected ${expected} here. Move ${word.spokenName} to its ${word.family} slot.`);
      }
      wordIds.push(word.id);cursor++;
      return word;
    }
    function scale(ids,scope){
      const first=aethariWords[ids[0]];
      if(ids.length>2||ids.some(id=>id!==first?.id))fail('conflicting-magnitude','Use Min or Ghar at most twice in the same scope.');
      return {scope,multiplier:(first?.multiplier??1)**ids.length};
    }

    const essence = read("essence", "Keth (Force)");
    const modifiers=[];
    while(typeof tokens[cursor]==='string'&&aethariWords[tokens[cursor].toLowerCase()]?.family==='modifier'){
      const word=aethariWords[tokens[cursor].toLowerCase()];
      if(modifiers.length>=2||modifiers.length&&word.id!==modifiers[0])fail('conflicting-magnitude','Use Min or Ghar at most twice in the same scope.');
      modifiers.push(word.id);wordIds.push(word.id);cursor++;
    }
    const magnitude=scale(modifiers,'essence');
    const nextWord=tokens[cursor]?.toLowerCase?.();
    const ringGroup=nextWord?.match(/^\(([^()]+)\)$/)?.[1].trim().split(/\s+/);
    if(['cyr','thren'].includes(nextWord)||ringGroup?.at(-1)==='cyr'||essence.id==='vael'&&nextWord==='kaer'){
      if(essence.id!=='vael')fail('unsupported-form','The ring lesson currently supports Vael (Fire).');
      let formMagnitude=scale([],'form');
      const explicitForm=nextWord==='cyr'||ringGroup?.at(-1)==='cyr';
      if(ringGroup){
        const modifiers=ringGroup.slice(0,-1);
        if(!modifiers.length||modifiers.some(id=>aethariWords[id]?.family!=='modifier'))fail('invalid-form','Use Cyr, or group its modifier as (Ghar Cyr).');
        formMagnitude=scale(modifiers,'form');wordIds.push(...ringGroup);cursor++;
      }else if(explicitForm)read('form','Cyr (Ring)');
      let revolved=false,bound=false;
      for(let i=0;i<2&&cursor<tokens.length;i++){
        const id=currentWord().id;
        if(id==='thren'&&!revolved){read('behaviour','Thren (Revolve)');revolved=true;}
        else if(id==='kaer'&&!bound){
          read('behaviour','Kaer (Bind)');
          if(read('designation','Sae (Self)').id!=='sae')fail('incompatible-word','Bind this ring to Sae (Self).',cursor-1);
          bound=true;
        }else break;
      }
      if(!revolved)fail('missing-word','Add Thren (Revolve) to set the ring in motion.');
      const sustained=cursor<tokens.length&&currentWord().id==='aev';
      if(sustained){
        if(!bound)fail('incompatible-word','Add Kaer Sae before Aev to sustain a bound ring.');
        read('upkeep','Aev (Sustain)');
      }
      if(cursor<tokens.length)fail('incompatible-word','End the ring after its motion, anchor and upkeep.');
      return {schemaVersion:1,wordIds,inferredWordIds:explicitForm?[]:['cyr'],translation:bound?'Revolve a ring of fire that follows you.':'Revolve a ring of fire around your casting position.',
        form:{id:'cyr',magnitude:formMagnitude},anchor:bound?'self':'cast-point',recipient:null,filter:null,
        operations:[{id:'revolve',essenceId:'vael',resource:'HEAT',magnitude,sustained}],children:[]};
    }
    if(essence.projectile){
      const behaviour=read('behaviour',essence.id==='vael'?'Draev (Launch) or Velis (Restore)':'Draev (Launch)');
      const restore=essence.id==='vael'&&behaviour.id==='velis';
      if(!restore&&behaviour.id!=='draev')fail('incompatible-word',`Use Draev to launch ${essence.translation.toLowerCase()}.`,cursor-1);
      const designation=read('designation','Tov (Selected object)');
      if(designation.id!=='tov')fail('misplaced-word','End the working with Tov (Selected object).',cursor-1);
      const canSeek=!restore&&essence.seeking;
      const seek=canSeek&&cursor<tokens.length&&currentWord().id==='kyren';
      if(seek)read('behaviour','Kyren (Seek)');
      if(cursor<tokens.length)fail('misplaced-word',canSeek?'After the target, only Kyren (Seek) fits here.':'This working ends after the selected object.');
      const resource=essence.projectile;
      return {schemaVersion:1,wordIds,inferredWordIds:[],translation:restore?'Revive dormant embers.':`Launch a short${seek?' seeking':''} bolt of ${essence.translation.toLowerCase()}.`,recipient:{selection:'aim',kind:'object'},operations:[{id:restore?'revive-embers':'bolt',resource,magnitude,seek}],children:[]};
    }
    if(essence.id==='luma'){
      const group=typeof tokens[cursor]==='string'?tokens[cursor].match(/^\(([^()]+)\)$/)?.[1].trim().toLowerCase().split(/\s+/):null;
      let formMagnitude={scope:'form',multiplier:1};
      if(group){
        const form=group.at(-1),ids=group.slice(0,-1);
        if(form!=='orbis'||!ids.length||ids.some(id=>aethariWords[id]?.family!=='modifier'))fail('invalid-form','Use Orbis, or group its modifier as (Ghar Orbis).');
        formMagnitude=scale(ids,'form');wordIds.push(...ids,form);cursor++;
      }else read('form','Orbis (Sphere)');
      let sustained=false;
      if(cursor<tokens.length){
        if(currentWord().id!=='kaer')fail('misplaced-word','Use Kaer Sae to bind the sphere to yourself.');
        read('behaviour','Kaer (Bind)');
        if(read('designation','Sae (Self)').id!=='sae')fail('incompatible-word','Bind this light to Sae (Self).',cursor-1);
        if(cursor<tokens.length){read('upkeep','Aev (Sustain)');sustained=true;}
      }
      if(cursor<tokens.length)fail('misplaced-word','End the light working after its anchor and upkeep.');
      return {schemaVersion:1,wordIds,inferredWordIds:[],translation:'Create a sphere of light that follows you.',form:{id:'orbis',magnitude:formMagnitude},anchor:'self',recipient:null,filter:null,operations:[{id:'illuminate',essenceId:'luma',magnitude,sustained}],children:[]};
    }
    if(essence.id==='veyra'||nextWord==='roth'){
      const growth=essence.id==='veyra';
      const expected=growth?'veyth':'roth',action=read('behaviour',growth?'Veyth (Grow)':'Roth (Rotate)');
      if(action.id!==expected)fail('incompatible-word','Choose the matching behaviour for this essence.',cursor-1);
      if(read('designation','Tov (Selected object)').id!=='tov')fail('misplaced-word','Use Tov (Selected object).',cursor-1);
      if(cursor<tokens.length)fail('misplaced-word','End the working after the target.');
      return {schemaVersion:1,wordIds,inferredWordIds:[],translation:growth?'Encourage an eligible plant to grow.':'Set the selected shaft turning.',recipient:{selection:'aim',kind:'object'},operations:[{id:growth?'grow':'rotate',magnitude}],children:[]};
    }
    const behaviour = read("behaviour", "Torr (Push)");
    if (!essence.operations.includes(behaviour.operation)) {
      fail("incompatible-word", `${essence.spokenName} cannot supply ${behaviour.translation}.`, 1);
    }

    const eligibleAim = aim?.kind === aethariWords.tov.targetKind &&
      Array.isArray(aim.properties) && behaviour.requiredProperties.every(property => aim.properties.includes(property));
    const inferred = cursor === tokens.length && (eligibleAim || allowImpliedTarget);
    const designation = inferred ? aethariWords.tov : read("designation", "Tov (Selected object)");
    if (cursor < tokens.length) {
      const extra = currentWord();
      fail("misplaced-word", `Remove ${extra.spokenName} after the designation.`);
    }

    return {
      schemaVersion: 1,
      wordIds,
      inferredWordIds: inferred ? [designation.id] : [],
      translation: `${behaviour.translation} the ${designation.translation.toLowerCase()} ${behaviour.direction}.`,
      form: null,
      anchor: null,
      recipient: {
        selection: designation.selection,
        kind: designation.targetKind,
        requiredProperties: [...behaviour.requiredProperties]
      },
      filter: null,
      operations: [{
        id: behaviour.operation,
        essenceId: essence.id,
        magnitude,
        direction: behaviour.direction,
        origin: behaviour.origin
      }],
      children: []
    };
  }

  globalThis.SpellCompiler={compile,quick,quickActions,transferDefaults,properties,words:[...reserved],aethariWords,normalizeAethari};
})();
