'use strict';
// Pairing codes exist only in the open dialog and the current peer connection.
const Link=(()=>{
  let pc, channel, timer, joined=false, relay=false;
  class PairingError extends Error {}
  const hint=()=>relay?'Prüft TURN-Adresse und Zugang. Erstellt danach neue Codes.':'Versucht es mit einer eigenen WLAN-Adresse oder einem eigenen TURN-Dienst.';
  const possible=()=>typeof RTCPeerConnection==='function' && !!RTCPeerConnection.prototype.createDataChannel;
  const alive=()=>joined && channel?.readyState==='open';
  function stop(){
    clearTimeout(timer);
    const old=pc;
    pc=null; joined=false; channel=null; relay=false;
    old?.close();
  }
  function broken(reason) {
    stop();
    onDisconnected(reason);
  }
  function send(type,body={}){
    if(channel?.readyState!=='open') return false;
    try{
      channel.send(JSON.stringify({id:game.id,r:game.round,type,...body}));
      return true;
    } catch { broken('Senden fehlgeschlagen. Verbinde die Geräte erneut.'); return false; }
  }
  const sync=()=>send('board',{b:Prism.board(game)});
  function request(){
    const p=game.pending;
    if(p) send(p.type,p.type==='try'?{n:p.n,a:p.a}:{n:p.n});
  }
  function next(){
    game=Prism.fresh('net',game.repeat,game.id,game.seat,game.round+1);
    forgetPrivate();
    save();
  }
  function rematch(){
    if(!game.result||!alive()) return;
    if(game.seat===0&&game.again&&game.other){
      next();
      send('next');
    }
    draw();
  }
  function again(){
    game.again=true;
    save();
    send('again');
    rematch();
  }
  function receive(raw){
    if(typeof raw!=='string'||raw.length>4096) return;
    let m;
    try {m=JSON.parse(raw);} catch {return;}
    const g=game;
    if(!g||g.mode!=='net'||!m||m.id!==g.id) return;
    const keys=(...extra)=>Prism.exact(m,['id','r','type',...extra]);
    if(m.type==='hello'&&!joined&&keys('seat','again')&&m.seat===1-g.seat&&typeof m.again==='boolean'){
      if(g.seat===1 && g.again && m.r===g.round+1) next();
      else if(m.r!==g.round && !(g.seat===0 && m.again && m.r===g.round-1))
        return broken('Diese Spielstände passen nicht zusammen.');
      joined=true;
      clearTimeout(timer);
      if(game.seat===0&&!send('hello',{seat:0,again:game.again})) return;
      game.other=game.round===m.r && m.again;
      save();
      onConnected();
      if(Prism.setter(game)) sync();
      rematch();
      return;
    }
    if(!alive()) return;
    if(m.type==='next'&&keys()&&g.again&&g.result&&g.seat===1&&m.r===g.round+1){
      next();
      if(Prism.setter(game)) sync();
      draw(); return;
    }
    if(m.r!==g.round) return;
    if(m.type==='again'&&keys()&&g.step==='over'){
      g.other=true;
      save(); rematch(); return;
    }
    if(Prism.setter(g)){
      const ok=(m.type==='try'&&keys('a','n')&&Prism.submit(g,m.n,m.a))||
        (m.type==='give'&&keys('n')&&Prism.give(g,m.n));
      if(ok){save(); sync(); feedback();}
    } else if(m.type==='board'&&keys('b')){
      const changed=g.rows.length!==m.b?.rows?.length||g.result!==m.b?.result;
      if(!Prism.accept(g,m.b)) return;
      save();
      if(g.pending) request();
      if(changed) feedback(); else draw();
    }
  }
  function attach(conn,ch){
    if(channel||ch.label!=='prism-1') {ch.close();return;}
    channel=ch;
    ch.onopen=()=>{
      if(pc!==conn) return;
      if(game.seat===1) send('hello',{seat:1,again:game.again});
    };
    ch.onmessage=e=>{if(pc===conn) receive(e.data);};
    ch.onclose=()=>{if(pc===conn) broken('Der Datenkanal wurde geschlossen.');};
    ch.onerror=()=>{if(pc===conn) broken('Der Datenkanal wurde unterbrochen.');};
  }
  function watch(conn){
    clearTimeout(timer);
    timer=setTimeout(()=>{if(pc===conn&&!joined) broken('Zeit abgelaufen. '+hint());},180000);
  }
  function create(server){
    stop();
    const conn=new RTCPeerConnection(server
      ? {iceServers:[server],iceTransportPolicy:'relay'}
      : {iceServers:[]});
    relay=!!server;
    pc=conn;
    conn.onconnectionstatechange=()=>{
      if(pc===conn&&['disconnected','failed','closed'].includes(conn.connectionState))
        broken('Verbindung verloren. '+hint());
    };
    watch(conn);
    return conn;
  }
  async function collect(conn,description,round=game.round,state=game){
    if(pc!==conn) return;
    await conn.setLocalDescription(description);
    if(conn.iceGatheringState!=='complete'){
      await new Promise(resolve=>{
        // Some browsers keep gathering long after a usable relay address is ready.
        function done(){
          clearTimeout(limit);
          conn.onicegatheringstatechange=null;
          conn.onicecandidate=null;
          resolve();
        }
        const limit=setTimeout(done,relay?12000:5500);
        conn.onicegatheringstatechange=()=>{if(conn.iceGatheringState==='complete') done();};
        if(relay){
          const ready=()=>{if(/^a=candidate:.* typ relay\b/m.test(conn.localDescription?.sdp)) done();};
          conn.onicecandidate=ready;
          ready();
        }
      });
    }
    if(pc!==conn) return;
    const {type,sdp}=conn.localDescription;
    const candidates=sdp.split(/\r?\n/).filter(line=>line.startsWith('a=candidate:'));
    if(relay&&(!candidates.length||!candidates.every(line=>/ typ relay\b/.test(line))))
      throw new PairingError('Kein TURN-Kanal verfügbar. '+hint());
    if(!candidates.length) throw new PairingError('Keine lokale Netzwerkadresse verfügbar. Nutzt einen eigenen TURN-Dienst oder spielt an einem Gerät.');
    return 'PS1.'+btoa(JSON.stringify({type,sdp,id:state.id,r:round,repeat:state.repeat,resume:round>1||state.rows.length>0||!!state.result}));
  }
  function parse(value,type){
    let m;
    try {
      if(value.length>40000||!value.startsWith('PS1.')) throw Error();
      m=JSON.parse(atob(value.slice(4)));
      if(!Prism.exact(m,['type','sdp','id','r','repeat','resume'])||!Prism.tag(m.id)||m.type!==type||
        !Number.isSafeInteger(m.r)||m.r<1||typeof m.resume!=='boolean'||typeof m.repeat!=='boolean'||typeof m.sdp!=='string'||
        !m.sdp.includes('m=application ')||/^m=(audio|video)/m.test(m.sdp)) throw Error();
    } catch {throw new PairingError('Dieser Code ist ungültig. Kopiere den vollständigen '+(type==='offer'?'Einladungscode.':'Antwortcode.'));}
    if(game && (m.id!==game.id||game.repeat!==m.repeat||
        (m.r!==game.round && !(type==='offer'&&game.again&&m.r===game.round+1))))
      throw new PairingError('Der Code gehört zu einer anderen Runde. Prüft die gespeicherten Spielstände.');
    if(!game&&(m.r!==1||m.resume)) throw new PairingError('Dafür brauchst du den ursprünglichen Spielstand auf diesem Gerät.');
    return m;
  }
  // Optional explicit address from the owner of the sending device. Never discover it.
  function manual(original,value){
    if(!value) return original;
    const octets=value.split('.');
    const [a,b]=octets.map(Number);
    if(octets.length!==4||octets.some(t=>!/^([1-9]\d{0,2}|0)$/.test(t)||Number(t)>255)||
      !(a===10||a===192&&b===168||a===172&&b>=16&&b<=31)) return '';
    const data=JSON.parse(atob(original.slice(4)));
    data.sdp=data.sdp.replace(/^(a=candidate:\S+ \d+ udp \d+ )[a-z0-9.-]+\.local( \d+ typ host)/gim,
      (_,prefix,suffix)=>prefix+value+suffix);
    return 'PS1.'+btoa(JSON.stringify(data));
  }
  async function offer(server){
    const conn=create(server);
    server=null;
    attach(conn,conn.createDataChannel('prism-1'));
    return collect(conn,await conn.createOffer());
  }
  async function answer(value,server){
    const m=parse(value,'offer');
    const conn=create(server);
    server=null;
    conn.ondatachannel=e=>{if(pc===conn) attach(conn,e.channel);};
    await conn.setRemoteDescription({sdp:m.sdp,type:m.type});
    if(pc!==conn) return;
    const candidate=game||Prism.fresh('net',m.repeat,m.id,1);
    const code=await collect(conn,await conn.createAnswer(),m.r,candidate);
    if(pc===conn&&!game){game=candidate;save();}
    return code;
  }
  async function finish(value){
    const m=parse(value,'answer'), conn=pc;
    await conn.setRemoteDescription({sdp:m.sdp,type:m.type});
    if(pc===conn&&!joined) watch(conn);
  }
  return {possible,alive,stop,again,sync,request,offer,answer,finish,manual,PairingError,viaRelay:()=>relay};
})();
