const assert=require('node:assert/strict');
const P=require('../src/engine.js');
// Independent: consume matches in a list of remaining symbols, no histograms.
function reference(secret,trial){
  const pool=[],misses=[];
  let exact=0,other=0;
  secret.forEach((v,i)=>{
    if(v===trial[i]) exact++;
    else {pool.push(v);misses.push(trial[i]);}
  });
  for(const v of misses){
    const i=pool.indexOf(v);
    if(i!==-1){other++;pool.splice(i,1);}
  }
  return [exact,other];
}
const all=Array.from({length:6**4},(_,n)=>[0,1,2,3].map(i=>Math.floor(n/6**i)%6));
let count=0;
for(const secret of all) for(const trial of all){
  const {e,m}=P.score(secret,trial);
  const [a,b]=reference(secret,trial);
  if(e!==a||m!==b) throw Error(JSON.stringify({secret,trial,e,m,a,b}));
  count++;
}
console.log(count,'scores OK');
const g=P.fresh('net',true,'a'.repeat(24)), guest=P.fresh('net',true,g.id,1);
g.draft=[0,2,0,3];assert(P.seal(g));
assert(!P.submit(g,0,[0,0,2]));
assert(!P.submit(g,0,[0,0,7,3]));
assert(P.submit(g,0,[0,0,1,0]));
assert(!P.submit(g,0,[0,0,1,0]));
assert.deepEqual(g.rows,[{a:[0,0,1,0],e:1,m:1}]);
assert(P.validSave(g));
assert(!P.accept(guest,P.board(g)));
guest.pending={type:'try',n:0,a:[0,0,1,0]};
assert(!P.accept(guest,{...P.board(g),solution:g.code}));
assert(P.accept(guest,P.board(g)));
assert.equal(guest.code,null);
assert(P.validSave(guest));
assert(!P.accept(guest,{...P.board(g),rows:[]}));
for(let i=1;i<9;i++) assert(P.submit(g,i,[0,0,1,0]));
assert(P.submit(g,9,[0,2,0,3]));
assert.equal(g.result,'win');
assert(!P.submit(g,10,[0,2,0,3]));
for(let i=0;i<1000;i++) assert.equal(new Set(P.fresh('solo',false,'b'.repeat(24)).code).size,4);
console.log('state, redaction, invalid and duplicate moves OK');
