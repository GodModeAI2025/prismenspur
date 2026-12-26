'use strict';
const $=id=>document.getElementById(id);
let drag=null;
const modal=$('modal'), main=$('main'), key='prismenspur.1';
const modes={solo:'Solo',local:'Lokal',net:'Zwei Geräte'};
let prefs={repeat:true,mode:'solo',volume:32,muted:false};
let game=null, notesOpen=false, marked=null, pairing=0, disconnect='', guarded=false;
let ctx, gain;
const canSound=!!(window.AudioContext||window.webkitAudioContext);
function warn(text){$('warning').textContent=text;}
function load(){
  let data;
  try {data=localStorage.getItem(key);} catch {warn('Speicher gesperrt. Dein Spiel bleibt nur in diesem Tab.');return;}
  if(!data) return;
  try{
    const {p,g}=JSON.parse(data);
    if(!Object.hasOwn(modes,p.mode)||typeof p.repeat!=='boolean'||typeof p.muted!=='boolean'||
      !Number.isInteger(p.volume)||p.volume<0||p.volume>100||g!==null&&!Prism.validSave(g)) throw Error();
    prefs={mode:p.mode,repeat:p.repeat,muted:p.muted,volume:p.volume};
    game=g;
    guarded=game?.step==='set';
  }catch{warn('Der Spielstand ist beschädigt. Eine neue Partie ersetzt ihn.');}
}
function save(){
  try{
    localStorage.setItem(key,JSON.stringify({p:prefs,g:game}));
    warn('');
  } catch {warn('Speichern fehlgeschlagen. Nur dieser Tab enthält deinen aktuellen Stand.');}
}
function sound(i=0,delay=0){
  if(!canSound||prefs.muted||!prefs.volume) return;
  try{
    if(!ctx){
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      gain=ctx.createGain(); gain.connect(ctx.destination);
    }
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
    gain.gain.value=prefs.volume/100;
    const t=ctx.currentTime+delay, base=[392,440,523.25,587.33,659.26,784][i];
    for(const ratio of [1,2.01,3.98]){
      const o=ctx.createOscillator(), a=ctx.createGain();
      o.frequency.value=base*ratio;
      o.connect(a); a.connect(gain); a.gain.setValueAtTime(.0001,t);
      a.gain.exponentialRampToValueAtTime(.23/(ratio*ratio),t+.009);
      a.gain.exponentialRampToValueAtTime(.0001,t+.64/Math.sqrt(ratio));
      o.start(t); o.stop(t+.7);
    }
  } catch {warn('Ton nicht verfügbar. Du kannst lautlos weiterspielen.');}
}
function say(text){$('live').textContent=text;}
const titleOf=v=>names[v]+' · '+forms[v];
const describe=a=>a.map(v=>v<0?'leer':titleOf(v)).join(', ');
const labelRule=r=>r?'Mit Wiederholung':'Ohne Wiederholung';
const number=n=>String(n).padStart(2,'0');
const person=n=>'Person '+(1+n);
const btn=(id,label,style='',attrs='')=>`<button type="button" class="${style}" data-do="${id}" ${attrs}>${label}</button>`;
const named=(id,pict,label,style='',attrs='')=>btn(id,icon(pict),style,`aria-label="${label}" title="${label}" ${attrs}`);
const dim=condition=>condition?'disabled':'';
const pressed=value=>'aria-pressed="'+value+'"';
const repository='https://github.com/GodModeAI2025/prismenspur';
function nav(){
  $('tools').innerHTML=(game?btn('home',icon('back')+'<span>Start</span>','quiet','aria-label="Start"'):'')+
    named('audio',prefs.muted||!prefs.volume?'mute':'sound','Ton einstellen','quiet')+
    btn('help',icon('help')+'<span>Spielregeln</span>','quiet','aria-label="Spielregeln und Tastatur"')+
    '<a aria-label="Projekt auf GitHub" title="Projekt auf GitHub" rel="noopener noreferrer" target="_blank" href="'+repository+'">'+icon('git')+'<span>GitHub</span></a>';
}
function landing(){
  const mode=prefs.mode;
  const details={solo:'Der Zufall legt die geheime Folge für dich.',local:'Spielt zu zweit und reicht das Gerät weiter.',net:'Ladet euch direkt per WebRTC ein. Am besten im selben WLAN.'};
  return `<div class="hero"><section class="intro">
    <div class="eyebrow"><i></i> Das Glasatelier</div>
    <h1 tabindex="-1">Prismen<em>spur</em></h1>
    <p class="lead">Vier Gläser, eine verborgene Folge.<br>Entschlüssle sie in zehn Versuchen.</p>
    <div class="setup">
      <div class="modes" role="group" aria-label="Spielweise">${Object.keys(modes).map(k=>btn('mode-'+k,icon(k)+modes[k],'',pressed(k===mode))).join('')}</div>
      <p class="detail">${details[mode]}</p>
      ${btn('rule','<span>Wiederholungen erlauben</span><i></i>','rule','role="switch" aria-checked="'+prefs.repeat+'"')}
      <p class="ruletext">${prefs.repeat?'Klassisch · Gläser dürfen mehrfach vorkommen.':'Einstieg · Jedes Glas darf nur einmal vorkommen.'}</p>
      ${btn('start',(mode==='net'?'Geräte verbinden':mode==='local'?'Duell starten':'Spiel starten')+icon('arrow'),'primary start')}
    </div>
    </section>
    <div class="drawing">${illustration()}</div>
    </div><div class="base"><span>01 &nbsp; / &nbsp; Optische Werkbank</span><b></b><span>6 Formen &nbsp; · &nbsp; 4 Stellen &nbsp; · &nbsp; 10 Proben</span></div>`;
}
function introLine(){
  const g=game;
  return `<div class="meta"><div>${icon(g.mode)} ${modes[g.mode]} · Runde ${g.round} <span> · ${labelRule(g.repeat)}</span></div>
    ${g.mode==='net'?(Link.alive()?btn('disconnect','<i class="dot"></i> '+(Link.viaRelay()?'TURN verbunden':'Verbunden')+' · Trennen','quiet'):btn('reconnect','Erneut verbinden','secondary')):''}</div>`;
}
function interlude(title,text,action,picture='lock',tag='Glasatelier'){
  return `<section class="pause"><div class="seal">${icon(picture)}</div><div class="eyebrow">${tag}</div><h1 tabindex="-1">${title}</h1><p>${text}</p>${action}</section>`;
}
function notes(){
  const marks=game.notes;
  return `<section class="notes"><h2>Ausschlüsse</h2><p>Tippe auf ein Glas, um es für diese Stelle zu streichen. Deine Markierungen bleiben privat und beeinflussen keine Probe.</p>
  ${Prism.empty().map((_,s)=>'<div class="noterow"><b>'+(s+1)+'</b>'+names.map((_,i)=>{
    const n=s*6+i;
    return btn('note-'+n,gem(i),'','aria-label="Stelle '+(s+1)+', '+titleOf(i)+' ausschließen" '+pressed(marks.includes(n)));
  }).join('')+'</div>').join('')}
  ${btn('unmark','Marken entfernen','quiet',dim(!marks.length))}</section>`;
}
function edit(set){
  const g=game, full=Prism.valid(g.draft,g.repeat), locked=!!g.pending;
  const pos=g.at+1;
  const last=g.rows.at(-1);
  const recent=last?'<div class="recent">'+crystals(last.a)+'<span>'+last.e+' exakt · '+last.m+' versetzt</span></div>':'';
  return `<div class="tray" role="group" aria-label="Reihe bearbeiten">
    ${g.draft.map((v,i)=>btn('slot-'+i,(v<0?'<span>＋</span>':gem(v))+'<small>'+(i+1)+'</small>','slot'+(marked===i?' marked':''),pressed(i===g.at)+' aria-label="Stelle '+(i+1)+', '+(v<0?'leer':titleOf(v))+(marked===i?', zum Tauschen gewählt':'')+'" '+dim(locked))).join('')}
    </div>
    ${recent}<div class="hint ${last?'hasRecent':''}">${locked?'Warte auf die Auswertung …':marked!==null?'Zweite Stelle zum Tauschen oder ein neues Glas wählen.':full?'Tauschen durch Ziehen oder zwei Tipps.':'Glas für Stelle '+pos+' antippen oder ziehen.'}</div>
    <div class="palette" role="group" aria-label="Gläser">
      ${names.map((name,i)=>btn('pick-'+i,gem(i)+'<span>'+name+'</span><kbd>'+(i+1)+'</kbd>','','aria-description="'+forms[i]+', Taste '+(i+1)+'" aria-keyshortcuts="'+(i+1)+'" '+dim(locked))).join('')}
    </div>
    <div class="actions">
      ${named('undo','undo','Letzten Schritt zurücknehmen','secondary',dim(!g.undo.length||locked))}
      ${named('clear','erase','Reihe leeren','secondary',dim(!g.draft.some(v=>v>=0)||locked))}
      ${btn('check',icon(set?'lock':'check')+(set?'Versiegeln':'Prüfen'),'primary',dim(!full||locked)+' aria-keyshortcuts="Control+Enter Meta+Enter" title="⌘/Strg + Enter"')}
    </div>
    <div class="lower">
      ${!set?btn('notes',icon('pencil')+'Notizen'+(g.notes.length?' ('+g.notes.length+')':''),'quiet','aria-expanded="'+notesOpen+'"')+btn('give','Aufgeben','quiet',dim(locked)):''}
    </div>${notesOpen&&!set?notes():''}`;
}
function crystals(a){
  return `<div class="line" role="img" aria-label="${describe(a)}">${a.map(gem).join('')}</div>`;
}
function history(){
  const g=game;
  return `<aside class="paper">
    <div class="heading"><h2>Probenblatt</h2>${named('export','arrow','Probenblatt als Text sichern','quiet export',dim(!g.rows.length&&!g.result))}</div>
    <div class="legend"><span>Probe</span><span>Exakt</span><span>Versetzt</span></div>
    <div class="log" tabindex="0" role="region" aria-label="Proben, neueste zuerst">
      ${g.rows.map(({a,e,m},i)=>`<div class="row"><small>${number(i+1)}</small>${crystals(a)}
        <strong aria-label="${e} exakt"><i class="hit"></i>${e}</strong><strong aria-label="${m} versetzt"><i class="near"></i>${m}</strong></div>`).reverse().join('')||
        '<div class="blank">Hier erscheinen deine geprüften Reihen.</div>'}
    </div>
    <div class="key"><div><i class="hit"></i> Exakt <small>Glas und Stelle stimmen.</small></div><div><i class="near"></i> Versetzt <small>Das Glas gehört woanders hin.</small></div></div>
    </aside>`;
}
function workshop(){
  const g=game, set=g.step==='set', end=g.step==='over', setter=Prism.setter(g);
  const title=set?'Geheime Folge':end?({win:'Entschlüsselt!',lose:'Zehn Proben',give:'Aufgegeben'})[g.result]:setter?'Folge versiegelt':'Deine Probe';
  const heading=set?(g.mode==='local'?person((g.round-1)%2)+' legt vor':'Du legst vor'):end?'Runde beendet':setter?'Du wertest aus':'Versuch '+number(g.rows.length+1)+' von 10';
  let content;
  if(end){
    content=`<p>${g.result==='win'?'Die Folge stimmt nach '+g.rows.length+(g.rows.length===1?' Versuch.':' Versuchen.'):g.result==='lose'?'Die letzte Probe hat die Folge nicht getroffen.':'Die ratende Person hat die Runde beendet.'}</p>
    <div class="answer"><b>Lösung</b>${crystals(g.code)}<span>${g.code.map(i=>names[i]).join(' · ')}</span></div>
    ${g.mode==='net'&&!Link.alive()?'<p>Für die Revanche müsst ihr die Geräte erneut verbinden.</p>':g.mode==='net'&&(g.again||g.other)?'<p>'+(g.again?'Warte auf die Zusage der anderen Seite …':'Die andere Seite möchte eine Revanche.')+'</p>':''}
    ${btn('again',(g.mode==='solo'?'Noch einmal':'Revanche · Rollen tauschen')+icon('arrow'),'primary',dim(g.again||g.mode==='net'&&!Link.alive()))}
    ${btn('home','Zur Startseite','quiet')}`;
  } else if(setter&&!set) content='<div class="pause"><div class="seal">'+icon('lock')+'</div><h2>Warte auf eine Probe</h2><p>Dein Gerät wertet automatisch aus. Die andere Seite sieht ihre Proben und die beiden Trefferzahlen.</p></div>';
  else content=edit(set);
  return `${introLine()}<div class="work ${set?'single':''}"><section class="desk">
    <div class="eyebrow"><i></i>${heading}</div><h1 tabindex="-1">${title}</h1>
    ${!set&&!end?'<div class="meter" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i class="'+(i<g.rows.length?'done':i===g.rows.length?'current':'')+'"></i>').join('')+'</div>':''}
    ${content}</section>${set?'':history()}</div>`;
}
function view(){
  const g=game;
  if(!g) return landing();
  if(g.mode==='net'&&!Link.alive()&&!g.result) return interlude('Verbindung pausiert', (disconnect||'Deine Runde ist auf diesem Gerät verfügbar.')+' Gerät 1 erstellt eine neue Einladung. Gerät 2 fügt sie im gespeicherten Spiel ein.',btn('reconnect',g.seat?'Einladung einfügen':'Neue Einladung','primary')+btn('home','Spiel verwerfen','quiet'),'net','Gerät '+(g.seat+1)+' · Runde '+g.round);
  if(g.step==='cover'||guarded){
    if(g.mode==='net') return introLine()+interlude('Verdeckte Eingabe','Nur du legst die Folge. Fahre fort, sobald niemand auf dein Gerät schaut.',btn('uncover','Eingabe fortsetzen','primary'));
    const who=person((g.round-(guarded?1:0))%2);
    return interlude('Bitte weitergeben','Nur für '+who+'. '+(guarded?'Die Eingabe ist verdeckt.':'Die Folge ist versiegelt. Du hast zehn Versuche.'),btn('uncover',guarded?'Eingabe fortsetzen':'Ich bin bereit','primary'),'swap','Verdeckte Übergabe');
  }
  if(g.step==='wait') return introLine()+interlude('Die Folge entsteht','Sobald die andere Seite die Gläser versiegelt, kannst du deine erste Probe legen.','','lock','Du rätst · '+labelRule(g.repeat));
  return workshop();
}
function draw(focus=false){
  endDrag();
  const target=document.activeElement?.dataset.do;
  const scroll=document.querySelector('.log')?.scrollTop;
  document.body.classList.toggle('playing',!!game);
  nav();
  main.innerHTML=view();
  if(focus){
    window.scrollTo(0,0);
    main.querySelector('h1')?.focus({preventScroll:true});
  }else{
    if(scroll) {const log=document.querySelector('.log'); if(log) log.scrollTop=scroll;}
    if(target&&/^[a-z0-9-]+$/.test(target)){
      const b=document.querySelector('[data-do="'+target+'"]');
      if(!b?.disabled) b?.focus({preventScroll:true});
      else main.querySelector('.slot[aria-pressed=true]')?.focus({preventScroll:true});
    }
  }
}
function forgetPrivate(){
  marked=null;notesOpen=false;guarded=false;say('');
}
function uid(){
  return Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
}
function start(mode,round=1){
  forgetPrivate();disconnect='';
  game=Prism.fresh(mode,prefs.repeat,uid(),0,round);
  guarded=mode==='local'&&round>1;
  save();draw(true); sound(2);
}
function home(){
  Link.stop();game=null;forgetPrivate();save();draw(true);
}
function feedback(){
  forgetPrivate();
  const g=game,last=g.rows.at(-1);
  draw(true);
  if(g.result==='win') [0,2,4,5].forEach((n,i)=>sound(n,i*.11));
  else sound(g.result?0:3);
  say((last?last.e+' exakt, '+last.m+' versetzt. ':'')+(g.result?'Runde beendet. Lösung '+describe(g.code):''));
}
function beginEdit(){
  game.undo.push({d:game.draft.slice(),i:game.at});
  if(game.undo.length>100) game.undo.shift();
  marked=null;
}
function choose(n,at=game.at){
  const g=game;
  beginEdit();
  g.at=at;
  const used=g.draft.indexOf(n);
  if(!g.repeat&&used!==-1) g.draft[used]=g.draft[g.at];
  g.draft[g.at]=n;
  const gap=g.draft.indexOf(-1);
  g.at=gap<0?(g.at+1)%4:gap;
  sound(n);
  say(describe(g.draft)+(gap<0?'. Bereit zum Prüfen.':'. Stelle '+(gap+1)));
}
function slot(n){
  const g=game;
  if(marked!==null&&marked!==n){
    const old=marked;
    beginEdit();
    [g.draft[old],g.draft[n]]=[g.draft[n],g.draft[old]];
    say(describe(g.draft));
  } else marked=marked===n||g.draft[n]<0?null:n;
  g.at=n;
}
function submit(give=false){
  const g=game,n=g.rows.length;
  if(g.pending||(!give&&!Prism.valid(g.draft,g.repeat))) return;
  if(g.step==='set'&&!give){
    if(Prism.seal(g)){
      forgetPrivate();save();draw(true);
      if(g.mode==='net') Link.sync();
    }
  } else if(g.step==='guess'&&!Prism.setter(g)){
    if(g.mode==='net'){
      if(!Link.alive()) return;
      g.pending=give?{type:'give',n}:{type:'try',n,a:g.draft.slice()};
      save();draw();Link.request();
    } else if(give?Prism.give(g,n):Prism.submit(g,n,g.draft)){
      save();feedback();
    }
  }
}
function exportSheet(){
  const g=game;
  const rows=g.rows.map((r,i)=>number(i+1)+'  '+r.a.map(n=>names[n]).join(' · ')+'  |  '+r.e+' exakt, '+r.m+' versetzt');
  if(g.step==='over') rows.push('Lösung  '+g.code.map(n=>names[n]).join(' · '));
  const blob=new Blob(['Prismenspur · Runde '+g.round+' · '+labelRule(g.repeat)+'\n\n'+rows.join('\n')+'\n'],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='Prismenspur-Runde-'+g.round+'.txt';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
let dialogType='',originalCode='';
function dismiss(){
  if(dialogType==='pair'){
    pairing++;
    Link.stop();
  }
  dialogType='';originalCode='';
  modal.close(); modal.innerHTML='';
}
function show(type,title,html){
  dialogType=type;
  modal.innerHTML='<div class="heading"><h2 id="modalName">'+title+'</h2>'+named('close','close','Schließen','quiet')+'</div>'+html;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
  modal.querySelector('[data-do="close"]').focus();
}
function ask(id,title,text,action){
  show(id,title,'<p>'+text+'</p><div class="choices">'+btn('close','Abbrechen','secondary')+btn(id,action,'danger')+'</div>');
}
function help(){
  show('help','So spielst du',`
    <p>Finde die vier Gläser in der richtigen Reihenfolge. Du hast zehn Proben. Erst mit <b>Prüfen</b> zählt eine vollständige Reihe.</p>
    <p><b>${labelRule(game?game.repeat:prefs.repeat)}</b> · ${(game?game.repeat:prefs.repeat)?'Dasselbe Glas darf mehrfach vorkommen.':'Jedes Glas kommt höchstens einmal vor. Wählst du ein bereits gelegtes Glas, tauscht es den Platz mit deiner Auswahl.'}</p>
    <h3>Beispiel mit Wiederholung</h3>
    <div class="example">Geheim ${crystals([0,2,0,3])}Probe ${crystals([0,0,1,0])}</div>
    <p><b>1 exakt · 1 versetzt</b> – Der erste Rubin stimmt und wird zuerst gezählt. Für die beiden anderen Rubine der Probe bleibt nur ein Rubin an anderer Stelle übrig. Honig fehlt. Keine Zahl verrät, welche Stellen getroffen wurden.</p>
    <h3>Bearbeiten &amp; Tastatur</h3>
    <p>Ziehe ein Glas auf eine Stelle oder wähle es per Tipp oder mit <b>1–6</b>. Ziehst du ein Glas auf ein anderes in der Reihe, tauschen sie den Platz. Tippe eine Stelle und dann ein Glas zum Ersetzen an. Zwei Stellen nacheinander tauschen die Gläser. Die Pfeiltasten ← und → wechseln die Stelle. Mit Umschalt und Pfeil verschiebst du ein Glas.</p>
    <p><b>⌘/Strg + Enter</b> versiegelt oder prüft eine vollständige Reihe. <b>⌘/Strg + Z</b> nimmt den letzten Schritt zurück. <b>Rücktaste</b> löscht ein Glas. Wähle mit <b>Tab</b> eine Taste und aktiviere sie mit <b>Enter</b> oder der <b>Leertaste</b>. <b>Esc</b> schließt ein Fenster.</p>
    <p>Streiche in den Notizen Gläser je Stelle. Diese Merkhilfe prüft keine Lösung. Der Pfeil am Probenblatt speichert die bisherigen Wertungen als Text.</p>
    <h3>Zu zweit</h3>
    <p>Lokal legt Person 1 die Folge und versiegelt sie vor der Übergabe. Auf zwei Geräten beginnt Gerät 1 als Setzer. Gerät 2 rät. Bei der Revanche tauscht ihr die Rollen.</p>
    <p>Falls die direkte Verbindung scheitert, wählt auf beiden Geräten „Neu versuchen“. Schaltet vor dem Erstellen der Codes jeweils euren eigenen TURN-Dienst ein und gebt die Zugangsdaten neu ein.</p>
    <p>Spiel und Einstellungen bleiben im lokalen Browserspeicher, soweit verfügbar. Wer am gemeinsamen Gerät den Speicher untersucht, kann die Folge sehen. Nutzt getrennte Geräte für getrennte Spielstände.</p>
    ${btn('close','Verstanden','primary')}`);
}
function audioDialog(){
  show('audio','Glasklänge',canSound?`
   ${btn('mute',prefs.muted?'Ton einschalten':'Stummschalten','secondary',pressed(prefs.muted))}
   <label for="volume">Lautstärke <output id="vol">${prefs.volume} %</output></label>
   <input type="range" min="0" max="100" id="volume" value="${prefs.volume}">
   <p>Jedes Glas klingt anders. Alle Hinweise sind auch sichtbar.</p>`:'<p>Dieser Browser unterstützt keine Web-Audio-Klänge. Alle Hinweise sind auch sichtbar.</p>');
}
function netMenu(){
  show('net','Zwei Geräte',!Link.possible()?
    '<p>WebRTC-Datenkanäle fehlen. Wähle „Lokal“ und reicht das Gerät weiter.</p>'+btn('local','Lokal spielen','primary'):
    '<p>Gerät 1 legt die Folge. Die Einladung bestimmt die Stufe. Gerät 2 rät.</p><p>Verbindet euch möglichst im selben WLAN. Die Codes enthalten Netzwerkadressen. Gebt sie nur eurer Spielpartnerin oder eurem Spielpartner. Für blockierte Netze lässt sich ein eigener TURN-Dienst einrichten.</p>'+
    btn('host','1 · Einladung vorbereiten','primary')+btn('join','2 · Einladung annehmen','secondary'));
}
function onConnected(){
  if(dialogType==='pair') {dialogType='';dismiss();pairing++;}
  disconnect='';
  prefs.repeat=game.repeat; prefs.mode='net';save();
  draw(true);say('Geräte verbunden');
}
function onDisconnected(reason){
  if(modal.open) dismiss();
  disconnect=reason;
  if(game?.step==='set') guarded=true;
  draw(true);say(reason);
  if((!game||game.result)&&reason!=='Verbindungsaufbau abgebrochen.') show('error','Verbindung beendet','<p>'+reason+'</p>');
}
const readCode=title=>'<label for="incoming">'+title+'</label><textarea id="incoming" maxlength="40000" rows="3" spellcheck="false" autocomplete="off"></textarea>';
const copyCode=title=>'<label for="outgoing">'+title+'</label><textarea id="outgoing" rows="3" readonly spellcheck="false"></textarea>'+btn('copy','Code kopieren','secondary','disabled')+
  '<details><summary>Falls die Verbindung scheitert</summary><p>Tauscht neue Codes aus. Falls euer WLAN lokale Gerätenamen blockiert, könnt ihr vor dem Kopieren jeweils eure eigene private IPv4-Adresse aus den WLAN-Einstellungen eintragen. Sie wird im Code an die andere Seite weitergegeben und hier nicht gespeichert. Lasst das Feld sonst leer.</p><label for="lan">Eigene WLAN-Adresse (optional)</label><input id="lan" autocomplete="off" spellcheck="false" maxlength="15" inputmode="decimal" disabled></details>';
function turnFields(){
  return '<label for="relayURL">TURN-Adresse</label><input id="relayURL" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="512" aria-describedby="format">'+
    '<small id="format">Beginne mit turn: oder turns: und ergänze Host und Port. Für TCP kannst du ?transport=tcp anfügen.</small>'+
    '<label for="relayUser">Benutzername</label><input id="relayUser" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="512">'+
    '<label for="relayPass">Passwort</label><input id="relayPass" type="password" maxlength="1024" autocomplete="off" spellcheck="false">'+
    '<p>Dein Dienst sieht Netzwerkadressen und leitet verschlüsselte Daten weiter. Gib nur eigene Zugangsdaten ein. Die App verwendet sie für diesen Versuch und speichert sie nicht. Richte beide Geräte getrennt ein.</p>';
}
function readServer(){
  if(!$('relayURL')) return null;
  const urls=$('relayURL').value.trim(),username=$('relayUser').value.trim(),credential=$('relayPass').value;
  const parts=/^(turns?):(?:[a-z0-9-]+(?:\.[a-z0-9-]+)*|\[[a-f\d:]+\])(?::(\d{1,5}))?(?:\?transport=(udp|tcp))?$/i.exec(urls);
  if(!parts||(parts[2]&&(+parts[2]<1||+parts[2]>65535))||(/^turns:/i.test(urls)&&/transport=udp/i.test(urls))){
    $('relayURL').focus();
    throw new Link.PairingError('Prüfe die TURN-Adresse. Verwende nur Host und optional Port und Transport, ohne Zugangsdaten in der Adresse.');
  }
  if(!username||!credential){
    $(username?'relayPass':'relayUser').focus();
    throw new Link.PairingError('Ergänze Benutzername und Passwort.');
  }
  return {urls,username,credential};
}
function pairingView(host){
  ++pairing;
  const role=host?'Gerät 1 · Einladung':'Gerät 2 · Antwort';
  show('pair',role,
    '<p>'+(host?'Erstelle einen neuen Code für Gerät 2.':'Füge die Einladung von Gerät 1 ein und schicke danach deinen Antwortcode zurück.')+'</p>'+
    (host?'':readCode('Einladungscode'))+
    '<div id="route">'+btn('relay','<span>Eigenen TURN-Dienst nutzen</span><i></i>','rule','role="switch" aria-checked="false" aria-controls="server"')+
    '<div id="server"><p>Standardmäßig direkt. Falls das WLAN oder der Browser das verhindert, könnt ihr einen eigenen TURN-Dienst verwenden.</p></div></div>'+
    btn(host?'offer':'answer',host?'Einladung erstellen':'Antwort erstellen','primary')+
    '<p id="signal" role="status"></p><div id="exchange"></div>'+
    btn('retry','Neu versuchen','secondary','hidden')+btn('cancel','Verbindung abbrechen','quiet'));
}
async function negotiate(action,ticket=pairing){
  const control=modal.querySelector('[data-do="'+action+'"]');
  const incoming=$('incoming')?.value.trim();
  const status=$('signal');
  let server=null;
  if(action!=='connect'){
    try{server=readServer();}
    catch(error){
      status.textContent=error instanceof Link.PairingError?error.message:'Bitte prüfe deine Eingaben.';
      status.scrollIntoView({block:'nearest'});
      return;
    }
    $('route').remove();
    if($('incoming')) $('incoming').readOnly=true;
    control.hidden=true;
  }
  control.disabled=true;
  modal.querySelector('[data-do="retry"]').hidden=false;
  status.textContent=server?'TURN-Verbindung wird vorbereitet …':'Netzwerk wird vorbereitet …';
  const relay=!!server||Link.viaRelay();
  try{
    const pending=action==='offer'?Link.offer(server):action==='answer'?Link.answer(incoming,server):Link.finish(incoming);
    server=null;
    const code=await pending;
    if(pairing!==ticket||dialogType!=='pair') return;
    if(action!=='connect'){
      originalCode=code;
      $('exchange').innerHTML=copyCode(action==='offer'?'Einladungscode':'Antwortcode')+
        (action==='offer'?readCode('Antwortcode')+btn('connect','Verbinden','primary'):'');
      $('outgoing').value=code;
      if(relay) $('exchange').querySelector('details').remove();
      else $('lan').disabled=false;
      modal.querySelector('[data-do="copy"]').disabled=false;
    }
    status.textContent=(relay?'Über TURN. ':'')+(action==='offer'?'Gib den Code an Gerät 2 weiter und füge die Antwort ein.':action==='answer'?'Warte, bis Gerät 1 die Antwort einfügt …':'Warte auf den Datenkanal …');
  }catch(err){
    if(pairing!==ticket||dialogType!=='pair') return;
    const message=err instanceof Link.PairingError?err.message:relay?
      'Verbindung nicht möglich. Prüfe deinen TURN-Dienst und die Zugangsdaten.':
      'Verbindung nicht möglich. Prüft die Codes und das Netzwerk oder nutzt einen eigenen TURN-Dienst.';
    if(action!=='connect'){
      Link.stop();
      const host=action==='offer';
      pairingView(host);
      if(!host) $('incoming').value=incoming;
      if(relay) perform('relay');
      $('signal').textContent=message;
      $('signal').scrollIntoView({block:'nearest'});
      modal.querySelector('[data-do="'+action+'"]').textContent='Erneut versuchen';
    } else {
      status.textContent=message;
      control.disabled=false;
    }
  }
}
async function copy(){
  const f=$('outgoing'),status=$('signal');
  f.focus(); f.select();f.setSelectionRange(0,f.value.length);
  try {await navigator.clipboard.writeText(f.value);status.textContent='Code kopiert. Gib ihn an das andere Gerät weiter.';}
  catch {status.textContent='Code markiert. Wähle „Kopieren“ oder drücke ⌘/Strg + C.';}
}
function active(){
  const g=game;
  return g&&!guarded&&!g.pending&&(g.mode!=='net'||Link.alive())&&
    (g.step==='set'||(g.step==='guess'&&!Prism.setter(g)));
}
function perform(id){
  const [action,index]=id.split('-'),n=Number(index),g=game;
  switch(action){
    case 'close':case 'cancel': {
      const pair=dialogType==='pair';
      dismiss(); if(pair) onDisconnected('Verbindungsaufbau abgebrochen.');return;
    }
    case 'mode':prefs.mode=index;break;
    case 'rule':prefs.repeat=!prefs.repeat;break;
    case 'help':return help();
    case 'audio':return audioDialog();
    case 'mute':
      prefs.muted=!prefs.muted;
      if(gain) gain.gain.value=0;
      if(!prefs.muted&&!prefs.volume) prefs.volume=32;
      sound(4);save();nav();audioDialog();modal.querySelector('[data-do="mute"]').focus();return;
    case 'start':return prefs.mode==='net'?netMenu():start(prefs.mode);
    case 'local':dismiss();prefs.mode='local';return start('local');
    case 'host':dismiss();start('net');return pairingView(true);
    case 'join':return pairingView(false);
    case 'reconnect':return Link.possible()?pairingView(!g.seat):netMenu();
    case 'relay':{
      const enabled=!$('relayURL');
      modal.querySelector('[data-do="relay"]').setAttribute('aria-checked',String(enabled));
      $('server').innerHTML=enabled?turnFields():'<p>Direktverbindung ohne TURN-Dienst.</p>';
      if(enabled) $('relayURL').focus();
      return;
    }
    case 'retry':{
      const host=game?.seat===0;
      dismiss();
      return pairingView(host);
    }
    case 'offer':case 'answer':case 'connect':return negotiate(action);
    case 'copy':return copy();
    case 'disconnect':return ask('stop','Verbindung trennen?','Die Runde pausiert. Zum Weiterspielen braucht ihr neue Codes und beide Spielstände.','Trennen');
    case 'stop':dismiss();Link.stop();return onDisconnected('Ihr habt die Verbindung getrennt.');
    case 'home':
      if(g.result) return home();
      return ask('reset','Spiel verwerfen?','Der Spielstand und die Notizen auf diesem Gerät werden gelöscht. Die Lösung bleibt verdeckt.','Spiel verwerfen');
    case 'reset':dismiss();return home();
    case 'give':return ask('surrender','Wirklich aufgeben?','Damit endet die Runde und die Lösung wird sichtbar.','Jetzt aufgeben');
    case 'surrender':dismiss();if(active()) submit(true);return;
    case 'again':
      if(g.mode==='net') return Link.again();
      if(g.mode==='local') {start(g.mode,g.round+1);return;}
      return start(g.mode,g.round+1);
    case 'uncover':
      guarded=false;
      if(g.step==='cover') g.step='guess';
      save();draw(true);return;
    case 'export':return exportSheet();
    default:
      if(!active()) return;
      switch(action){
        case 'pick':choose(n);break;
        case 'slot':slot(n);break;
        case 'undo':{
          const u=g.undo.pop();
          if(!u) return;
          g.draft=u.d;g.at=u.i;marked=null;say(describe(g.draft));break;
        }
        case 'clear':beginEdit();g.draft=Prism.empty();g.at=0;say('Reihe geleert.');break;
        case 'check':return submit();
        case 'notes':notesOpen=!notesOpen;break;
        case 'note':
          g.notes=g.notes.includes(n)?g.notes.filter(i=>i!==n):[...g.notes,n];break;
        case 'unmark':g.notes=[];break;
        default:return;
      }
  }
  save();draw();
  if(action==='notes') {
    if(notesOpen) main.querySelector('.notes').scrollIntoView({block:'nearest'});
    else main.querySelector('.tray').scrollIntoView({block:'nearest'});
  }
}
function endDrag(){
  drag?.target?.classList.remove('drop');
  drag?.source.classList.remove('moving');
  drag=null;
}
main.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||modal.open||!active())return;
  const source=e.target.closest('.slot,.palette button');
  if(!source)return;
  delete source.dataset.dragged;
  const [type,n]=source.dataset.do.split('-');
  if(type==='slot'&&game.draft[n]<0)return;
  drag={source,type,n:+n,id:e.pointerId,x:e.clientX,y:e.clientY};
  source.setPointerCapture(e.pointerId);
});
main.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8&&!drag.moving)return;
  drag.source.dataset.dragged='';
  drag.moving=true;
  drag.source.classList.add('moving');
  drag.target?.classList.remove('drop');
  drag.target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.slot');
  drag.target?.classList.add('drop');
});
main.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {type,n,moving}=drag;
  endDrag();
  if(!moving)return;
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.slot');
  if(!target||!active()||modal.open)return;
  const index=Number(target.dataset.do.split('-')[1]);
  if(type==='pick')choose(n,index);
  else if(n!==index){marked=n;slot(index)}
  else return;
  save();draw();
});
main.addEventListener('lostpointercapture',e=>{if(e.pointerId===drag?.id)endDrag()});
window.addEventListener('blur',endDrag);
document.addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(b&&event.detail&&'dragged' in b.dataset)return;
  if(b&&!b.disabled&&(!modal.open||modal.contains(b))) perform(b.dataset.do);
});
document.addEventListener('keydown',e=>{
  if(modal.open||drag||!active()||e.altKey||e.isComposing) return;
  if(e.ctrlKey||e.metaKey){
    if(e.key==='Enter'){
      e.preventDefault();
      if(!e.repeat&&!e.shiftKey) main.querySelector('[data-do="check"]:enabled')?.click();
      return;
    }
    if(e.key.toLowerCase()==='z'&&!e.shiftKey){e.preventDefault();perform('undo');}
    return;
  }
  if(e.repeat&&['Enter',' ','1','2','3','4','5','6','Backspace'].includes(e.key)) {e.preventDefault();return;}
  if(/^[1-6]$/.test(e.key)){
    e.preventDefault();perform('pick-'+(Number(e.key)-1));
    main.querySelector('.slot[aria-pressed=true]').focus({preventScroll:true});
  }
  else if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();
    const g=game,n=(g.at+(e.key==='ArrowRight'?1:3))%4;
    if(e.shiftKey){marked=g.at;slot(n);}
    else {g.at=n;marked=null;}
    save();draw();main.querySelector('[data-do="slot-'+n+'"]').focus();
  } else if(e.key==='Backspace'){
    e.preventDefault();
    const g=game;
    if(!g.draft.some(v=>v>=0))return;
    beginEdit();
    while(g.draft[g.at]===-1)g.at=(g.at+3)%4;
    g.draft[g.at]=-1;save();draw();say(describe(g.draft));
  }
});
modal.addEventListener('cancel',e=>{e.preventDefault();perform('close');});
modal.addEventListener('input',e=>{
  if(e.target.id==='lan'){
    const code=Link.manual(originalCode,e.target.value.trim());
    $('outgoing').value=code;
    modal.querySelector('[data-do="copy"]').disabled=!code;
    $('signal').textContent=!code?'Bitte gib eine gültige private IPv4-Adresse ein oder leere das Feld.':
      code!==originalCode?'Deine Adresse ist jetzt im Code enthalten. Kopiere ihn erneut.':
      'Der ursprüngliche Code ist aktiv.';
    return;
  }
  if(e.target.id!=='volume') return;
  prefs.volume=Number(e.target.value);prefs.muted=!prefs.volume;
  if(gain) gain.gain.value=prefs.volume/100;
  const b=modal.querySelector('[data-do="mute"]');
  b.innerText=prefs.muted?'Ton einschalten':'Stummschalten';
  b.setAttribute('aria-pressed',String(prefs.muted));
  $('vol').textContent=prefs.volume+' %';save();nav();
});
modal.addEventListener('change',e=>{if(e.target.id==='volume') sound(2);});
window.addEventListener('pagehide',()=>{
  if(dialogType==='pair') dismiss();
  Link.stop();
  if(game?.step==='set') {forgetPrivate();guarded=true;draw();}
  else if(game?.mode==='net') draw();
});
$('defs').innerHTML=definitions();
load();
draw();
