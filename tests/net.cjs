const assert=require('node:assert/strict');
const pw=require('playwright-core');
const url=require('node:url').pathToFileURL(process.argv[4]||process.cwd()+'/index.html').href;
const get=(p,id)=>p.locator('[data-do="'+id+'"]').first();
const click=(p,id)=>get(p,id).click();
const wait=(p,id)=>get(p,id).waitFor();
const read=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('prismenspur.1')).g);
const messages=[],errors=[];
const relay=process.env.RELAY?JSON.parse(require('node:fs').readFileSync(0,'utf8')):null;
function clean(text){
  return !relay||Object.values(relay).every(v=>!text.includes(v));
}
function inspectCode(value){
  const decoded=Buffer.from(value.slice(4),'base64').toString();
  assert(clean(decoded)&&clean(value),'unexpected TURN data in code');
  const candidates=JSON.parse(decoded).sdp.split(/\r?\n/).filter(s=>s.startsWith('a=candidate:'));
  assert(candidates.length);
  if(relay) assert(candidates.every(s=>s.includes(' typ relay')));
}
async function configure(p){
  if(!relay)return;
  await click(p,'relay');
  for(const [selector,key] of [['#relayURL','urls'],['#relayUser','username'],['#relayPass','credential']]){
    assert.equal(await p.inputValue(selector),'');
    await p.fill(selector,relay[key]);
  }
}
async function route(p){
  const result=await p.evaluate(async()=>{
    const report=await window.testPeer.getStats();
    const entries=[...report.values()];
    const id=entries.find(x=>x.type==='transport'&&x.selectedCandidatePairId)?.selectedCandidatePairId;
    const pair=id?report.get(id):entries.find(x=>x.type==='candidate-pair'&&x.state==='succeeded'&&(x.selected||x.nominated));
    if(!pair)return [];
    return [report.get(pair.localCandidateId)?.candidateType,report.get(pair.remoteCandidateId)?.candidateType];
  });
  assert.equal(result.length,2);
  if(relay) assert.deepEqual(result,['relay','relay']);
  else assert(!result.includes('relay'));
  return result.join('/');
}
async function open(c,side) {
 const p=await c.newPage();
 p.setDefaultTimeout(18000);
 p.on('console',m=>{if(!clean(m.text())) errors.push('private data in console');});
 p.on('console',m=>{if(m.text().startsWith('peer '))console.log(side,m.text());});
 p.on('pageerror',err=>errors.push(err.message));
 p.on('console',m=>{if(m.text().startsWith('wire ')) messages.push([side,JSON.parse(m.text().slice(5))]);});
 await p.addInitScript(()=>{
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.copied=value;}}});
   const PC=window.RTCPeerConnection;
   window.RTCPeerConnection=class extends PC{
     constructor(...a){
       super(...a);
       window.testPeer=this;
       for (const n of ['iceconnectionstatechange','connectionstatechange','datachannel']) this.addEventListener(n,()=>console.log('peer '+n+' '+this.iceConnectionState+' '+this.connectionState));
       this.addEventListener('icecandidate',e=>{if(e.candidate)console.log('peer '+e.candidate.type+' mdns '+e.candidate.address?.endsWith('.local'));});
     }
   };
   const send=RTCDataChannel.prototype.send;
   RTCDataChannel.prototype.send=function(data){
     const packet=JSON.parse(data);
     if(window.interruptBoard&&packet.type==='board'){
       window.interruptBoard=false;
       this.close();
       return;
     }
     console.log('wire '+data);
     send.call(this,data);
     if(packet.type==='try'){
       // A repeated request, a stale round and a malformed next request.
       send.call(this,data);
       send.call(this,JSON.stringify({...packet,r:packet.r-1,n:packet.n+1}));
       send.call(this,JSON.stringify({...packet,a:[2,3],n:packet.n+1}));
     }
   };
 });
 await p.goto(url);
 return p;
}
async function direct(p){
 if(relay||!process.env.LAN)return;
 const addr=Object.values(require('node:os').networkInterfaces()).flat().find(x=>x.family==='IPv4'&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address));
 assert(addr,'local network address required');
 await p.locator('summary').click();
 await p.fill('#lan','wrong');
 assert(await get(p,'copy').isDisabled());
 await p.fill('#lan',addr.address);
 assert(!await get(p,'copy').isDisabled());
}
async function checkFailure(a){
  await a.setViewportSize({width:320,height:568});
  await click(a,'relay');
  await a.screenshot({path:'.tmp/relay-mobile.png'});
  assert(await a.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth));
  await a.fill('#relayURL','https://invalid.invalid');
  await click(a,'offer');
  assert.match(await a.locator('#signal').innerText(),/Prüfe/);
  assert(!await a.evaluate(()=>!!window.testPeer));
  await a.fill('#relayURL',relay.urls);
  await click(a,'offer');
  assert.match(await a.locator('#signal').innerText(),/Benutzername/);
  await click(a,'relay');
  assert.equal(await a.locator('#relayPass').count(),0);
  await configure(a);
  await a.fill('#relayPass','invalid-'+relay.credential);
  await click(a,'offer');
  await a.waitForFunction(()=>document.querySelector('#signal')?.textContent.includes('Kein TURN-Kanal'));
  assert.equal(await a.inputValue('#relayPass'),'');
  assert.equal(await a.inputValue('#relayUser'),'');
  assert(!await a.locator('#outgoing').count());
  await click(a,'relay');
  await a.setViewportSize({width:1000,height:800});
  console.log('invalid URL, incomplete credentials, rejected password and clearing OK');
}
async function pair(a,b,resume=false){
 if(resume){
   await click(a,'reconnect');await click(b,'reconnect');
 }else{
   for(const p of [a,b]){await click(p,'mode-net');await click(p,'start');}
   await click(a,'host');await click(b,'join');
 }
 if(relay&&!resume){
   if(process.env.TEST_FAILURE) await checkFailure(a);
   await configure(a);await click(a,'offer');
   await a.waitForFunction(()=>document.querySelector('#outgoing')?.value);
   await click(a,'retry');
   assert(!await a.locator('#outgoing').count());
   assert(!await a.locator('#relayPass').count());
 }
 await configure(a);await click(a,'offer');
 await a.waitForFunction(()=>document.querySelector('#outgoing')?.value);
 await direct(a);await click(a,'copy');
 await a.waitForFunction(()=>window.copied===document.querySelector('#outgoing').value);
 const invitation=await a.evaluate(()=>window.copied);
 inspectCode(invitation);
 if(!resume){
   await b.fill('#incoming','nope');await click(b,'answer');
   assert.match(await b.locator('#signal').innerText(),/ungültig/);
 }
 await configure(b);
 await b.fill('#incoming',invitation);
 await click(b,'answer');
 await b.waitForFunction(()=>document.querySelector('#outgoing')?.value);
 await direct(b);await click(b,'copy');
 await b.waitForFunction(()=>window.copied===document.querySelector('#outgoing').value);
 const answer=await b.evaluate(()=>window.copied);
 inspectCode(answer);
 await a.fill('#incoming',answer);await click(a,'connect');
 await Promise.all([wait(a,'disconnect'),wait(b,'disconnect')]);
 console.log('selected pairs',await route(a),await route(b));
 for(const p of [a,b]){
   const storage=await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]));
   assert(clean(storage));
   assert(clean(await p.content()));
   assert.equal(await p.locator('#relayPass').count(),0);
   if(relay)assert.match(await get(p,'disconnect').innerText(),/TURN/);
   assert(!/candidate|fingerprint|PS1\.|sdp|ice-ufrag/i.test(storage));
 }
}
async function put(p,code){
 await wait(p,'check');await p.keyboard.type(code);await click(p,'check');
}
async function row(p,i){
 await p.waitForFunction(n=>document.querySelectorAll('.row').length===n,i);
}
async function checkPrivate(p){
 const g=await read(p);
 assert.equal(g.code,null);
 assert(!g.result);
 assert.equal(await p.locator('.answer').count(),0);
 assert(!(await p.locator('body').ariaSnapshot()).includes('Lösung'));
}
async function game(){
 const engines=[process.argv[2]||'chromium',process.argv[3]||'chromium'];
 const launch=engine=>pw[engine].launch();
 const browsers=[await launch(engines[0])];
 try{
   if(engines[1]!==engines[0]||process.env.SPLIT) browsers.push(await launch(engines[1]));
   const c1=await browsers[0].newContext(),c2=await browsers.at(-1).newContext();
   let a=await open(c1,0),b=await open(c2,1);
   console.log(engines.join(' / '),browsers.map(e=>e.version()));
   try{
    await pair(a,b);
    await put(a,'1314');
    await wait(b,'check');await checkPrivate(b);
    await put(b,'1121');await row(a,1);await row(b,1);
    assert.deepEqual((await read(b)).rows,[{a:[0,0,1,0],e:1,m:1}]);
    if(relay){
      const saving=b.waitForEvent('download');
      await click(b,'export');
      const download=await saving;
      const text=require('node:fs').readFileSync(await download.path(),'utf8');
      await download.delete();
      assert(clean(text)&&!text.includes('Lösung'));
    }
    await click(b,'notes');await click(b,'note-18');await b.keyboard.type('13');
    await click(a,'disconnect');await click(a,'stop');
    await Promise.all([wait(a,'reconnect'),wait(b,'reconnect')]);
    await a.close();await b.close();
    a=await open(c1,0);b=await open(c2,1);
    await pair(a,b,true);
    await row(b,1);await checkPrivate(b);
    assert.deepEqual((await read(b)).draft,[0,2,-1,-1]);
    assert.deepEqual((await read(b)).notes,[18]);
    assert.deepEqual((await read(a)).notes,[]);
    await click(b,'clear');
    await a.evaluate(()=>window.interruptBoard=true);
    await put(b,'1121');
    await Promise.all([wait(a,'reconnect'),wait(b,'reconnect')]);
    assert.equal((await read(a)).rows.length,2);
    assert.equal((await read(b)).rows.length,1);
    assert.equal((await read(b)).pending.type,'try');
    await a.reload();await b.reload();
    await pair(a,b,true);
    await row(b,2);await checkPrivate(b);
    console.log('interrupted response caught up exactly once');
    for(let i=3;i<=9;i++){await put(b,'1121');await row(b,i);}
    await checkPrivate(b);
    await put(b,'1314');await row(a,10);await row(b,10);
    for(const p of [a,b])assert.equal((await read(p)).result,'win');
    console.log('disconnect, resume, private draft, duplicate/replayed packets, turn 10 win OK');
    await click(a,'again');await click(b,'again');
    await put(b,'6556');await wait(a,'check');
    await checkPrivate(a);
    for(let i=1;i<=10;i++){await put(a,'5665');await row(a,i);}
    for(const p of [a,b])assert.equal((await read(p)).result,'lose');
    console.log('role switch, turn 10 loss OK');
    await click(b,'again');await click(a,'again');await put(a,'1244');await wait(b,'check');
    await click(b,'give');await click(b,'close');await checkPrivate(b);
    await click(b,'give');await click(b,'surrender');
    await wait(b,'again');await wait(a,'again');
    for(const p of [a,b])assert.equal((await read(p)).result,'give');
    assert(messages.length>40);
    for(const [side,m] of messages){
      assert(!('code' in m||'draft' in m||'notes' in m));
      if(m.type==='board'){
        assert.equal(side,(m.r-1)%2);
        assert.deepEqual(Object.keys(m.b),m.b.result?['ready','rows','result','solution']:['ready','rows','result']);
        for(const entry of m.b.rows) assert.deepEqual(Object.keys(entry),['a','e','m']);
      }else assert(['hello','again','next','give','try'].includes(m.type));
    }
    assert.equal(messages.filter(([,m])=>m.b?.solution).length,3);
    await a.reload();await b.reload();
    for(const p of [a,b])await p.locator('.answer').waitFor();
    assert(clean(JSON.stringify(messages)));
    assert.deepEqual(errors,[]);
    console.log('confirmed surrender, wire format OK',messages.length,'messages');
   }catch(e){
     for(const p of [a,b])if(!p.isClosed()){
       const text=await p.locator('body').innerText();
       if(clean(text)) console.log(text.slice(-460));
     }
     throw e;
   }
 }finally{for(const b of browsers)await b.close();}
}
game().catch(e=>{console.error(clean(String(e.stack))?e.stack:'test failed while using private input');process.exitCode=1;});
