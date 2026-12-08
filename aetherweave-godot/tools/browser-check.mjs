// Node 22+, Chromium with a separate temporary profile. Tests the shipped Web bundle.
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const project=fileURLToPath(new URL('../',import.meta.url));
const web=path.resolve(project,process.env.WEAVER_WEB_DIR||'builds/web');
const stamp=new Date().toISOString().replace(/[-:.]/g,'');
const evidence=path.resolve(project,process.env.WEAVER_EVIDENCE_DIR||`docs/evidence/goal-01/web/${stamp}-${process.pid}`);
const study=process.argv.includes('--study');
const renderMatrix=study?process.argv.find(arg=>arg.startsWith('--render-matrix='))?.slice('--render-matrix='.length).split(','):undefined;
const sporewisp=process.argv.includes('--sporewisp');
const showcase=process.argv.includes('--showcase')||sporewisp;
const counterplay=process.argv.includes('--counterplay');
const spar=process.argv.includes('--spar')||counterplay;
const emberhart=process.argv.includes('--emberhart');
const measureRoute=process.argv.includes('--measure-route');
const reducedRoute=measureRoute&&process.argv.includes('--reduced-effects');
const deviceScale=process.argv.includes('--1080p')?1.5:1;
const ringCraft=process.argv.includes('--ring-craft');
const lightCraft=process.argv.includes('--light-craft');
const preparedPicker=process.argv.includes('--prepared-picker');
const quickWeave=process.argv.includes('--quick-weave');
const wordTiles=process.argv.includes('--word-tiles');
const inputReview=process.argv.includes('--input-review');
const feedback=process.argv.includes('--feedback');
const combat=process.argv.includes('--combat')||feedback;
const checkpointRecovery=process.argv.includes('--checkpoint-recovery');
const checkpointStudy=checkpointRecovery||process.argv.includes('--checkpoint');
const checkpointNoStorage=checkpointStudy&&process.argv.includes('--no-save-storage');
const film=process.argv.includes('--record');
const approach=combat&&(process.argv.includes('--approach')||feedback);
const spellRelease=combat&&(process.argv.includes('--spell-release')||feedback);
const drainedCombat=combat&&process.argv.includes('--drained');
const reducedCombat=combat&&(drainedCombat||process.argv.includes('--reduced-effects'));
const renameTaught=process.argv.includes('--rename-taught');
const controlsOnly=process.argv.includes('--controls-only');
const screenshotsEnabled=!process.argv.includes('--no-screenshots');
const paletteCheck=process.argv.includes('--palette');
const atmosphere=process.argv.includes('--atmosphere');
const baselineBench=process.argv.includes('--benchmark-only');
if(measureRoute&&(!(sporewisp||counterplay||emberhart)||screenshotsEnabled||film)){
  throw Error('Use --measure-route with --sporewisp, --counterplay or --emberhart and --no-screenshots, with recording disabled');
}
const skinProfile=process.argv.find(arg=>arg.startsWith('--skin-profile='))?.slice('--skin-profile='.length);
if(skinProfile!==undefined&&(!['procedural','traveller','both'].includes(skinProfile)||
    !baselineBench||study||showcase||combat||process.argv.includes('--skinned'))){
  throw Error('Use --benchmark-only --skin-profile=procedural|traveller|both on Stillwater');
}
const bankVegetation=process.argv.includes('--bank-vegetation');
const integratedVegetation=process.argv.includes('--integrated-vegetation');
const sceneSwitch=process.argv.includes('--scene-switch');
const defaultWeaver=process.argv.includes('--default-weaver');
const brightDefault=process.argv.includes('--bright');
const regionCheck=process.argv.includes('--regions');
const defaultPreset=brightDefault?'Full Colour':'Living Ink';
const defaultSaturation=brightDefault?100:60;
const warmStudy=study&&process.argv.includes('--warm');
const traceGl=(study||measureRoute)&&process.argv.includes('--trace-gl');
const tracePrograms=measureRoute&&traceGl&&process.argv.includes('--trace-programs');
const profile=path.join(project,'.tools',`web-check-${stamp}-${process.pid}`);
const browserPath=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
await mkdir(profile,{recursive:true});await mkdir(evidence,{recursive:true});
const packSha256=createHash('sha256').update(await readFile(path.join(web,'index.pck'))).digest('hex').toUpperCase();
console.log('Web evidence:',evidence,'· PCK SHA-256:',packSha256);
const server=createServer(async(req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  if(name.includes('/')||name.includes('..')) {res.writeHead(404).end();return;}
  try {
    const data=await readFile(path.join(web,name));
    const type={'.wasm':'application/wasm','.js':'text/javascript','.html':'text/html','.png':'image/png'}[path.extname(name)]||'application/octet-stream';
    res.writeHead(200,{'Content-Type':type}).end(data);
  } catch {res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const chrome=spawn(browserPath,[
  '--headless=new','--enable-unsafe-swiftshader','--no-first-run','--disable-extensions','--remote-debugging-port=0','--disable-background-timer-throttling','--disable-renderer-backgrounding','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let socket;
runChecks: try {
  let port;
  for(let i=0;i<100&&!port;i++){try{port=(await readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0];}catch{await delay(200);}}
  if(!port)throw Error(path.basename(browserPath)+' did not open DevTools');
  const version=await(await fetch('http://localhost:'+port+'/json/version')).json();
  const browserInfo={browser:version.Browser,browserExecutable:path.basename(browserPath),userAgent:version['User-Agent']};
  const targets=await(await fetch('http://localhost:'+port+'/json/list')).json();
  socket=new WebSocket(targets.find(x=>x.type==='page').webSocketDebuggerUrl);
  await new Promise((ok,fail)=>{socket.onopen=ok;socket.onerror=fail});
  let id=0; const pending=new Map(), messages=[], errors=[], states=[], filmFrames=[];
  socket.onclose=()=>{
    for(const request of pending.values()){
      clearTimeout(request.timeout);
      request.reject(Error('Chrome closed during '+request.method));
    }
    pending.clear();
  };
  socket.onmessage=({data})=>{const m=JSON.parse(data);
    if(m.id){
      const request=pending.get(m.id);
      if(!request)return;
      pending.delete(m.id);
      clearTimeout(request.timeout);
      if(m.error)request.reject(Error(m.error.message));else request.resolve(m.result);
      return;
    }
    if(m.method==='Runtime.consoleAPICalled'){
      const msg=m.params.args.map(x=>x.value??x.description).join(' ');
      messages.push(msg);
      if(msg.includes('STILLWATER_READY')||msg.includes('STILLWATER_EFFECT_WARMUP')||msg.startsWith('AW02_')||msg==='WEAVER_VERTEX_SKIN'||m.params.type==='error')console.log(msg);
      if(msg.includes('WEAVER_STATE '))states.push(JSON.parse(msg.split('WEAVER_STATE ')[1]));
      if(m.params.type==='error'||msg.includes('SCRIPT ERROR'))errors.push(msg);
    }
    if(m.method==='Runtime.exceptionThrown')errors.push(JSON.stringify(m.params.exceptionDetails));
    if(m.method==='Page.screencastFrame'){
      filmFrames.push({time:m.params.metadata.timestamp,data:Buffer.from(m.params.data,'base64')});
      void call('Page.screencastFrameAck',{sessionId:m.params.sessionId}).catch(error=>errors.push(error.message));
    }
  };
  const call=(method,params={})=>new Promise((resolve,reject)=>{
    if(socket.readyState!==WebSocket.OPEN){
      reject(Error('Chrome is unavailable for '+method));
      return;
    }
    const requestId=++id;
    const timeout=setTimeout(()=>{
      pending.delete(requestId);
      reject(Error('Chrome did not answer '+method+' within 60 seconds'));
    },60000);
    pending.set(requestId,{method,timeout,resolve,reject});
    socket.send(JSON.stringify({method,params,id:requestId}));
  });
  const wait=async(predicate,why,ms=120000)=>{const end=Date.now()+ms;while(Date.now()<end){if(predicate())return;await delay(120);}throw Error(why+' '+JSON.stringify(messages.slice(-12)));};
  const key=async(key,code,num,type)=>call('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode:num,nativeVirtualKeyCode:num});
  const tap=async(k,c,n)=>{await key(k,c,n,'keyDown');await delay(55);await key(k,c,n,'keyUp');await delay(220)};
  const click=async(x=640,y=360)=>{for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mousePressed'?1:0,clickCount:1});await delay(250)};
  const replaceFocusedField=async value=>{
    await call('Input.dispatchKeyEvent',{type:'keyDown',key:'a',code:'KeyA',windowsVirtualKeyCode:65,modifiers:2});
    await call('Input.dispatchKeyEvent',{type:'keyUp',key:'a',code:'KeyA',windowsVirtualKeyCode:65,modifiers:2});
    for(const ch of value){
      const n=ch==='+'?187:ch.toUpperCase().charCodeAt(0);
      const code=ch==='+'?'Equal':ch===' '?'Space':'Key'+ch.toUpperCase();
      const modifiers=ch==='+'?8:0;
      await call('Input.dispatchKeyEvent',{type:'keyDown',key:ch,code,text:ch,windowsVirtualKeyCode:n,modifiers});
      await call('Input.dispatchKeyEvent',{type:'keyUp',key:ch,code,windowsVirtualKeyCode:n,modifiers:0});
    }
  };
  const tabBook=async steps=>{
    for(let i=0;i<steps;i++)await tap('Tab','Tab',9);
  };
  const editBook=async(name,phrase)=>{
    await tabBook(1);
    await replaceFocusedField(name);
    await tabBook(1);
    if(phrase!==undefined)await replaceFocusedField(phrase);
  };
  const saveBook=async()=>{
    await tabBook(1);
    await tap('Enter','Enter',13);
  };
  const toggleBookEffects=async()=>{
    await tabBook(6);
    await tap('Enter','Enter',13);
  };
  const screenshot=async name=>{
    if(!screenshotsEnabled)return;
    const r=await call('Page.captureScreenshot',{format:'png'});
    await writeFile(path.join(evidence,name+'.png'),Buffer.from(r.data,'base64'));
  };
  const state=async()=>{let count=states.length;await tap('F8','F8',119);await wait(()=>states.length>count,'No state snapshot',12000);return states.at(-1)};
  await call('Page.bringToFront');await call('Runtime.enable');await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:deviceScale,mobile:false});
  const js=async expression=>(await call('Runtime.evaluate',{expression,returnByValue:true})).result.value;
  const startRouteTiming=async()=>{
    if(!measureRoute)return;
    if(reducedRoute&&!(await state()).reduced_effects){
      throw Error('Reduced effects did not persist into the measured combat route');
    }
    await js(`(()=>{
      const sample=window.weaverRouteSample={active:true,frames:[],marks:[],peakJsHeapBytes:0};
      function frame(time){
        if(!sample.active)return;
        sample.frames.push(time);
        sample.peakJsHeapBytes=Math.max(sample.peakJsHeapBytes,performance.memory?.usedJSHeapSize??0);
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    })()`);
  };
  const markRoute=async label=>{
    if(measureRoute)await js('window.weaverRouteSample.marks.push([performance.now(),'+JSON.stringify(label)+'])');
  };
  const finishRouteTiming=async()=>{
    if(!measureRoute)return;
    const {frames,marks,buffer,renderer,peakJsHeapBytes}=await js(`(()=>{
      const sample=window.weaverRouteSample;
      sample.active=false;
      const gl=document.querySelector('canvas').getContext('webgl2');
      const debug=gl.getExtension('WEBGL_debug_renderer_info');
      return {...sample,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
        renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)};
    })()`);
    const intervals=frames.slice(1).map((end,index)=>({start:frames[index],ms:end-frames[index]}))
      .sort((a,b)=>a.ms-b.ms);
    if(buffer[0]!==1280*deviceScale||buffer[1]!==720*deviceScale||intervals.length<60){
      throw Error('Incomplete combat timing sample: '+JSON.stringify({buffer,renderer,intervals:intervals.length}));
    }
    const rank=p=>intervals[Math.ceil(intervals.length*p)-1].ms;
    const worst=intervals.slice(-5).reverse().map(({start,ms})=>({
      elapsedMs:start-frames[0],durationMs:ms,phase:marks.findLast(([time])=>time<=start)?.[1]??'opening'}));
    const glCalls=traceGl?await js('window.weaverGlCalls'):undefined;
    const slowGlCalls=glCalls?.filter(call=>call.at>=frames[0]&&call.at<=frames.at(-1)&&call.duration>=8)
      .sort((a,b)=>b.duration-a.duration).slice(0,12).map(call=>({...call,elapsedMs:call.at-frames[0]}));
    return {metric:'requestAnimationFrame callback intervals in milliseconds',effects:reducedRoute?'reduced':'default',buffer,renderer,
      samples:intervals.length,elapsedMs:frames.at(-1)-frames[0],p50:rank(.50),p95:rank(.95),p99:rank(.99),
      worstMs:intervals.at(-1).ms,worst,peakJsHeapBytes,slowGlCalls};
  };
  const waitPointer=async locked=>{
    const end=Date.now()+15000;
    do {
      if(await js(`window.weaverPointer?.locked===${locked}`))return;
      await delay(100);
    } while(Date.now()<end);
    throw Error('DOM pointer lock did not change to '+locked);
  };
  const capture=async()=>{
    await click();
    await waitPointer(true);
    return state();
  };
  const setRouteEffects=async()=>{
    if(!reducedRoute||(await state()).reduced_effects)return;
    await tap('g','KeyG',71);
    await waitPointer(false);
    await toggleBookEffects();
    const settings=await state();
    if(!settings.modal||!settings.reduced_effects||settings.reserve!==60){
      throw Error('Could not set reduced effects for the timing run');
    }
    await tap('g','KeyG',71);
  };
  if(study){
    await call('Page.addScriptToEvaluateOnNewDocument',{source:`{
      window.weaverDrawCount=0;
      const drawNames=['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'];
      for(const name of drawNames){
        const proto=WebGL2RenderingContext.prototype;
        const draw=proto[name];
        proto[name]=function(...args){window.weaverDrawCount++;return draw.apply(this,args);};
      }
    }`});
  }
  if(traceGl){
    await call('Page.addScriptToEvaluateOnNewDocument',{source:`{
      window.weaverGlCalls=[];
      const proto=WebGL2RenderingContext.prototype;
      const programs=new WeakMap();
      if(${tracePrograms}){
        const sources=new WeakMap();
        const shaderSource=proto.shaderSource;
        const attachShader=proto.attachShader;
        let nextProgram=1;
        proto.shaderSource=function(shader,source){
          sources.set(shader,source);
          return shaderSource.call(this,shader,source);
        };
        proto.attachShader=function(program,shader){
          if(!programs.has(program))programs.set(program,{id:nextProgram++,shaders:new Set()});
          programs.get(program).shaders.add(sources.get(shader));
          return attachShader.call(this,program,shader);
        };
      }
      const materialMarkers=['world_site','body_exposure','palette_swatch','hem_offset','joint_pose',
        'normal_strength','aether_glint','hatch_line','strands'];
      const shaderCalls=['compileShader','linkProgram','getShaderParameter','getProgramParameter','getUniformLocation'];
      const methods=[...shaderCalls,'bufferData','texImage2D','texStorage2D','getError','finish','readPixels','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'];
      for(const name of methods){
        const original=proto[name];
        proto[name]=function(...args){
          const at=performance.now();
          const result=original.apply(this,args);
          const duration=performance.now()-at;
          if(duration>=8||name==='compileShader'||name==='linkProgram'){
            const parameter=name==='getProgramParameter'||name==='getShaderParameter'?args[1]:undefined;
            const program=parameter===this.LINK_STATUS&&programs.get(args[0]);
            if(program&&!program.signature){
              program.signature={id:program.id,shaders:[...program.shaders].filter(Boolean).map(source=>({
                length:source.length,
                markers:materialMarkers.filter(marker=>source.includes(marker)),
                defines:[...new Set([...source.matchAll(/^#define ([A-Z][A-Z0-9_]+)\\b/gm)].map(match=>match[1])
                  .filter(define=>/LIGHT|SHADOW|DEPTH|INSTANC|NORMAL|ALPHA|VERTEX|SKIN/.test(define)))]
              }))};
            }
            window.weaverGlCalls.push({name,at,duration,parameter,program:program?program.signature:undefined});
          }
          return result;
        };
      }
    }`});
  }
  if(checkpointNoStorage){
    await call('Page.addScriptToEvaluateOnNewDocument',{source:`
      Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage disabled for checkpoint QA','SecurityError')}});
    `});
  }
  const start=Date.now();
  let query=showcase?'?showcase':study?(renderMatrix?'?study&render-study':'?study'):checkpointStudy?'?checkpoint-study':skinProfile?'?skin-profile='+skinProfile:'';
  if(study&&process.argv.includes('--engine-skin'))query+='&engine-skin';
  await call('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'+query});
  await wait(()=>messages.some(x=>x.includes('STILLWATER_READY')),'No game ready signal');
  if(process.argv.includes('--vertex-skin')&&!messages.includes('WEAVER_VERTEX_SKIN'))throw Error('Traveller vertex skin did not activate');
  const loadMs=Date.now()-start;
  await delay(900);if(!study&&!combat)await screenshot('web-clearing');
  if(film){
    await call('Page.startScreencast',{format:'jpeg',quality:88,maxWidth:1280,maxHeight:720,everyNthFrame:2});
  }
  await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:640,y:360});let captured=await capture();
  if(!captured.captured||captured.reserve!==60)throw Error('Capture-only first click failed: '+JSON.stringify({captured,messages:messages.slice(-12),dom:await call('Runtime.evaluate',{expression:'JSON.stringify([window.weaverPointer,document.hasFocus(),navigator.userActivation.hasBeenActive,[...document.querySelectorAll("canvas")].map(c=>c.id),document.pointerLockElement?.tagName,document.elementFromPoint(640,360)?.id])'})}));
  if(defaultWeaver&&!captured.skinned_weaver)throw Error('The skinned Weaver was missing from the normal launch');
  if(wordTiles){
    await tap('g','KeyG',71);
    await editBook('Tile Spark');
    await replaceFocusedField('');
    await tap('Backspace','Backspace',8);
    await tabBook(6);
    await tap('Enter','Enter',13); // Vael via keyboard.
    await tabBook(3);
    await tap('Enter','Enter',13); // Orbis changes the draft from the taught Firebolt.
    await screenshot('web-word-tiles-incomplete');
    await click(635,592); // Draev in the 1280 × 720 incomplete draft.
    await tabBook(6);
    await tap('Enter','Enter',13); // Tov, which scrolls into view on focus.
    await screenshot('web-word-tiles-valid');
    await click(432,410);
    const inscribed=await state();
    if(inscribed.modal||inscribed.equipped!=='Tile Spark'||inscribed.reserve!==60){
      throw Error('Tile-built working was not saved without casting: '+JSON.stringify(inscribed));
    }
    const readyCount=messages.filter(m=>m.startsWith('STILLWATER_READY ')).length;
    await call('Page.reload');
    await wait(()=>messages.filter(m=>m.startsWith('STILLWATER_READY ')).length>readyCount,'Word tile pack did not reload');
    const restored=await state();
    if(restored.equipped!=='Tile Spark'||errors.length){
      throw Error('Tile-built working did not reload: '+JSON.stringify({restored,errors}));
    }
    await writeFile(path.join(evidence,'web-word-tiles.json'),JSON.stringify({...browserInfo,packSha256,inscribed,restored,errors},null,2));
    console.log('Browser Grimoire word tiles passed keyboard selection, mouse insertion, inscription and reload');
    break runChecks;
  }
  if(inputReview){
    const distance=(a,b)=>Math.hypot(...a.map((value,i)=>value-b[i]));
    await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:795,y:411});
    const turned=await state();
    if(distance(captured.aim,turned.aim)<0.08)throw Error('Captured mouse motion did not turn the camera');
    await tap('Home','Home',36);
    const centered=await state();
    if(distance(captured.aim,centered.aim)>0.02)throw Error('Home did not recenter the camera');
    const {targetId}=await call('Target.createTarget',{url:'about:blank',background:true});
    try{
      await call('Target.activateTarget',{targetId});
      await waitPointer(false);
    }finally{
      await call('Target.closeTarget',{targetId});
      await call('Page.bringToFront');
    }
    const unfocused=await state();
    if(unfocused.captured||unfocused.reserve!==60)throw Error('Switching tabs left capture or spent Aether');
    await delay(1400);
    const returned=await capture();
    if(returned.reserve!==60||returned.bolts)throw Error('Recapture after switching tabs cast a spell');
    await tap('g','KeyG',71);
    await waitPointer(false);
    await toggleBookEffects();
    const reduced=await state();
    if(!reduced.modal||!reduced.reduced_effects||reduced.reserve!==60){
      throw Error('Reduced effects did not toggle safely by keyboard');
    }
    await screenshot('web-reduced-effects');
    await tap('Escape','Escape',27);
    await capture();
    await tap('c','KeyC',67);
    const dodged=await state();
    if(!dodged.captured||dodged.modal||!dodged.reduced_effects||dodged.presentation.dodge_distortion||
        distance(returned.position,dodged.position)<0.4||errors.length){
      throw Error('Reduced-effects dodge failed: '+JSON.stringify({dodged,errors}));
    }
    await writeFile(path.join(evidence,'web-input-review.json'),JSON.stringify({...browserInfo,packSha256,turned,centered,unfocused,returned,reduced,dodged,errors},null,2));
    console.log('Browser camera, recenter, tab focus loss, safe recapture and keyboard reduced-effects dodge passed');
    break runChecks;
  }
  const checkpointButton=async(index)=>{
    await tap('g','KeyG',71);
    for(let i=0;i<index;i++)await tap('Tab','Tab',9);
    await tap('Enter','Enter',13);
    return state();
  };
  const reloadCheckpoint=async()=>{
    const readyBefore=messages.filter(x=>x.includes('STILLWATER_READY')).length;
    await call('Page.reload');
    await wait(()=>messages.filter(x=>x.includes('STILLWATER_READY')).length>readyBefore,'Checkpoint study did not reload');
    return state();
  };
  let initialCheckpoint, checkpointWorking;
  if(checkpointStudy){
    const checkpointStart=checkpointNoStorage?'unavailable':'new';
    if(captured.checkpoint?.status!==checkpointStart)throw Error('Unexpected initial checkpoint state: '+JSON.stringify(captured));
    initialCheckpoint=await checkpointButton(7);
    if(checkpointNoStorage){
      if(initialCheckpoint.checkpoint?.status!=='unavailable'){
        throw Error('Unavailable storage was reported as writable: '+JSON.stringify(initialCheckpoint));
      }
      await screenshot('web-checkpoint-unavailable');
      await writeFile(path.join(evidence,'web-checkpoint-unavailable.json'),JSON.stringify({...browserInfo,packSha256,initialCheckpoint,errors},null,2));
      console.log('Checkpoint reported unavailable browser storage');
      break runChecks;
    }
    if(initialCheckpoint.checkpoint?.status!=='saved'||!initialCheckpoint.modal){
      await screenshot('web-checkpoint-controls');
      throw Error('Checkpoint save action did not complete: '+JSON.stringify(initialCheckpoint));
    }
    await tap('g','KeyG',71);
    captured=await capture();
    await tap('g','KeyG',71);
    await tap('Tab','Tab',9);await replaceFocusedField('Trail ember');
    await tap('Tab','Tab',9);await replaceFocusedField('Vael Ghar Draev Tov');
    await tap('Tab','Tab',9);await tap('Enter','Enter',13);
    checkpointWorking=await state();
    if(checkpointWorking.equipped!=='Trail ember'||checkpointWorking.modal){
      await screenshot('web-checkpoint-authoring');
      throw Error('Checkpoint study could not author and equip: '+JSON.stringify(checkpointWorking));
    }
    captured=await capture();
  }
  if(checkpointRecovery){
    const updated=await checkpointButton(7);
    if(updated.checkpoint.status!=='saved'||updated.equipped!=='Trail ember')throw Error('Could not create the second checkpoint');
    const beforeCorruption=await reloadCheckpoint();
    if(beforeCorruption.equipped!=='Trail ember'||beforeCorruption.checkpoint.status!=='loaded'){
      throw Error('Second checkpoint did not reach persistent storage');
    }
    // This profile belongs to the browser test. Leave the .bak entry intact.
    const fault=await js(`(()=>{
      const key='aetherweave.checkpoint:user://checkpoint_study/stillwater.json';
      const record=JSON.parse(localStorage.getItem(key));
      if(!record?.primary||!record.backup)return false;
      record.primary='{incomplete checkpoint';
      localStorage.setItem(key,JSON.stringify(record));
      return true;
    })()`);
    if(fault!==true)throw Error('Could not inject a corrupt primary in the isolated browser test');
    const recovered=await reloadCheckpoint();
    if(recovered.checkpoint.status!=='recovered'||recovered.equipped!==initialCheckpoint.equipped||
        recovered.checkpoint.character_id!==initialCheckpoint.checkpoint.character_id||errors.length){
      throw Error('The browser did not recover its previous checkpoint: '+JSON.stringify({recovered,errors}));
    }
    await screenshot('web-checkpoint-recovered');
    await writeFile(path.join(evidence,'web-checkpoint-recovery.json'),JSON.stringify({...browserInfo,packSha256,initialCheckpoint,beforeCorruption,recovered,errors},null,2));
    console.log('Browser recovered its backup after a corrupt primary');
    break runChecks;
  }
  let taughtRename;
  if(renameTaught){
    if(captured.equipped!=='Firebolt')throw Error('The fresh Stillwater save must start on Firebolt');
    await tap('g','KeyG',71);
    await editBook('Hearth spark');
    await saveBook();
    const renamed=await state();
    if(renamed.equipped!=='Hearth spark'||renamed.modal||renamed.reserve!==60){
      throw Error('The taught rename did not save and equip: '+JSON.stringify(renamed));
    }
    const readyBefore=messages.filter(x=>x.includes('STILLWATER_READY')).length;
    await call('Page.reload');
    await wait(()=>messages.filter(x=>x.includes('STILLWATER_READY')).length>readyBefore,'Renamed build did not reload');
    const restored=await state();
    if(restored.equipped!==renamed.equipped||restored.reserve!==60)throw Error('Reload discarded the taught rename');
    taughtRename={renamed,restored};
    captured=await capture();
  }
  if(process.argv.includes('--skinned')&&!captured.skinned_weaver){
    const skinStarted=performance.now();
    await tap('F1','F1',112);
    captured=await state();
    if(!captured.skinned_weaver||!captured.captured||captured.reserve!==60){
      throw Error('Skinned Weaver did not activate with pointer capture and reserve intact');
    }
    console.log('Skinned controls ready in',Math.round(performance.now()-skinStarted),'ms');
  }
  if(quickWeave){
    await js("window.weaveShiftEvents = []; for (const type of ['keydown','keyup']) addEventListener(type, e => { if (e.key === 'Shift') window.weaveShiftEvents.push([type, e.code, e.shiftKey, e.timeStamp]) }, true)");
    const shift=type=>call('Input.dispatchKeyEvent',{type,key:'Shift',code:'ShiftLeft',windowsVirtualKeyCode:16,nativeVirtualKeyCode:160,
      modifiers:type==='keyUp'?0:8,location:1});
    // Keep the tap timing within the game window without adding artificial delays.
    for(const type of ['rawKeyDown','keyUp','rawKeyDown','keyUp'])await shift(type);
    try {await waitPointer(false);}
    catch (error) {throw Error('Double-tap Shift left capture active: '+JSON.stringify(await js('window.weaveShiftEvents')), {cause:error});}
    const shiftOpened=await state();
    if(!shiftOpened.quick_weave)throw Error('Double-tap Shift did not open Quick Weave');
    await tap('Escape','Escape',27);
    const cancelled=await state();
    if(cancelled.modal||cancelled.equipped!==captured.equipped||cancelled.reserve!==60){
      throw Error('Cancelling Quick Weave changed field state');
    }
    await tap('v','KeyV',86);
    await screenshot('web-quick-weave-all');
    await click(414,287);
    const mousePreview=await state();
    if(!mousePreview.quick_weave||mousePreview.equipped!==captured.equipped||mousePreview.reserve!==60){
      throw Error('Selecting a Quick Weave result did not just preview it');
    }
    await click(408,533);
    const mouseReadied=await state();
    if(mouseReadied.modal||mouseReadied.equipped!=='Push'||mouseReadied.reserve!==60||mouseReadied.bolts){
      throw Error('Clicking Ready did not simply equip the selected result: '+JSON.stringify(mouseReadied));
    }
    await tap('v','KeyV',86);
    await replaceFocusedField('Wat');
    await screenshot('web-quick-weave-search');
    await tap('Tab','Tab',9);
    await tap('Enter','Enter',13);
    const selected=await state();
    if(selected.modal||selected.equipped!=='Waterbolt'||selected.reserve!==60||selected.bolts){
      throw Error('Quick Weave failed to equip a named spell without casting: '+JSON.stringify(selected));
    }
    await tap('v','KeyV',86);
    await replaceFocusedField('Firebolt + Greater + Min');
    await tap('Enter','Enter',13);
    const rejected=await state();
    if(!rejected.quick_weave||rejected.equipped!=='Waterbolt'||rejected.reserve!==60){
      throw Error('Invalid Quick Weave text escaped its editor: '+JSON.stringify(rejected));
    }
    await screenshot('web-quick-weave-invalid');
    await replaceFocusedField('Firebolt + Greater');
    await screenshot('web-quick-weave-draft');
    await tap('Enter','Enter',13);
    const readied=await state();
    if(readied.modal||readied.draft!=='Vael Ghar Draev Tov'||readied.reserve!==60||readied.bolts||readied.recent_drafts.length){
      throw Error('Quick Weave failed to ready the temporary variant: '+JSON.stringify(readied));
    }
    const recaptured=await capture();
    if(recaptured.reserve!==60||recaptured.bolts||recaptured.recent_drafts.length){
      throw Error('Recapturing after Quick Weave cast a working: '+JSON.stringify(recaptured));
    }
    await tap('Enter','Enter',13);
    await delay(420);
    const cast=await state();
    if(Math.abs(cast.reserve-54.96)>.05||cast.recent_drafts.join()!==readied.draft){
      throw Error('A successful Quick Weave cast did not charge once and appear in recents: '+JSON.stringify(cast));
    }
    await tap('1','Digit1',49);
    await tap('g','KeyG',71);
    await tap('Tab','Tab',9);
    await tap('Enter','Enter',13);
    await tap('ArrowDown','ArrowDown',40);
    await tap('Enter','Enter',13);
    await replaceFocusedField('Trail Spark');
    await screenshot('web-quick-weave-recent');
    await tap('Tab','Tab',9);
    await tap('Tab','Tab',9);
    await tap('Enter','Enter',13);
    const inscribed=await state();
    if(inscribed.modal||inscribed.equipped!=='Trail Spark'||inscribed.draft){
      throw Error('Naming the recent draft did not save it from the keyboard: '+JSON.stringify(inscribed));
    }
    const readyCount=messages.filter(m=>m.startsWith('STILLWATER_READY ')).length;
    await call('Page.reload');
    await wait(()=>messages.filter(m=>m.startsWith('STILLWATER_READY ')).length>readyCount,'Quick Weave pack did not reload');
    const restored=await state();
    if(restored.equipped!=='Trail Spark'||restored.draft||restored.recent_drafts.length||restored.reserve!==60||errors.length){
      throw Error('Reload did not distinguish a saved working from temporary data: '+JSON.stringify({restored,errors}));
    }
    await writeFile(path.join(evidence,'web-quick-weave.json'),JSON.stringify({...browserInfo,packSha256,shiftOpened,cancelled,mousePreview,mouseReadied,selected,rejected,readied,recaptured,cast,inscribed,restored,errors},null,2));
    console.log('Browser Quick Weave shortcuts, keyboard focus, spell extensions, casting, inscription and reload passed');
    break runChecks;
  }else if(preparedPicker){
    await tap('2','Digit2',50);
    await tap('k','KeyK',75);
    await waitPointer(false);
    const opened=await state();
    if(!opened.modal||opened.equipped!=='Firebolt'||opened.reserve!==60)throw Error('K did not open the prepared picker');
    await screenshot('web-prepared-picker');
    await tap('ArrowDown','ArrowDown',40);
    await tap('Escape','Escape',27);
    const cancelled=await state();
    if(cancelled.modal||cancelled.equipped!=='Firebolt'||cancelled.reserve!==60)throw Error('Escape changed the prepared working');
    await tap('k','KeyK',75);
    await tap('ArrowDown','ArrowDown',40);
    await tap('Enter','Enter',13);
    const equipped=await state();
    if(equipped.modal||equipped.equipped!=='Waterbolt'||equipped.reserve!==60||equipped.bolts!==0){
      throw Error('Picker confirmation did not simply equip Waterbolt: '+JSON.stringify(equipped));
    }
    await tap('k','KeyK',75);
    await tap('g','KeyG',71);
    const grimoire=await state();
    if(!grimoire.modal||grimoire.equipped!=='Waterbolt'||grimoire.reserve!==60)throw Error('G did not preserve the picker selection');
    await screenshot('web-grimoire-handoff');
    await tap('Escape','Escape',27);
    const recaptured=await capture();
    if(!recaptured.captured||recaptured.modal||recaptured.reserve!==60||recaptured.bolts!==0||errors.length){
      throw Error('Picker and Grimoire recapture unexpectedly cast: '+JSON.stringify({recaptured,errors}));
    }
    await writeFile(path.join(evidence,'web-prepared-picker.json'),JSON.stringify({...browserInfo,packSha256,opened,cancelled,equipped,grimoire,recaptured,errors},null,2));
    console.log('Browser prepared picker cancel, equip, Grimoire handoff and safe recapture passed');
    break runChecks;
  }else if(lightCraft){
    await tap('1','Digit1',49);
    await tap('g','KeyG',71);
    await waitPointer(false);
    await editBook('Trail Lantern','Luma Ghar (Ghar Orbis) Kaer Sae Aev');
    await screenshot('web-light-grimoire');
    await saveBook();
    const prepared=await state();
    if(prepared.modal||prepared.equipped!=='Trail Lantern'||prepared.reserve!==60||prepared.active_lights.length){
      throw Error('Saving Light should prepare it without spending reserve: '+JSON.stringify(prepared));
    }
    await capture();
    await tap('Enter','Enter',13);
    const lit=await state();
    const light=lit.active_lights[0];
    if(lit.active_lights.length!==1||!light||light.strength!==180||light.radius!==4.8||light.upkeep!==1.3||
        lit.reserve>54.8||lit.reserve<52||lit.presentation.lights!==1){
      throw Error('Light failed to cast with the quoted physical profile: '+JSON.stringify(lit));
    }
    await screenshot('web-bound-light');
    await key('d','KeyD',68,'keyDown');
    await delay(700);
    await key('d','KeyD',68,'keyUp');
    const moved=await state();
    const movedLight=moved.active_lights[0];
    if(!movedLight||moved.position[0]-lit.position[0]<1||
        Math.abs(movedLight.position[0]-moved.position[0]-.38)>.035||moved.reserve>=lit.reserve){
      throw Error('Light failed to follow the player or pay upkeep: '+JSON.stringify({lit,moved}));
    }
    await tap('Backspace','Backspace',8);
    const released=await state();
    if(released.active_lights.length||released.presentation.lights||errors.length){
      throw Error('Release left a live Light: '+JSON.stringify({released,errors}));
    }
    await tap('Enter','Enter',13);
    const beforeReload=await state();
    if(beforeReload.active_lights.length!==1)throw Error('Light did not recast after release');
    const readyBefore=messages.filter(m=>m.startsWith('STILLWATER_READY ')).length;
    await call('Page.reload');
    await wait(()=>messages.filter(m=>m.startsWith('STILLWATER_READY ')).length>readyBefore,'Light reload did not finish');
    await tap('1','Digit1',49);
    const restored=await state();
    if(restored.equipped!=='Trail Lantern'||restored.reserve!==60||restored.active_lights.length||errors.length){
      throw Error('Light slot and transient state did not reload correctly: '+JSON.stringify({restored,errors}));
    }
    await writeFile(path.join(evidence,'web-light-craft.json'),JSON.stringify({...browserInfo,packSha256,prepared,lit,moved,released,beforeReload,restored,errors},null,2));
    console.log('Browser authored Light, movement, upkeep, release and reload passed');
    break runChecks;
  }else if(ringCraft){
    if(captured.showcase||!captured.captured||!captured.skinned_weaver||captured.reserve!==60){
      throw Error('The normal Stillwater route did not open with a fresh skinned Weaver');
    }
    await tap('5','Digit5',53);
    await tap('Enter','Enter',13);
    await delay(540);
    const fire=await state();
    if(fire.rings!==1||fire.active_rings[0].essence!=='heat'||fire.reserve>=60){
      throw Error('The prepared bound Fire Ring failed: '+JSON.stringify(fire));
    }
    await screenshot('web-bound-fire-ring');
    await tap('Backspace','Backspace',8);
    if((await state()).rings!==0)throw Error('Fire Ring did not release');
    await tap('1','Digit1',49);
    await tap('g','KeyG',71);
    await waitPointer(false);
    await editBook('Rain orbit','Nyr Cyr Thren Kaer Sae Aev');
    await screenshot('web-water-ring-grimoire');
    await saveBook();
    const prepared=await state();
    if(prepared.modal||prepared.equipped!=='Rain orbit')throw Error('The Water Ring did not save and equip: '+JSON.stringify(prepared));
    await capture();
    await tap('Enter','Enter',13);
    await delay(530);
    const water=await state();
    if(water.rings!==1||water.active_rings[0].essence!=='water'||
        water.active_rings[0].radius!==fire.active_rings[0].radius||water.reserve>=prepared.reserve){
      throw Error('The authored Water Ring did not use the same bound geometry: '+JSON.stringify(water));
    }
    await screenshot('web-bound-water-ring');
    await key('d','KeyD',68,'keyDown');
    await delay(620);
    await key('d','KeyD',68,'keyUp');
    const moved=await state();
    const center=moved.active_rings[0]?.center;
    if(!center||moved.position[0]-water.position[0]<1||Math.abs(center[0]-moved.position[0])>0.02||
        moved.reserve>=water.reserve){
      throw Error('The Water Ring did not follow or pay upkeep: '+JSON.stringify({water,moved}));
    }
    await tap('5','Digit5',53);
    await tap('Enter','Enter',13);
    const concurrent=await state();
    if(concurrent.active_rings.map(ring=>ring.essence).sort().join()!=='heat,water'){
      throw Error('Fire and Water should coexist: '+JSON.stringify(concurrent));
    }
    await tap('Backspace','Backspace',8);
    const released=await state();
    if(released.rings!==0||errors.length)throw Error('Release left bound rings active: '+JSON.stringify({released,errors}));
    const readyBefore=messages.filter(m=>m.startsWith('STILLWATER_READY ')).length;
    await call('Page.reload');
    await wait(()=>messages.filter(m=>m.startsWith('STILLWATER_READY ')).length>readyBefore,'Authored ring reload did not finish');
    await tap('1','Digit1',49);
    const restored=await state();
    if(restored.equipped!=='Rain orbit'||restored.reserve!==60||restored.rings!==0||errors.length){
      throw Error('The authored slot did not reload cleanly: '+JSON.stringify({restored,errors}));
    }
    await writeFile(path.join(evidence,'web-ring-craft.json'),JSON.stringify({...browserInfo,packSha256,fire,prepared,water,moved,concurrent,released,restored,errors},null,2));
    console.log('Browser Fire and authored Water Rings, moving anchor, upkeep, shared release, and reload passed');
    break runChecks;
  }else if(emberhart){
    const transition=async(keyName,code,keyNumber)=>{
      const count=messages.filter(m=>m.startsWith('STILLWATER_READY ')).length;
      await tap(keyName,code,keyNumber);
      await wait(()=>messages.filter(m=>m.startsWith('STILLWATER_READY ')).length>count,'Emberhart route scene transition failed');
      return state();
    };
    const fieldEntry=await transition('F6','F6',117);
    if(!fieldEntry.showcase||fieldEntry.emberhart?.result)throw Error('Weavers Field did not open');
    const trial=await transition('F4','F4',115);
    if(trial.emberhart?.result!=='ready'||trial.captured)throw Error('The trial did not wait for pointer capture');
    await setRouteEffects();
    await startRouteTiming();
    await markRoute('capture and charge tell');
    let charge=await capture();
    const tellDeadline=Date.now()+7000;
    while((charge.emberhart.state!==2||charge.emberhart.attack!==0)&&Date.now()<tellDeadline)charge=await state();
    if(charge.emberhart.state!==2||charge.emberhart.attack!==0||charge.health!==100||charge.reserve!==60){
      throw Error('The opening charge tell did not appear after capture: '+JSON.stringify(charge));
    }
    await key('w','KeyW',87,'keyDown');
    await delay(380);
    await key('w','KeyW',87,'keyUp');
    await key('d','KeyD',68,'keyDown');
    await tap('c','KeyC',67);
    await key('d','KeyD',68,'keyUp');
    await markRoute('dodge and charge recovery');
    const dodgeStart=await state();
    const recoveryDeadline=Date.now()+9000;
    let dodged=dodgeStart;
    while(dodged.emberhart.state!==5&&Date.now()<recoveryDeadline)dodged=await state();
    if(Math.abs(dodged.position[0]-charge.position[0])<1.0||dodged.health!==100||dodged.emberhart.state!==5){
      throw Error('Lateral dodge did not leave the charge lane safely: '+JSON.stringify({charge,dodged}));
    }
    await markRoute('retreat and retry');
    await screenshot('web-emberhart-recovery');
    await tap('f','KeyF',70);
    const retreated=await state();
    if(retreated.emberhart.result!=='retreated'||retreated.emberhart.patches||retreated.bolts||retreated.rings){
      throw Error('Retreat left trial attacks active: '+JSON.stringify(retreated));
    }
    await tap('f','KeyF',70);
    const retry=await state();
    if(retry.emberhart.result!=='active'||retry.emberhart.health!==112||retry.health!==100||retry.reserve!==60){
      throw Error('Trial retry did not restore combat state: '+JSON.stringify(retry));
    }
    const timing=await finishRouteTiming();
    const fieldReturn=await transition('F6','F6',117);
    if(!fieldReturn.showcase||fieldReturn.emberhart?.result||errors.length){
      throw Error('Trial return did not restore the standard field: '+JSON.stringify({fieldReturn,errors}));
    }
    await writeFile(path.join(evidence,'web-emberhart.json'),JSON.stringify({...browserInfo,packSha256,trial,charge,dodged,retreated,retry,fieldReturn,timing,errors},null,2));
    console.log('Browser Emberhart entry, charge dodge, recovery, retreat and retry passed');
  }else if(spar){
    await tap('F6','F6',117);
    await wait(()=>messages.filter(m=>m.startsWith('STILLWATER_READY ')).length>=2,'Weavers Field did not open');
    await setRouteEffects();
    await capture();
    await tap('F7','F7',118);
    const opened=await state();
    if(!opened.showcase||opened.spar!=='active'||opened.rival_reserve!==45||opened.reserve!==60){
      throw Error('Friendly spar did not start correctly: '+JSON.stringify(opened));
    }
    if(counterplay){
      await startRouteTiming();
      let lastX=640,lastY=360;
      await markRoute('projectile and first ward');
      let warded=opened;
      const attempts=[];
      for(let shot=0;warded.rival.wards===0&&warded.spar==='active'&&shot<10;shot++){
        const [x,y]=warded.rival.screen;
        lastX+=Math.max(-150,Math.min(150,Math.round((x-640)*.8)));
        lastY+=Math.max(-165,Math.min(165,Math.round((y-360)*1.3)));
        await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:lastX,y:lastY});
        await tap('Enter','Enter',13);
        const deadline=Date.now()+1500;
        do warded=await state();
        while(!warded.rival.wards&&warded.spar==='active'&&Date.now()<deadline);
        attempts.push(warded);
      }
      if(warded.rival.wards!==1||warded.rival_reserve>38.5||warded.reserve>=60||warded.rival.health===0){
        throw Error('The rival did not answer a real projectile with its own ward: '+JSON.stringify(attempts));
      }
      await markRoute('retreat and rematch');
      await screenshot('web-rival-ward');
      await tap('f','KeyF',70);
      const retreated=await state();
      if(retreated.spar!=='retreated'||retreated.walls!==0||retreated.bolts!==0||retreated.health!==100){
        throw Error('Leaving the duel retained active effects: '+JSON.stringify(retreated));
      }
      await tap('f','KeyF',70);
      const rematch=await state();
      if(rematch.spar!=='active'||rematch.rival_reserve!==45||rematch.reserve!==60||errors.length){
        throw Error('The rematch failed to restore both casters: '+JSON.stringify({rematch,errors}));
      }
      const timing=await finishRouteTiming();
      await tap('F7','F7',118);
      const field=await state();
      if(field.spar!=='')throw Error('F7 did not restore the field: '+JSON.stringify(field));
      await writeFile(path.join(evidence,'web-counterplay.json'),JSON.stringify({...browserInfo,packSha256,opened,attempts,warded,retreated,rematch,field,timing,errors},null,2));
      console.log('Browser Fireball, rival ward, spar retreat and rematch passed');
      break runChecks;
    }
    let rival=opened, windup;
    const rivalDeadline=Date.now()+16000;
    while(rival.rival_reserve>=45&&Date.now()<rivalDeadline){
      rival=await state();
      if(rival.rival_windup&&!windup){windup=rival;await screenshot('web-spar-windup');}
    }
    if(!windup||rival.rival_reserve>=45||rival.reserve!==60){
      throw Error('The rival did not telegraph and spend its separate reserve: '+JSON.stringify({windup,rival}));
    }
    await tap('f','KeyF',70);
    const retreated=await state();
    if(retreated.spar!=='retreated'||retreated.health!==100||retreated.bolts!==0||retreated.rings!==0){
      throw Error('Retreat left the spar active: '+JSON.stringify(retreated));
    }
    await screenshot('web-spar-retreat');
    await tap('f','KeyF',70);
    const rematch=await state();
    if(rematch.spar!=='active'||rematch.rival_reserve!==45||rematch.reserve!==60||errors.length){
      throw Error('Rematch did not reset both casters: '+JSON.stringify({rematch,errors}));
    }
    await tap('F7','F7',118);
    const field=await state();
    if(field.spar!=='')throw Error('F7 did not return to the usual field: '+JSON.stringify(field));
    await writeFile(path.join(evidence,'web-spar.json'),JSON.stringify({...browserInfo,packSha256,opened,windup,rival,retreated,rematch,field,errors},null,2));
    console.log('Browser friendly spar entry, rival cast, retreat and rematch passed');
  }else if(sceneSwitch){
    const switchScene=async expected=>{
      const readyBefore=messages.filter(m=>m.startsWith('STILLWATER_READY ')).length;
      await tap('F6','F6',117);
      await wait(()=>messages.filter(m=>m.startsWith('STILLWATER_READY ')).length>readyBefore,'F6 did not load the other scene');
      const next=await state();
      if(next.showcase!==expected||next.captured||next.health!==100||next.reserve!==60||(defaultWeaver&&!next.skinned_weaver)){
        throw Error('F6 scene state is incorrect: '+JSON.stringify(next));
      }
      return next;
    };
    const field=await switchScene(true);
    if(field.equipped!=='Fireball')throw Error('Weavers\' Field loadout is missing');
    const stillwater=await switchScene(false);
    if(stillwater.palette_preset!==defaultPreset||stillwater.world_saturation!==defaultSaturation||errors.length){
      throw Error('Stillwater review settings did not survive the round trip: '+JSON.stringify({stillwater,errors}));
    }
    await writeFile(path.join(evidence,'web-scene-switch.json'),JSON.stringify({ ...browserInfo,packSha256,field,stillwater,errors },null,2));
    console.log('Browser F6 round trip passed');
  }else if(atmosphere||baselineBench||regionCheck){
    if(atmosphere){
      await wait(()=>messages.includes('LIVING_INK_STUDY_READY'),'No Living Ink study startup');
      for(const [num, label, marker] of [
        [114,'woodland','1 true'], [116,'woodland-off','1 false'], [115,'twilight','2 true'], [113,'daylight','0 true']
      ]){
        const fn='F'+(num-111);
        await tap(fn,fn,num);
        await wait(()=>messages.includes('LIVING_INK_ATMOSPHERE '+marker),'Atmosphere control failed');
        await screenshot('web-'+label);
      }
    }
    const regions=[];
    if(regionCheck){
      for(const name of ['forest','water','volcanic','gravity','eldritch','stillwater']){
        await tap('b','KeyB',66);
        await wait(()=>messages.includes('STILLWATER_REGION '+name),'Regional colour did not select '+name);
        const saturation=name==='eldritch'?0:100;
        let scene=await state();
        const deadline=Date.now()+12000;
        while(scene.presented_saturation!==saturation&&Date.now()<deadline){
          await delay(350);
          scene=await state();
        }
        if(scene.world_saturation!==100||scene.presented_saturation!==saturation||
            scene.equipped!==captured.equipped||scene.health!==captured.health||scene.reserve!==captured.reserve){
          throw Error('Regional colour changed unexpected state: '+JSON.stringify({name,scene}));
        }
        regions.push({name,saturation:scene.presented_saturation});
      }
    }
    let bank;
    if(bankVegetation||integratedVegetation){
      await tap('F7','F7',118);
      await wait(()=>messages.some(x=>x.startsWith('LIVING_INK_BANK false ')),'Bank comparison did not switch off');
      const before=await state();
      await screenshot('web-bank-before');
      await tap('F7','F7',118);
      await wait(()=>messages.some(x=>x.startsWith('LIVING_INK_BANK true ')),'Bank comparison did not switch on');
      const after=await state();
      const coverChange=after.vegetation.ground_cover.allocated-before.vegetation.ground_cover.allocated;
      if((integratedVegetation?coverChange!==0:coverChange<=0)||
          after.vegetation.canopy_cover.allocated!==before.vegetation.canopy_cover.allocated||
          after.health!==before.health||after.reserve!==before.reserve){
        throw Error('Bank comparison changed unexpected state: '+JSON.stringify({before,after}));
      }
      await screenshot('web-bank-after');
      bank={before:before.vegetation,after:after.vegetation};
    }
    await key('w','KeyW',87,'keyDown');
    await delay(340);
    await key('w','KeyW',87,'keyUp');
    const moved=await state();
    if(Math.hypot(moved.position[0]-captured.position[0],moved.position[2]-captured.position[2])<0.15){
      throw Error('The atmosphere study did not respond to movement');
    }
    await tap('F9','F9',120);
    await wait(()=>messages.some(x=>x.includes('WEAVER_BENCH ')),'Atmosphere benchmark did not finish');
    const bench=JSON.parse(messages.find(x=>x.includes('WEAVER_BENCH ')).split('WEAVER_BENCH ')[1]);
    let display;
    if(skinProfile){
      display=await js(`(()=>{
        const gl=document.querySelector('canvas').getContext('webgl2');
        const debug=gl.getExtension('WEBGL_debug_renderer_info');
        return {buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
          renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)};
      })()`);
      const activation=bench.skin_activation;
      if(activation?.profile!==skinProfile||activation.traveller!==(skinProfile!=='procedural')||
          activation.keeper!==(skinProfile==='both')||!(bench.walk_metres>=0.15)||
          bench.accepted_casts?.length!==3||!bench.accepted_casts.every(Boolean)||
          display?.buffer?.join('x')!=='1280x720'){
        throw Error('Actor profile route did not match: '+JSON.stringify({bench,display}));
      }
    }
    const report={...browserInfo,packSha256,loadMs,captured,moved,bench,display,bank,regions,errors};
    await writeFile(path.join(evidence,atmosphere?'web-atmosphere.json':'web-benchmark.json'),JSON.stringify(report,null,2));
    console.log(JSON.stringify(report));
    if(errors.length)process.exitCode=1;
  }else if(sporewisp){
    if(!captured.showcase||!captured.skinned_weaver||captured.sporewisp?.health!==36){
      throw Error('The ordinary Weavers Field route did not open with Sporewisp');
    }
    await setRouteEffects();
    if(reducedRoute&&!(await state()).captured)await capture();
    await startRouteTiming();
    let lastX=640,lastY=360;
    const aim=async ([x,y])=>{
      lastX+=Math.max(-150,Math.min(150,Math.round((x-640)*.8)));
      lastY+=Math.max(-165,Math.min(165,Math.round((y-360)*1.3)));
      await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:lastX,y:lastY});
    };
    const walk=async milliseconds=>{
      await key('w','KeyW',87,'keyDown');
      await delay(milliseconds);
      await key('w','KeyW',87,'keyUp');
      return state();
    };
    const cast=async screen=>{
      await aim(screen);
      await tap('Enter','Enter',13);
      await delay(320);
      return state();
    };
    await markRoute('Hollowfang approach and combat');
    let wolf=await walk(1280);
    for(let shot=0;wolf.enemy_health>0&&shot<16;shot++)wolf=await cast(wolf.enemy_screen);
    if(wolf.enemy_health>0||wolf.health<=0||wolf.rival_active){
      throw Error('The opening Hollowfang did not advance to Sporewisp: '+JSON.stringify(wolf));
    }
    await tap('Home','Home',36);
    await markRoute('Sporewisp approach and dodge');
    let tell=wolf;
    for(let stride=0;tell.sporewisp.state!==2&&stride<10;stride++)tell=await walk(550);
    if(tell.sporewisp.state!==2||tell.health<=0)throw Error('Sporewisp never reached a visible windup: '+JSON.stringify(tell));
    await key('a','KeyA',65,'keyDown');
    await tap('c','KeyC',67);
    await key('a','KeyA',65,'keyUp');
    let dodged=await state();
    const shotDeadline=Date.now()+9000;
    while((dodged.sporewisp.reserve===tell.sporewisp.reserve||dodged.bolts)&&Date.now()<shotDeadline) dodged=await state();
    if(dodged.position[0]>tell.position[0]-1||dodged.health!==tell.health||dodged.sporewisp.reserve>=tell.sporewisp.reserve){
      throw Error('Sporewisp shot did not miss a real sideways dodge: '+JSON.stringify({tell,dodged}));
    }
    await screenshot('web-sporewisp-dodge');
    await markRoute('Sporewisp victory and rival entry');
    let victory=await walk(1150);
    for(let shot=0;victory.sporewisp.health>0&&shot<18;shot++)victory=await cast(victory.sporewisp.screen);
    if(victory.sporewisp.health>0||!victory.rival_active||victory.health<=0||errors.length){
      throw Error('Ordinary field did not advance to the rival after Sporewisp: '+JSON.stringify({victory,errors}));
    }
    const timing=await finishRouteTiming();
    await writeFile(path.join(evidence,'web-sporewisp.json'),JSON.stringify({...browserInfo,packSha256,captured,wolf,tell,dodged,victory,timing,errors},null,2));
    console.log('Browser ordinary field approach, Hollowfang victory, Sporewisp dodge and victory, and rival entry passed');
  }else if(showcase){
    if(!captured.showcase||captured.equipped!=='Fireball')throw Error('Showcase entry did not equip Fireball');
    let jumped;
    if(process.argv.includes('--field-physics')){
      await key(' ','Space',32,'keyDown');
      await delay(100);
      await key(' ','Space',32,'keyUp');
      jumped=await state();
      if(jumped.position[1]-captured.position[1]<0.2)throw Error('Space did not lift the player: '+JSON.stringify(jumped));
      await delay(900);
      await tap('7','Digit7',55);
      const disc=await state();
      if(disc.equipped!=='Fire Disc')throw Error('Slot 7 did not equip Fire Disc');
    }
    await key('d','KeyD',68,'keyDown');
    await delay(100);
    await key('c','KeyC',67,'keyDown');
    await delay(95);
    await key('c','KeyC',67,'keyUp');
    await key('d','KeyD',68,'keyUp');
    const dodged=await state();
    const expected=['Fireball','Water Slash','Fire Circle','Water Wall','Force Push','Ice Spear'];
    const slots=[];
    for(const [index,name] of expected.entries()){
      await tap(String(index+1),`Digit${index+1}`,49+index);
      const sample=await state();
      if(sample.equipped!==name)throw Error(`Showcase slot ${index+1} expected ${name}, found ${sample.equipped}`);
      slots.push(sample.equipped);
    }
    await tap('4','Digit4',52);
    await tap('Enter','Enter',13);
    const ward=await state();
    if(ward.walls!==1||ward.reserve>=60)throw Error('Water Wall did not activate: '+JSON.stringify(ward));
    await screenshot('web-water-wall');
    await writeFile(path.join(evidence,'web-showcase.json'),JSON.stringify({...browserInfo,packSha256,slots,captured,jumped,ward,dodged,errors},null,2));
    if(Math.abs(dodged.position[0]-captured.position[0])<1.1)throw Error('Showcase lateral dodge did not displace the player: '+JSON.stringify(dodged));
    if(errors.length)throw Error('Showcase console errors: '+JSON.stringify(errors));
    console.log('Browser showcase passed',slots.join(', '));
    process.exitCode=0;
  } else
  if(study){
    const begin=()=>js(`(()=>{
        const trace=window.weaverTrace={frames:[],actions:[],draws:[]};
        let lastDraw=window.weaverDrawCount;
        requestAnimationFrame(function frame(t){
          if(!trace.done){
            const totalDraws=window.weaverDrawCount;
            if(trace.frames.length)trace.draws.push(totalDraws-lastDraw);
            lastDraw=totalDraws;
            trace.frames.push(t);requestAnimationFrame(frame);
          }
        });
      })()`);
    const end=async()=>{
      const {frames,actions,draws}=await js('window.weaverTrace.done=true;window.weaverTrace');
      const intervals=frames.slice(1).map((end,i)=>({start:frames[i],end,ms:end-frames[i]}));
      const sorted=intervals.map(frame=>frame.ms).sort((a,b)=>a-b);
      if(!sorted.length)throw Error('No animation frame intervals were sampled');
      const q=p=>sorted[Math.ceil(sorted.length*p)-1];
      const drawSamples=draws.filter(count=>count>0).sort((a,b)=>a-b);
      return {
        samples:sorted.length,median:q(.5),p95:q(.95),p99:q(.99),max:sorted.at(-1),
        fps:sorted.length*1000/(frames.at(-1)-frames[0]),
        over50:intervals.filter(frame=>frame.ms>=50).length,
        drawCalls:{samples:drawSamples.length,median:drawSamples[Math.ceil(drawSamples.length*.5)-1],p95:drawSamples[Math.ceil(drawSamples.length*.95)-1]},
        intervals,actions,
      };
    };
    const mark=(name,phase)=>js(`window.weaverTrace.actions.push({name:${JSON.stringify(name)},phase:${JSON.stringify(phase)},at:performance.now()})`);
    const action=async(name,dispatch)=>{
      await mark(name,'dispatch');
      await dispatch();
      await mark(name,'returned');
    };
    const measure=async(pass,passCapture,passLoadMs,renderSettings)=>{
      await delay(1500);await begin();await delay(renderSettings?4000:6000);const idle=await end();
      await begin();await delay(400);
      await action('walk start',()=>key('w','KeyW',87,'keyDown'));await delay(550);
      await action('turn right',()=>call('Input.dispatchMouseEvent',{type:'mouseMoved',x:870,y:372}));
      await delay(300);await action('walk stop',()=>key('w','KeyW',87,'keyUp'));
      await action('select Waterbolt',()=>tap('3','Digit3',51));
      await action('cast Waterbolt',()=>tap('Enter','Enter',13));
      await action('strafe start',()=>key('a','KeyA',65,'keyDown'));await delay(420);
      await action('strafe stop',()=>key('a','KeyA',65,'keyUp'));
      await action('turn back',()=>call('Input.dispatchMouseEvent',{type:'mouseMoved',x:680,y:360}));
      await action('select Firebolt',()=>tap('2','Digit2',50));
      await action('cast Firebolt',()=>tap('Enter','Enter',13));
      await delay(2600);
      const moving=await end();
      const finish=await state();
      const display=await js(`(()=>{
        const canvas=document.querySelector('canvas');
        const gl=canvas.getContext('webgl2');
        const ext=gl.getExtension('WEBGL_debug_renderer_info');
        return {viewport:[innerWidth,innerHeight],buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
          pixelRatio:devicePixelRatio,gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null};
      })()`);
      const glCalls=traceGl?await js('window.weaverGlCalls'):undefined;
      const readiness=messages.filter(message=>message.startsWith('STILLWATER_')).slice(-2);
      const travelMetres=Math.hypot(passCapture.position[0]-finish.position[0],passCapture.position[2]-finish.position[2]);
      const report={pass,...browserInfo,packSha256,...display,loadMs:passLoadMs,readiness,captured:passCapture,finish,idle,moving,errors,glCalls,renderSettings,travelMetres,
        travellerVertexSkin:messages.includes('WEAVER_VERTEX_SKIN')};
      const file=renderSettings?'web-render-'+pass+'.json':(pass==='cold'?'web-study.json':'web-study-warm.json');
      await writeFile(path.join(evidence,file),JSON.stringify(report,null,2));
      const summary=({intervals,actions,...rest})=>rest;
      console.log(JSON.stringify({pass,...display,loadMs:passLoadMs,idle:summary(idle),moving:summary(moving),errors}));
      if(display.buffer.join()!=='1280,720'||!passCapture.captured||passCapture.reserve!==60||travelMetres<1||
        Math.abs(passCapture.aim[0]-finish.aim[0])<.01||finish.reserve>=60||errors.length){
        throw Error('Reference route failed');
      }
    };
    if(renderMatrix){
      for(const [index,profile] of renderMatrix.entries()){
        const before=messages.filter(line=>line.startsWith('WEAVER_RENDER_STUDY ')).length;
        await js(`window.weaverRenderStudy(${JSON.stringify(profile)})`);
        await wait(()=>messages.filter(line=>line.startsWith('WEAVER_RENDER_STUDY ')).length>before,'Render profile did not apply');
        const settings=JSON.parse(messages.filter(line=>line.startsWith('WEAVER_RENDER_STUDY ')).at(-1).slice('WEAVER_RENDER_STUDY '.length));
        if(settings.profile!==profile)throw Error('Render profile did not match '+profile);
        await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:640,y:360});
        const start=await state();
        await screenshot('web-render-'+(index+1)+'-'+profile);
        await measure((index+1)+'-'+profile,start,loadMs,settings);
      }
      break runChecks;
    }
    await measure('cold',captured,loadMs);
    if(warmStudy){
      const readyCount=messages.filter(x=>x.includes('STILLWATER_READY')).length;
      const reloadStart=Date.now();
      await call('Page.reload');
      await wait(()=>messages.filter(x=>x.includes('STILLWATER_READY')).length>readyCount,'Warm reload did not reach scene-ready');
      const reloadMs=Date.now()-reloadStart;
      await delay(900);
      await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:640,y:360});
      await measure('warm-reload',await capture(),reloadMs);
    }
  }else if(combat){
    if(drainedCombat){
      for(const region of ['forest','water','volcanic','gravity','eldritch']){
        await tap('b','KeyB',66);
        await wait(()=>messages.includes('STILLWATER_REGION '+region),'Regional colour did not select '+region);
      }
      await delay(1400);
    }
    if(reducedCombat){
      await tap('g','KeyG',71);
      await toggleBookEffects();
      const settings=await state();
      if(!settings.modal||!settings.reduced_effects||(drainedCombat&&settings.presented_saturation!==0)){
        throw Error('Reduced combat settings did not apply: '+JSON.stringify(settings));
      }
      await tap('g','KeyG',71);
      captured=await capture();
      if(!captured.captured||captured.reserve!==60)throw Error('Reduced combat could not recapture safely');
    }
    let observation=captured, lastX=640,lastY=360;const trace=[];
    let movement;
    if(feedback){
      await js(`(()=>{
        const trail=window.feedbackFrames={frames:[],casts:[],done:false};
        requestAnimationFrame(function frame(time){
          trail.frames.push(time);
          if(!trail.done)requestAnimationFrame(frame);
        });
      })()`);
    }
    if(approach){
      await key('w','KeyW',87,'keyDown');
      await delay(1060);
      await key('w','KeyW',87,'keyUp');
      const approached=await state();
      if(captured.position[2]-approached.position[2]<1.5)throw Error('Walk did not approach the arch');
      await key('d','KeyD',68,'keyDown');
      await key('c','KeyC',67,'keyDown');
      await delay(60);
      await key('c','KeyC',67,'keyUp');
      await key('d','KeyD',68,'keyUp');
      await delay(320);
      const dodged=await state();
      if(Math.abs(dodged.position[0]-approached.position[0])<1.1)throw Error('Dodge did not displace the player');
      if(feedback&&reducedCombat&&dodged.presentation?.dodge_distortion!==false)throw Error('Reduced dodge added screen distortion');
      movement={captured,approached,dodged};
      observation=dodged;
    }
    for(let i=0;i<26&&observation.enemy_health>0;i++){
      const [tx,ty]=observation.enemy_screen;
      lastX+=Math.max(-150,Math.min(150,Math.round((tx-640)*.8)));
      lastY+=Math.max(-165,Math.min(165,Math.round((ty-360)*1.3)));
      await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:lastX,y:lastY});
      if(feedback)await js('window.feedbackFrames.casts.push(performance.now())');
      await tap('Enter','Enter',13);await delay(340);observation=await state();trace.push(observation);
    }
    let feedbackTiming;
    if(feedback){
      const data=await js('window.feedbackFrames.done=true;window.feedbackFrames');
      const intervals=data.frames.slice(1).map((end,index)=>({start:data.frames[index],end,ms:end-data.frames[index]}));
      const sorted=intervals.map(frame=>frame.ms).sort((a,b)=>a-b);
      const rank=p=>sorted[Math.ceil(sorted.length*p)-1];
      const firstCastFrames=intervals.filter(frame=>frame.end>=data.casts[0]&&frame.start<data.casts[0]+750);
      const display=await js(`(()=>{
        const gl=document.querySelector('canvas').getContext('webgl2');
        const debug=gl.getExtension('WEBGL_debug_renderer_info');
        return {buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
          gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)};
      })()`);
      if(display.buffer.join()!=='1280,720'||!sorted.length||!firstCastFrames.length){
        throw Error('The combat timing sample was incomplete');
      }
      feedbackTiming={...display,samples:sorted.length,median:rank(.5),p95:rank(.95),p99:rank(.99),
        max:sorted.at(-1),firstCastMax:Math.max(...firstCastFrames.map(frame=>frame.ms)),...data};
    }
    await screenshot('web-encounter');
    if(film){
      await tap('5','Digit5',53);await click();await delay(2200);
      await key('a','KeyA',65,'keyDown');await delay(850);await key('a','KeyA',65,'keyUp');
      await tap('g','KeyG',71);await delay(1200);await tap('Escape','Escape',27);
      await call('Page.stopScreencast');
      if(filmFrames.length<8)throw Error('Insufficient browser recording frames');
      const output=path.join(evidence,'stillwater-gameplay.webm');
      const encoder=spawn(process.env.FFMPEG_PATH||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-r','15','-c:v','mjpeg','-i','pipe:0','-c:v','libvpx','-b:v','2800k','-pix_fmt','yuv420p',output],{windowsHide:true,stdio:['pipe','ignore','inherit']});
      encoder.stdin.on('error',()=>{}); const exited=new Promise((ok,fail)=>{encoder.on('error',fail);encoder.on('exit',code=>code===0?ok():fail(Error('Video encoding exit '+code)));});
      let cursor=0;
      for(let t=filmFrames[0].time;t<=filmFrames.at(-1).time;t+=1/15){
        while(cursor+1<filmFrames.length&&filmFrames[cursor+1].time<=t)cursor++;
        if(!encoder.stdin.write(filmFrames[cursor].data))await new Promise(resolve=>encoder.stdin.once('drain',resolve));
      }
      encoder.stdin.end();await exited;
      console.log('Recorded',filmFrames.length,'actual browser frames, duration',(filmFrames.at(-1).time-filmFrames[0].time).toFixed(2));
      await waitPointer(false);
      await delay(1400);
      await capture();
    }
    if(observation.enemy_health>0||errors.length)throw Error('Assisted aim did not defeat beast: '+JSON.stringify(observation));
    if(checkpointStudy){
      if(observation.checkpoint.crowns!==1||observation.checkpoint.reward_count!==1||!observation.checkpoint.defeated){
        throw Error('The victory did not grant one durable reward: '+JSON.stringify(observation));
      }
      await delay(450);
      await tap('5','Digit5',53);await click();
      const sustained=await state();
      if(sustained.rings!==1)throw Error('Expected a transient ring before the second checkpoint');
      await tap('2','Digit2',50);
      const saved=await checkpointButton(7);
      if(saved.checkpoint.status!=='saved'||saved.rings!==1||saved.equipped!==checkpointWorking.equipped){
        throw Error('Victory checkpoint save failed: '+JSON.stringify(saved));
      }
      await screenshot('web-checkpoint-saved');
      await tap('Tab','Tab',9);await tap('Enter','Enter',13);
      const loaded=await state();
      const checkRestored=sample=>{
        if(sample.checkpoint?.status!=='loaded'||sample.checkpoint.character_id!==initialCheckpoint.checkpoint.character_id||
            sample.checkpoint.crowns!==1||sample.checkpoint.reward_count!==1||sample.enemy_health!==0||
            sample.equipped!==saved.equipped||sample.rings!==0||sample.bolts!==0){
          throw Error('Checkpoint reload changed durable state or retained transients: '+JSON.stringify(sample));
        }
      };
      checkRestored(loaded);
      const restored=await reloadCheckpoint();
      checkRestored(restored);
      await screenshot('web-checkpoint-restored');
      await writeFile(path.join(evidence,'web-checkpoint.json'),JSON.stringify({...browserInfo,packSha256,initialCheckpoint,checkpointWorking,trace,sustained,saved,loaded,restored,errors},null,2));
      if(errors.length)throw Error('Checkpoint browser errors: '+JSON.stringify(errors));
      console.log('Checkpoint saved, loaded and restored after browser reload');
      break runChecks;
    }
    let release;
    if(spellRelease){
      await delay(450);
      await tap('5','Digit5',53);await click();
      const sustained=await state();
      if(sustained.rings!==1)throw Error('Ember Crown did not sustain after combat: '+JSON.stringify(sustained));
      await screenshot('web-crown');
      await tap('Backspace','Backspace',8);
      const released=await state();
      await delay(750);
      const settled=await state();
      if(released.rings!==0||settled.rings!==0||settled.reserve<released.reserve){
        throw Error('Releasing Ember Crown did not stop upkeep: '+JSON.stringify({released,settled}));
      }
      release={sustained,released,settled};
    }
    await tap('g','KeyG',71);
    await tabBook(5);
    await tap('Enter','Enter',13);
    const retried=await state();
    if(feedback){
      const limit=reducedCombat?48:180;
      const observations=[captured,movement?.dodged,...trace,release?.sustained,release?.settled,retried];
      if(observations.some(sample=>sample&&(!sample.presentation||sample.presentation.particles>limit||
          sample.presentation.lights>3||sample.presentation.accents>14||sample.presentation.audio>6||
          (reducedCombat&&(sample.presentation.dodge_distortion||sample.presentation.impact_fold))))){
        throw Error('A feedback observation violated its presentation limits');
      }
      if(retried.presentation.particles!==0||retried.presentation.accents!==0||retried.presentation.audio!==0){
        throw Error('Combat retry left presentation work active');
      }
    }
    await writeFile(path.join(evidence,'web-encounter.json'),JSON.stringify({...browserInfo,packSha256,taughtRename,movement,trace,release,retried,errors,feedbackTiming},null,2));
    if(retried.enemy_health!==captured.enemy_health||retried.health!==captured.health||
      retried.reserve!==60||retried.rings!==0||retried.bolts!==0||retried.captured||retried.modal){
      throw Error('Retry did not restore the encounter: '+JSON.stringify(retried));
    }
    console.log('Browser encounter won',trace.length);
  }else{
  await tap('Escape','Escape',27);
  await waitPointer(false);
  const released=await state();
  if(released.captured||released.reserve!==60)throw Error('Escape did not safely release capture');
  // Chromium temporarily suppresses new pointer locks after its Escape gesture.
  await delay(1300);
  const recaptured=await capture();
  if(!recaptured.captured||recaptured.reserve!==60)throw Error('Re-entry click did not safely recapture');
  await key('w','KeyW',87,'keyDown');await delay(640);await key('w','KeyW',87,'keyUp');
  const moved=await state();
  if(Math.abs(moved.position[2]-captured.position[2])<0.1)throw Error('Movement did not change position');
  await tap('5','Digit5',53);await click();const cast=await state();
  if(cast.rings!==1||cast.reserve>=60)throw Error('Bound ring cast failed '+JSON.stringify(cast));
  await screenshot('web-crown');
  await tap('Backspace','Backspace',8);
  const ringReleased=await state();
  if(ringReleased.rings!==0)throw Error('Backspace did not release the bound working');
  await tap('g','KeyG',71);await screenshot('web-grimoire');
  await editBook('Rain needle','Nyr Ghar Draev Tov');
  await saveBook();
  const authored=await state();
  if(authored.modal||authored.equipped!=='Rain needle'){
    await screenshot('web-grimoire-authoring-failure');
    throw Error('Grimoire authoring failed '+JSON.stringify(authored));
  }
  const beforeAuthoredCast=await capture();
  // The field resumes regeneration after the modal closes.
  if(!beforeAuthoredCast.captured||beforeAuthoredCast.reserve<authored.reserve-.01){
    throw Error('Re-entry click did not safely capture '+JSON.stringify({authored,beforeAuthoredCast}));
  }
  await click();
  let authoredCast=await state();
  const castDeadline=Date.now()+3500;
  while(authoredCast.reserve>=beforeAuthoredCast.reserve-1&&Date.now()<castDeadline){
    authoredCast=await state();
  }
  if(authoredCast.reserve>=beforeAuthoredCast.reserve-1){
    await screenshot('web-authored-cast-failure');
    throw Error('Authored working did not spend on cast: '+JSON.stringify({beforeAuthoredCast,authoredCast}));
  }
  const readyBefore=messages.filter(x=>x.includes('STILLWATER_READY')).length;
  await call('Page.reload');
  await wait(()=>messages.filter(x=>x.includes('STILLWATER_READY')).length>readyBefore,'Reload did not restore scene');
  const restored=await state();
  if(restored.equipped!==authored.equipped)throw Error('Browser storage failed to restore authored slot');
  let palette;
  if(paletteCheck){
    await tap('p','KeyP',80);
    const opened=await state();
    if(!opened.modal||opened.captured||opened.palette_preset!==defaultPreset||opened.world_saturation!==defaultSaturation){
      throw Error('Palette inspector did not open at the experimental default: '+JSON.stringify(opened));
    }
    await tap('Enter','Enter',13);
    await tap(brightDefault?'ArrowUp':'ArrowDown',brightDefault?'ArrowUp':'ArrowDown',brightDefault?38:40);
    await tap('Enter','Enter',13);
    if(brightDefault){
      const comparison=await state();
      if(comparison.palette_preset!=='Living Ink'||comparison.world_saturation!==60){
        throw Error('Living Ink comparison was not selected: '+JSON.stringify(comparison));
      }
      await tap('Enter','Enter',13);
      await tap('ArrowDown','ArrowDown',40);
      await tap('Enter','Enter',13);
    }
    const full=await state();
    if(full.palette_preset!=='Full Colour'||full.world_saturation!==100){
      throw Error('Full Colour was not selected: '+JSON.stringify(full));
    }
    await tap('Tab','Tab',9);
    await tap('ArrowLeft','ArrowLeft',37);
    const adjusted=await state();
    if(adjusted.world_saturation!==99||adjusted.reserve!==opened.reserve||adjusted.equipped!==opened.equipped){
      throw Error('Slider did not change saturation independently of gameplay: '+JSON.stringify(adjusted));
    }
    await screenshot('web-palette-inspector');
    await tap('Tab','Tab',9);
    await tap(' ','Space',32);
    await delay(3300);
    await screenshot('web-palette-drained');
    await tap(' ','Space',32);
    await delay(3300);
    await screenshot('web-palette-restored');
    await tap('Escape','Escape',27);
    const closed=await state();
    if(closed.modal||closed.captured||closed.world_saturation!==99){
      throw Error('Palette inspector did not safely close: '+JSON.stringify(closed));
    }
    palette={opened,full,adjusted,closed};
  }
  let bench;
  if(!controlsOnly){
    await capture();
    await tap('F9','F9',120);
    await wait(()=>messages.some(x=>x.includes('WEAVER_BENCH ')),'Benchmark did not finish',120000);
    bench=JSON.parse(messages.find(x=>x.includes('WEAVER_BENCH ')).split('WEAVER_BENCH ')[1]);
  }
  const report={...browserInfo,packSha256,loadMs,bench,captured,released,recaptured,moved,cast,ringReleased,authored,authoredCast,restored,palette,errors,messages};
  await writeFile(path.join(evidence,'web-check.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({browser:version.Browser,loadMs,bench,errors}));
  if(errors.length)process.exitCode=1;
  }
} finally {socket?.close();chrome.kill();server.closeAllConnections();server.close();}

