const advance=require('./read-step.cjs');
// 새 브라우저로 멈춘 자리와 단원 경계, 필요한 개념과 다시 만난 질문을 확인한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,1150]){
   const p=await b.newPage({viewport:{width,height:760}});
   p.setDefaultTimeout(4000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const l=sel=>p.locator(sel),next=()=>advance(p);
   const select=(id,sec)=>p.evaluate(([u,s])=>{
    showUnit(u,true);
    const sv=UI.study;
    sv.reader.i=readChunks(sv).findIndex(c=>c.sec===s);
    paintLesson();scrollToReader();
   },[id,sec]);
   await p.goto(base+'study.html#f-algebra');
   await next();await p.reload();
   const index=()=>l('.see-stage').getAttribute('aria-label');
   assert.match(await index(),/^2단계/);
   await l('.rd-prev').click();assert.match(await index(),/^1단계/);
   await select('f-ratio','연결');
   assert.equal(await l('.journey-turn').count(),0);
   await p.evaluate(()=>showUnit('f-algebra',false,true));
   const query=await l('.journey-turn > .md').innerText();
   assert(!await l('.journey-answer').isVisible());
   await next();await p.reload();
   assert(await l('.journey-lead').isVisible());
   await next();assert.equal(await p.evaluate(()=>UI.study.id),'f-measure');
   await select('f-ratio','연결');
   assert.notEqual(await l('.journey-turn > .md').innerText(),query);
   assert.match(await l('.journey-turn > .md').innerText(),/두 배/);
   assert(!await l('.journey-answer').isVisible());
   await next();assert(await l('.journey-answer').isVisible());
   const compare=l('.journey-original');
   await compare.locator('summary').click();
   assert.equal(await compare.locator('.md').first().innerText(),query);
   await compare.locator('summary').click();
   await l('.journey-tools summary').click();
   const state=()=>p.evaluate(()=>[UI.study.id,UI.study.reader.i,document.querySelector('.rd-next').dataset.move]);
   const before=await state();
   await l('.journey-tools [data-act="sel"]').first().click();
   assert(await l('.journey-ref').isVisible());
   await l('.journey-ref [data-use=resume]').click();
   assert.deepEqual(await state(),before);
   const stats=await p.evaluate(()=>{
    const missing=new Set();let count=0,refs=0;
    function check(id){
     if(document.querySelector('.katex-error,code.tex')||document.documentElement.scrollWidth>innerWidth)throw Error(id+' 수식 또는 너비');
    }
    for(const id of unitIds){
     showUnit(id,true);
     const sv=UI.study,R=sv.reader,cs=readChunks(sv);
     R.i=cs.findIndex(c=>c.sec==='핵심 질문');paintLesson();
     const want=NODE[id].pre.filter(u=>primers[u]);
     const got=[...document.querySelectorAll('.journey-pre h4')];
     if(want.length!==got.length||got.some((el,i)=>el.textContent!==NODE[want[i]].t))throw Error(id+' 선수 개념');
     refs+=got.length;if(got.length)count++;
     check(id);
     R.i=cs.length-1;paintLesson();
     document.querySelector('.journey-show').click();
     const gap=document.querySelector('.course-gap');
     if(gap){
      gap.open=true;
      for(const h of gap.querySelectorAll('h4'))missing.add(h.textContent);
     }
     check(id);
    }
    return [count,refs,missing.size];
   });
   assert.deepEqual(stats,[3,3,10]);assert.deepEqual(errors,[]);
   console.log(width,stats,'OK');await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
