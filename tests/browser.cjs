const assert=require('node:assert/strict');
const pw=require('playwright-core');
const fs=require('node:fs');
const url=require('node:url').pathToFileURL(process.argv[2]||process.cwd()+'/index.html').href;
const get=(p,id)=>p.locator('[data-do="'+id+'"]').first();
const click=(p,id)=>get(p,id).click();
const stored=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('prismenspur.1')));
const read=async p=>(await stored(p)).g;
async function input(p,a){await p.keyboard.type(a.map(i=>i+1).join(''));}
async function report(p){
 const download=p.waitForEvent('download');
 await click(p,'export');
 const file=await download;
 const text=fs.readFileSync(await file.path(),'utf8');
 await file.delete();return text;
}
const names=['Rubin','Honig','Jade','Azur','Iris','Koralle'];
async function checkRepository(page){
  const link=page.getByRole('link',{name:'Projekt auf GitHub'});
  assert.equal(await link.locator('svg').count(),1);
  // Capture the real click and its intended destination without contacting GitHub.
  await link.evaluate(a=>a.addEventListener('click',e=>{
    e.preventDefault();
    window.clickedRepo=[e.isTrusted,a.href,a.target,a.relList.contains('noopener'),a.relList.contains('noreferrer')];
  },{once:true}));
  await link.click();
  assert.deepEqual(await page.evaluate(()=>window.clickedRepo),
    [true,'https://github.com/GodModeAI2025/prismenspur','_blank',true,true]);
}
async function test(engine){
 const b=await engine.launch();
 try {
  const context=await b.newContext({reducedMotion:'reduce'});
  const errors=[];
  context.on('page',p=>{
    p.setDefaultTimeout(4000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('unexpected external request');});
  });
  let p=await context.newPage();
  await p.goto(url);
  console.log(engine.name(), b.version());
  await checkRepository(p);
  assert.equal(await p.locator('.glint').first().evaluate(e=>getComputedStyle(e).animationName),'none');
  await click(p,'audio');await click(p,'mute');
  assert((await stored(p)).p.muted);
  await click(p,'mute');
  await p.locator('#volume').focus();await p.keyboard.press('ArrowRight');
  assert.equal((await stored(p)).p.volume,33);
  await p.keyboard.press('Escape');
  await click(p,'help');assert.match(await p.locator('dialog').innerText(),/1 exakt · 1 versetzt/);
  await p.getByText('Verstanden').click();
  await click(p,'mode-net');await click(p,'start');await click(p,'join');await click(p,'cancel');
  await click(p,'mode-solo');
  await click(p,'rule');await p.reload();
  assert.equal(await get(p,'rule').getAttribute('aria-checked'),'false');
  await click(p,'start');
  await checkRepository(p);
  console.log('GitHub icon and intercepted click on start and game screens OK');
  const sol=(await read(p)).code;
  assert.equal(new Set(sol).size,4);
  const drag=async(a,b)=>{
    const from=await get(p,a).boundingBox(),to=await get(p,b).boundingBox();
    await p.mouse.move(from.x+12,from.y+12);await p.mouse.down();
    await p.mouse.move(to.x+12,to.y+12,{steps:8});await p.mouse.up();
  };
  await drag('pick-3','slot-3');assert.deepEqual((await read(p)).draft,[-1,-1,-1,3]);
  await drag('slot-3','slot-1');assert.deepEqual((await read(p)).draft,[-1,3,-1,-1]);
  await drag('pick-5','check');assert.deepEqual((await read(p)).draft,[-1,3,-1,-1]);
  await p.keyboard.press('ArrowLeft');await p.keyboard.press('Backspace');
  assert.deepEqual((await read(p)).draft,[-1,-1,-1,-1]);
  await click(p,'pick-1');await click(p,'clear');
  await click(p,'pick-1');await click(p,'pick-2');await click(p,'pick-1');
  assert.deepEqual((await read(p)).draft,[-1,2,1,-1]);
  await click(p,'undo');await click(p,'slot-0');await click(p,'slot-1');
  assert.deepEqual((await read(p)).draft,[2,1,-1,-1]);
  await p.keyboard.press('Control+z');await click(p,'slot-1');await click(p,'pick-4');
  assert.deepEqual((await read(p)).draft,[1,4,-1,-1]);
  await p.keyboard.press('ArrowLeft');await p.keyboard.press('Shift+ArrowLeft');
  assert.deepEqual((await read(p)).draft,[4,1,-1,-1]);
  await p.keyboard.press('Backspace');assert.deepEqual((await read(p)).draft,[-1,1,-1,-1]);
  assert(await get(p,'check').isDisabled());assert.equal((await read(p)).rows.length,0);
  await click(p,'clear');
  await click(p,'notes');await click(p,'note-23');await click(p,'note-11');
  await click(p,'note-11');await click(p,'unmark');await click(p,'note-17');
  await click(p,'notes');
  await input(p,sol.slice(0,2));
  if(engine===pw.chromium){
    const cdp=await context.newCDPSession(p);
    const crash=p.waitForEvent('crash');
    cdp.send('Page.crash').catch(()=>{});await crash;
  }
  await p.close({runBeforeUnload:false});
  p=await context.newPage();await p.goto(url);
  assert.deepEqual((await read(p)).draft,[...sol.slice(0,2),-1,-1]);
  assert.deepEqual((await read(p)).notes,[17]);
  await click(p,'clear');
  const wrong=[...sol].reverse();
  await input(p,wrong);
  await get(p,'check').dblclick();
  assert.equal((await read(p)).rows.length,1);
  const doc=await report(p);
  assert(!doc.includes('Lösung')&&!doc.includes(sol.map(i=>names[i]).join(' · ')));
  assert.match(doc,/0 exakt, 4 versetzt/);
  await click(p,'give');await click(p,'close');assert.equal((await read(p)).rows.length,1);
  for(let i=1;i<9;i++){
    await input(p,wrong);await click(p,'check');
  }
  await input(p,sol);await click(p,'check');
  assert.equal((await read(p)).result,'win');
  assert((await report(p)).includes('Lösung  '+sol.map(i=>names[i]).join(' · ')));
  await click(p,'again');
  assert.deepEqual((await read(p)).notes,[]);
  const miss=(await read(p)).code.reverse();
  for(let i=0;i<10;i++){await input(p,miss);await click(p,'check');}
  assert.equal((await read(p)).result,'lose');
  await p.reload();assert.equal(await p.locator('.answer').count(),1);
  await click(p,'home');await click(p,'mode-local');await click(p,'rule');await click(p,'start');
  console.log('solo, controls, persistence, duplicate click, exports, last attempt win and loss OK');
  await p.keyboard.type('66');await p.reload();
  assert.equal(await p.locator('.slot').count(),0);
  await click(p,'uncover');await p.keyboard.type('54');await click(p,'check');
  assert.equal((await read(p)).step,'cover');
  await p.reload();await p.keyboard.type('12');
  const ax=await p.locator('body').ariaSnapshot();
  assert(!/Koralle|Iris|Azur|Reihe bearbeiten|Lösung/.test(ax));
  assert.equal(await p.locator('#main .gem').count(),0);
  assert.equal(await p.locator('#live').textContent(),'');
  await click(p,'uncover');assert.deepEqual((await read(p)).undo,[]);
  await p.keyboard.type('6654');await p.keyboard.press('Control+Enter');
  assert.equal((await read(p)).result,'win');
  await click(p,'again');assert.match(await p.locator('.pause').innerText(),/Person 2/);
  await click(p,'uncover');await p.keyboard.type('6611');await click(p,'check');
  assert.match(await p.locator('.pause').innerText(),/Person 1/);await click(p,'uncover');
  await click(p,'give');await click(p,'surrender');
  assert.equal((await read(p)).result,'give');await click(p,'home');
  await click(p,'mode-solo');await click(p,'start');await click(p,'home');
  await click(p,'close');assert((await read(p)).code);
  await click(p,'home');await click(p,'reset');assert.equal(await read(p),null);
  console.log('guarded handoff including AX, swap, give up, discard OK');
  await p.addInitScript(()=>{
    Object.defineProperty(window,'localStorage',{get(){throw Error('disabled');}});
    Object.defineProperty(window,'RTCPeerConnection',{value:undefined});
    Object.defineProperty(window,'AudioContext',{value:undefined});
    Object.defineProperty(window,'webkitAudioContext',{value:undefined});
  });
  await p.reload();
  assert.match(await p.locator('#warning').innerText(),/gesperrt/);
  await click(p,'audio');assert.match(await p.locator('dialog').innerText(),/keine Web-Audio-Klänge/);await click(p,'close');
  await click(p,'mode-net');await click(p,'start');await click(p,'local');
  await p.keyboard.type('1212');await click(p,'check');await click(p,'uncover');
  await p.keyboard.type('1212');await click(p,'check');await get(p,'again').waitFor();
  assert.match(await p.locator('#warning').innerText(),/Speichern fehlgeschlagen/);
  assert.deepEqual(errors,[]);
  console.log('unavailable storage, RTC and audio OK');
 }finally{await b.close();}
}
(async()=>{for(const e of [pw.chromium,pw.webkit]) await test(e);})().catch(err=>{console.error(err);process.exitCode=1;});
