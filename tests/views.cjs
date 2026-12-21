const assert=require('node:assert/strict');
const pw=require('playwright-core');
const fs=require('node:fs');
const out=process.env.OUT||'.tmp/views';
fs.mkdirSync(out,{recursive:true});
const url=require('node:url').pathToFileURL(process.argv[2]||process.cwd()+'/index.html').href;
const dims=[[1380,900],[320,568],[390,844],[512,320]];
const get=(p,id)=>p.locator('[data-do="'+id+'"]').first();
async function test(engine){
 const b=await engine.launch();
 try {
  for(const [width,height] of dims){
   const touch=width<600;
   const c=await b.newContext({hasTouch:touch,isMobile:touch,viewport:{width,height},reducedMotion:'reduce'});
   const p=await c.newPage(),errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   p.setDefaultTimeout(5000);
   const name=engine.name()+'-'+width;
   const press=id=>touch?get(p,id).tap():get(p,id).click();
   const snap=async suffix=>{
     await p.evaluate(()=>scrollTo(0,0));
     const w=await p.evaluate(()=>document.documentElement.scrollWidth);
     assert(w<=width,name+' '+suffix+' scroll width '+w);
     await p.screenshot({path:out+'/'+name+'-'+suffix+'.png',fullPage:true});
   };
   const fits=async id=>{
     const box=await get(p,id).boundingBox();
     assert(box.height>=43&&box.width>=43&&box.x>=0&&box.x+box.width<=width&&box.y+box.height<=height+1,name+' '+id+' '+JSON.stringify(box));
   };
   await p.goto(url);await fits('start');await snap('Start');
   await press('mode-local');await press('start');
   const add=async value=>{for(const n of value) await press('pick-'+(Number(n)-1));};
   await add('5412');await press('check');await snap('Uebergabe');
   await press('uncover');
   for(const v of ['1234','4566','5123','4512']){
      await add(v);await press('check');
   }
   await add('5142');
   await p.evaluate(()=>scrollTo(0,0));
   await fits('check');for(let i=0;i<6;i++) await fits('pick-'+i);
   await snap('Spiel');
   await press('notes');await press('note-1');await press('note-2');await press('note-12');await snap('Notizen');
   await press('help');await snap('Hilfe');await press('close');
   await press('notes');await press('slot-1');await press('slot-2');await press('check');
   assert.equal(await p.locator('.answer').count(),1);
   await snap('Sieg');
   assert.deepEqual(errors,[]);
   console.log(name,'OK');
   await c.close();
  }
 }finally{await b.close();}
}
(async()=>{for(const engine of [pw.chromium,pw.webkit]) await test(engine);})().catch(err=>{console.error(err);process.exitCode=1;});
