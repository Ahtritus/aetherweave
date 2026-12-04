const {chromium}=require('C:/Users/sutir/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Users/sutir/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']});
 const errors=[];
 try{
 for(const mode of (process.argv[2]==='town'?[]:['painted','manga'])){
  const p=await browser.newPage({viewport:{width:1280,height:720}});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.route('**/village/road.mjs',async r=>{
   const response=await r.fetch();let s=await response.text();
   s=s.replace(' renderer.shadowMap.enabled', ' renderer.shadowMap.enabled');
   s+=`
    renderer.info.autoReset=false;const samples=[];
    const originalRender=presentation.render;presentation.render=(...args)=>{renderer.info.reset();const t=performance.now();originalRender(...args);samples.push({ms:performance.now()-t,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles});if(samples.length>120)samples.shift();};
    window.inspectRoad={read:()=>({player:{x:player.x,z:player.z},calls:samples.at(-1)?.calls,triangles:samples.at(-1)?.triangles,cpuRender:samples.reduce((n,s)=>n+s.ms,0)/samples.length,mana:player.props.AETHER,bridge:progress.bridge}),author:async()=>{
     const {know}=await import('./adventure.mjs');know(progress,'KETH','TORR','TOV');const id=saveRecipe(progress,'Fold the Road','Keth Torr Tov',field.objects);
     Object.assign(player,{x:-1.8,z:4.75});
     cast(prepare({id},'beam'));
     cancelAnimationFrame(frameId);const now=performance.now();lastFrame=now-25;for(let i=0;i<4;i++){frame(now+i*25);cancelAnimationFrame(frameId);}
     window.resumeProbe=()=>{lastFrame=performance.now();frameId=requestAnimationFrame(frame);};
    }};
   `;await r.fulfill({response,body:s});
  });
  await p.goto('http://127.0.0.1:8128/?art='+mode+'&profile');
  await p.locator('#ageNext').waitFor({timeout:120000});
  await p.screenshot({path:__dirname+'/'+mode+'-prologue.jpg',quality:91});
  for(let i=0;i<4;i++)await p.locator('#ageNext').click();
  await p.waitForTimeout(6500);console.log(mode,'profile',await p.locator('#renderProfile').textContent());await p.screenshot({path:__dirname+'/'+mode+'-road.jpg',quality:93});
  console.log(mode,'road',await p.evaluate(()=>inspectRoad.read()));
  await p.evaluate(()=>inspectRoad.author());await p.waitForTimeout(30);
  await p.screenshot({path:__dirname+'/'+mode+'-push.jpg',quality:93});
  await p.evaluate(()=>window.resumeProbe());await p.waitForTimeout(650);console.log(mode,'after Push',await p.evaluate(()=>inspectRoad.read()));
  await p.close();
 }
 for(const mode of (process.argv[2]==='town'?['manga']:['painted','manga'])){
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.route('**/village/run-session.mjs',async r=>{
  const response=await r.fetch();let s=await response.text();
  s=s.replace("return {publicRun:true,progress:newProgress(7,'book-one')};","const progress=newProgress(7,'book-one');progress.checkpoint='town';progress.flags.ageOpeningSeen=true;return {publicRun:true,progress};");
  await r.fulfill({response,body:s});
 });
 await p.route('**/village/game.mjs',async r=>{
  const response=await r.fetch();
  const hook="\nwindow.inspectTown={enterInn(){const b=buildings.find(b=>b.id==='inn');Object.assign(player,{x:b.x,z:b.z+b.d/2-.35});},room(){return interiors.current?.b.id}};";
  await r.fulfill({response,body:await response.text()+hook});
 });
 await p.goto('http://127.0.0.1:8128/?art='+mode+'&profile');await p.locator('#loading').waitFor({state:'hidden',timeout:120000});await p.waitForTimeout(7000);await p.setViewportSize({width:1281,height:720});await p.waitForTimeout(100);await p.setViewportSize({width:1280,height:720});await p.waitForTimeout(6500);console.log(mode,'town profile',await p.locator('#renderProfile').textContent());
 await p.screenshot({path:__dirname+'/'+mode+'-town.jpg',quality:93});
 console.log(mode,'town loaded',await p.locator('#objectiveTitle').textContent());
 await p.evaluate(()=>inspectTown.enterInn());await p.waitForTimeout(2000);
 console.log(mode,'doorway room',await p.evaluate(()=>inspectTown.room()));
 await p.screenshot({path:__dirname+'/'+mode+'-inn.jpg',quality:93});
 await p.close();
 }
 if(errors.length)throw Error([...new Set(errors)].join('\n'));
 console.log('browser checks passed',browser.version());
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
