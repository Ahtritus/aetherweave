const {chromium}=require('C:/Users/sutir/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Users/sutir/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.route('**/village/manga.mjs',async r=>{
  const response=await r.fetch(),s=await response.text();
  await r.fulfill({response,body:s.replace('renderer.render(scene,follow.camera);',`
   renderer.render(scene,follow.camera);
   window.study={heading:follow.heading,pos:avatar.position.toArray(),shots:field.shots.length,
    impacts:field.impacts.map(e=>({resource:e.resource,age:field.time-e.start})),time:field.time};
  `)});
 });
 await p.goto('http://127.0.0.1:8128/manga.html');
 await p.waitForFunction(()=>window.study?.time>.5,null,{timeout:120000});
 const before=await p.evaluate(()=>study.heading);
 await p.locator('canvas').click();
 await p.waitForFunction(()=>document.pointerLockElement===document.querySelector('canvas'));
 if(await p.evaluate(()=>study.shots)!==0)throw Error('capture click cast a shot');
 await p.mouse.move(780,490,{steps:6});await p.waitForTimeout(300);
 const after=await p.evaluate(()=>study.heading);
 if(Math.abs(after-before)<.03)throw Error('mouse look did not turn');
 await p.keyboard.down('KeyW');await p.waitForTimeout(220);await p.keyboard.up('KeyW');
 console.log('mouse look and walk',before,after,await p.evaluate(()=>study.pos));
 for(const [key,resource] of [['1','HEAT'],['2','WATER']]){
  await p.keyboard.press(key);await p.keyboard.press('Enter');
  await p.waitForFunction(r=>study.impacts.some(e=>e.resource===r),resource,{timeout:15000});
  console.log(resource,'contact',await p.evaluate(()=>study.impacts));
  await p.screenshot({path:__dirname+'/release-'+resource.toLowerCase()+'-impact.jpg',quality:95});
  await p.waitForTimeout(1000);
 }
 await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.pointerLockElement);
 console.log('Escape released pointer');
 await p.locator('canvas').click();await p.waitForFunction(()=>document.pointerLockElement);
 await p.keyboard.press('Escape');
 if(errors.length)throw Error(errors.join('\n'));
 console.log('release controls and contacts passed',browser.version());
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
