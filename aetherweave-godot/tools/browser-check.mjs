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
const showcase=process.argv.includes('--showcase');
const combat=process.argv.includes('--combat');
const film=process.argv.includes('--record');
const approach=combat&&process.argv.includes('--approach');
const controlsOnly=process.argv.includes('--controls-only');
const screenshotsEnabled=!process.argv.includes('--no-screenshots');
const paletteCheck=process.argv.includes('--palette');
const atmosphere=process.argv.includes('--atmosphere');
const baselineBench=process.argv.includes('--benchmark-only');
const bankVegetation=process.argv.includes('--bank-vegetation');
const integratedVegetation=process.argv.includes('--integrated-vegetation');
const sceneSwitch=process.argv.includes('--scene-switch');
const brightDefault=process.argv.includes('--bright');
const regionCheck=process.argv.includes('--regions');
const defaultPreset=brightDefault?'Full Colour':'Living Ink';
const defaultSaturation=brightDefault?100:60;
const warmStudy=study&&process.argv.includes('--warm');
const traceGl=study&&process.argv.includes('--trace-gl');
const profile=path.join(project,'.tools','web-check-'+process.pid);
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
try {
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
      if(msg.includes('STILLWATER_READY')||msg.includes('STILLWATER_EFFECT_WARMUP')||m.params.type==='error')console.log(msg);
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
  const screenshot=async name=>{
    if(!screenshotsEnabled)return;
    const r=await call('Page.captureScreenshot',{format:'png'});
    await writeFile(path.join(evidence,name+'.png'),Buffer.from(r.data,'base64'));
  };
  const state=async()=>{let count=states.length;await tap('F8','F8',119);await wait(()=>states.length>count,'No state snapshot',12000);return states.at(-1)};
  await call('Page.bringToFront');await call('Runtime.enable');await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
  const js=async expression=>(await call('Runtime.evaluate',{expression,returnByValue:true})).result.value;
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
            window.weaverGlCalls.push({name,at,duration,parameter});
          }
          return result;
        };
      }
    }`});
  }
  const start=Date.now();
  await call('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'+(showcase?'?showcase':study?'?study':'')});
  await wait(()=>messages.some(x=>x.includes('STILLWATER_READY')),'No game ready signal');
  const loadMs=Date.now()-start;
  await delay(900);if(!study&&!combat)await screenshot('web-clearing');
  if(film){
    await call('Page.startScreencast',{format:'jpeg',quality:88,maxWidth:1280,maxHeight:720,everyNthFrame:2});
  }
  await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:640,y:360});let captured=await capture();
  if(!captured.captured||captured.reserve!==60)throw Error('Capture-only first click failed: '+JSON.stringify({captured,messages:messages.slice(-12),dom:await call('Runtime.evaluate',{expression:'JSON.stringify([window.weaverPointer,document.hasFocus(),navigator.userActivation.hasBeenActive,[...document.querySelectorAll("canvas")].map(c=>c.id),document.pointerLockElement?.tagName,document.elementFromPoint(640,360)?.id])'})}));
  if(process.argv.includes('--skinned')){
    const skinStarted=performance.now();
    await tap('F1','F1',112);
    captured=await state();
    if(!captured.skinned_weaver||!captured.captured||captured.reserve!==60){
      throw Error('Skinned Weaver did not activate with pointer capture and reserve intact');
    }
    console.log('Skinned controls ready in',Math.round(performance.now()-skinStarted),'ms');
  }
  if(sceneSwitch){
    const switchScene=async expected=>{
      const readyBefore=messages.filter(m=>m.startsWith('STILLWATER_READY ')).length;
      await tap('F6','F6',117);
      await wait(()=>messages.filter(m=>m.startsWith('STILLWATER_READY ')).length>readyBefore,'F6 did not load the other scene');
      const next=await state();
      if(next.showcase!==expected||next.captured||next.health!==100||next.reserve!==60){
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
    const report={...browserInfo,packSha256,loadMs,captured,moved,bench,bank,regions,errors};
    await writeFile(path.join(evidence,atmosphere?'web-atmosphere.json':'web-benchmark.json'),JSON.stringify(report,null,2));
    console.log(JSON.stringify(report));
    if(errors.length)process.exitCode=1;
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
    const measure=async(pass,passCapture,passLoadMs)=>{
      await delay(1500);await begin();await delay(6000);const idle=await end();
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
      const report={pass,...browserInfo,packSha256,...display,loadMs:passLoadMs,readiness,captured:passCapture,finish,idle,moving,errors,glCalls};
      await writeFile(path.join(evidence,pass==='cold'?'web-study.json':'web-study-warm.json'),JSON.stringify(report,null,2));
      const summary=({intervals,actions,...rest})=>rest;
      console.log(JSON.stringify({pass,...display,loadMs:passLoadMs,idle:summary(idle),moving:summary(moving),errors}));
      if(display.buffer.join()!=='1280,720'||!passCapture.captured||passCapture.reserve!==60||
        Math.abs(passCapture.aim[0]-finish.aim[0])<.01||finish.reserve>=60||errors.length){
        throw Error('Reference route failed');
      }
    };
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
    let observation=captured, lastX=640,lastY=360;const trace=[];
    let movement;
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
      movement={captured,approached,dodged};
      observation=dodged;
    }
    for(let i=0;i<26&&observation.enemy_health>0;i++){
      const [tx,ty]=observation.enemy_screen;
      lastX+=Math.max(-150,Math.min(150,Math.round((tx-640)*.8)));
      lastY+=Math.max(-165,Math.min(165,Math.round((ty-360)*1.3)));
      await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:lastX,y:lastY});
      await tap('Enter','Enter',13);await delay(340);observation=await state();trace.push(observation);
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
    }
    if(observation.enemy_health>0||errors.length)throw Error('Assisted aim did not defeat beast: '+JSON.stringify(observation));
    await tap('g','KeyG',71);
    await click(728,530);
    const retried=await state();
    await writeFile(path.join(evidence,'web-encounter.json'),JSON.stringify({...browserInfo,packSha256,movement,trace,retried,errors},null,2));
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
  const replace=async(x,y,value)=>{
    await click(x,y);
    await call('Input.dispatchKeyEvent',{type:'keyDown',key:'a',code:'KeyA',windowsVirtualKeyCode:65,modifiers:2});
    await call('Input.dispatchKeyEvent',{type:'keyUp',key:'a',code:'KeyA',windowsVirtualKeyCode:65,modifiers:2});
    for(const ch of value){
      const n=ch.toUpperCase().charCodeAt(0), code=ch===' '?'Space':'Key'+ch.toUpperCase();
      await call('Input.dispatchKeyEvent',{type:'keyDown',key:ch,code,text:ch,windowsVirtualKeyCode:n});
      await call('Input.dispatchKeyEvent',{type:'keyUp',key:ch,code,windowsVirtualKeyCode:n});
    }
  };
  await replace(530,295,'Rain needle');
  await replace(530,362,'Nyr Ghar Draev Tov');
  await click(432,527);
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
  const authoredCast=await state();
  if(authoredCast.reserve>=beforeAuthoredCast.reserve-1)throw Error('Authored working did not spend on cast');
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

