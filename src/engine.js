'use strict';
const Prism = (() => {
  const values = [0,1,2,3,4,5];
  const empty = () => [-1,-1,-1,-1];
  const valid = (a,repeat,partial=false) => Array.isArray(a) && a.length===4 &&
    a.every(i=>values.includes(i) || (partial && i===-1)) &&
    (repeat || a.every((v,i)=>v===-1 || a.indexOf(v)===i));
  const same = (a,b) => JSON.stringify(a)===JSON.stringify(b);
  const number = n=>Number.isSafeInteger(n) && n>=0;
  const tag = s=>typeof s==='string' && /^[a-f0-9]{24}$/.test(s);
  function randomCode(repeat) {
    const pool=values.slice();
    return empty().map(()=>{
      const i=Math.floor(Math.random()*pool.length);
      return repeat ? pool[i] : pool.splice(i,1)[0];
    });
  }
  function score(code,a) {
    const left=[0,0,0,0,0,0], right=left.slice();
    let e=0,m=0;
    for(let i=0;i<4;i++){
      if(a[i]===code[i]) e++;
      else { left[code[i]]++; right[a[i]]++; }
    }
    for(let i=0;i<6;i++) m+=Math.min(left[i],right[i]);
    return {e,m};
  }

  const setter = g=>g.mode==='net' && g.seat===(g.round-1)%2;
  function fresh(mode,repeat,id,seat=0,round=1) {
    const g={mode,repeat,id,seat,round,rows:[],result:'',code:null,
      draft:empty(),at:0,undo:[],notes:[],pending:null,again:false,other:false};
    if(mode==='solo') g.code=randomCode(repeat);
    g.step=mode==='solo'?'guess':mode==='net' && !setter(g)?'wait':'set';
    return g;
  }
  function clean(g) {
    g.draft=empty(); g.at=0; g.undo=[]; g.pending=null;
  }
  function seal(g){
    if(g.step!=='set'|| !valid(g.draft,g.repeat)) return false;
    g.code=g.draft.slice();
    clean(g);
    g.step=g.mode==='local'?'cover':'guess';
    return true;
  }
  function submit(g,n,a) {
    if(g.step!=='guess'||n!==g.rows.length||!g.code||!valid(a,g.repeat)) return false;
    const {e,m}=score(g.code,a);
    g.rows.push({a:a.slice(),e,m});
    clean(g);
    if(e===4||g.rows.length===10){
      g.result=e===4?'win':'lose'; g.step='over';
    }
    return true;
  }
  function give(g,n) {
    if(g.step!=='guess'||!g.code||g.rows.length!==n) return false;
    clean(g);
    g.step='over'; g.result='give';
    return true;
  }

  // This is the entire public board. No draft, notes, undo or unplayed code.
  function board(g) {
    if(!setter(g)) throw Error('Nur die setzende Seite wertet aus.');
    const body={ready:g.step!=='set',rows:g.rows,result:g.result};
    if(g.step==='over') body.solution=g.code;
    return body;
  }
  const exact = (obj,keys)=>obj && typeof obj==='object' &&
    same(Object.keys(obj).sort(),keys.slice().sort());
  function boardOK(b,repeat){
    if(!b||!exact(b,b.result?['ready','rows','result','solution']:['ready','rows','result']) ||
       typeof b.ready!=='boolean'||!Array.isArray(b.rows)||b.rows.length>10 ||
       !['','give','win','lose'].includes(b.result) ||
       (!b.ready && (b.rows.length||b.result)) ||
       (b.result && !valid(b.solution,repeat))) return false;
    if(!b.rows.every((r,i)=>{
      if(!exact(r,['a','e','m'])||!valid(r.a,repeat)||!number(r.e)||!number(r.m)||
         r.e+r.m>4||(r.e===3&&r.m===1)||(r.e===4&&i!==b.rows.length-1)) return false;
      if(!b.result) return true;
      const {e,m}=score(b.solution,r.a);
      return r.e===e && r.m===m;
    })) return false;
    const won=b.rows.at(-1)?.e===4;
    return won===(b.result==='win') && (!won && b.rows.length===10)===(b.result==='lose');
  }
  function accept(g,b) {
    if(g.mode!=='net'||setter(g)||!boardOK(b,g.repeat)||
       (!b.ready&&g.step!=='wait')||!same(g.rows,b.rows.slice(0,g.rows.length))||
       (g.result && g.result!==b.result)) return false;
    // Only the pending attempt can extend the log, including after reconnect.
    const extra=b.rows.length-g.rows.length;
    if(extra && (extra!==1 || !same(g.pending?.a,b.rows.at(-1).a))) return false;
    if(b.result==='give'&&!g.result&&g.pending?.type!=='give') return false;
    if(extra || b.result) clean(g);
    g.rows=b.rows; g.result=b.result;
    g.step=b.result?'over':b.ready?'guess':'wait';
    g.code=b.result?b.solution:null;
    return true;
  }
  function validSave(g) {
    if(!g||!tag(g.id)||!['solo','net','local'].includes(g.mode)||
      typeof g.repeat!=='boolean'||![0,1].includes(g.seat)||!number(g.round)||!g.round||
      !['guess','set','wait','cover','over'].includes(g.step)||
      !!g.result!==(g.step==='over')||typeof g.again!=='boolean'||typeof g.other!=='boolean'||
      !Array.isArray(g.notes)||g.notes.length>24||g.notes.some(n=>!number(n)||n>=24)||
      !valid(g.draft,g.repeat,true)||!number(g.at)||g.at>=4||
      !Array.isArray(g.undo)||g.undo.length>100||g.undo.some(u=>!u||!valid(u.d,g.repeat,true)||!number(u.i)||u.i>=4)) return false;
    const guesser=g.mode==='net'&&!setter(g);
    if((g.step==='set'&&(guesser||g.mode==='solo'))||(g.step==='wait'&&!guesser)||
      (g.step==='cover'&&g.mode!=='local')||(g.step!=='guess'&&g.step!=='over'&&g.rows?.length)) return false;
    if(g.pending && (!guesser||g.step!=='guess'||g.pending.n!==g.rows.length||
      !(g.pending.type==='give'||(g.pending.type==='try'&&valid(g.pending.a,g.repeat)&&same(g.pending.a,g.draft))))) return false;
    const needsCode=!!g.result||(!guesser && g.step!=='set');
    if(needsCode?!valid(g.code,g.repeat):g.code!==null) return false;
    return boardOK({ready:!['set','wait'].includes(g.step),rows:g.rows,result:g.result,
      ...(g.result?{solution:g.code}:{})},g.repeat);
  }
  return {empty,valid,same,tag,score,setter,fresh,clean,seal,submit,give,board,accept,validSave,exact};
})();
if(typeof module!=='undefined') module.exports=Prism;
