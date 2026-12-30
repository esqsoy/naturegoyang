// 터치로 처음부터 따라간다. 아래에 남은 글과 바뀐 복습의 답이 건너뛰어지면 실패한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,375,768,1150]){
   const p=await browser.newPage({viewport:{width,height:720},isMobile:width<980,hasTouch:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base+'study.html?lang=both#f-algebra');
   const next=p.locator('.rd-next');
   await next.waitFor();await p.evaluate(()=>document.fonts.ready);
   const snapshot=()=>p.evaluate(async()=>{
    await new Promise(requestAnimationFrame);
    const q=s=>document.querySelector(s),b=q('.rd-body'),btn=q('.rd-next');
    const edge=q('.rd-navbar').getBoundingClientRect().top;
    return {i:UI.study.reader.i,step:q('.see-stage-name')?.innerText,label:btn.innerText,
     left:b.getBoundingClientRect().bottom-edge,edge,y:scrollY};
   });
   let moved=0,steps=[];
   for(let i=0;i<70;i++){
    const a=await snapshot();
    if(a.i>=3)break;
    if(a.step!==steps.at(-1))steps.push(a.step);
    if(a.left>1)assert.equal(a.label,'더 읽기');
    await next.tap();
    const b=await snapshot();
    if(a.label==='더 읽기'){
     assert.equal(a.i,b.i);assert.equal(a.step,b.step);
     assert(b.y>a.y&&b.y<=a.y+a.edge,'터치 뒤 본문 누락 또는 정지');moved++;
    }else{
     assert(a.left<=1&&(a.i!==b.i||a.step!==b.step),'끝에 도달했을 때 한 단계 이동');
    }
   }
   assert.equal((await snapshot()).i,3);
   assert.deepEqual(steps,['처음','꺼내기','남은 수','전체',undefined,'기준','절반','열 등분']);
   assert(moved>0);
   // 지난 판에서 같은 문제의 풀이를 열어 둔 상태가 새 문제의 답을 미리 열면 안 된다.
   await p.evaluate(()=>{
    const id='f-ratio',i=readChunks({id,lesson:{md:placeExamples(studyPages[id])}}).findIndex(c=>c.sec==='연결');
    localStorage.setItem('ng.journey.1',JSON.stringify({'f-algebra':{tried:true},[id]:{page:i,kind:'question',from:'f-algebra',open:true}}));
   });
   await p.reload();await next.waitFor();
   await p.evaluate(()=>{
    showUnit('f-ratio');
    UI.study.reader.i=readChunks(UI.study).findIndex(c=>c.sec==='연결');
    paintLesson();scrollToReader();
   });
   const answer=p.locator('.journey-answer');
   assert.equal(await answer.count(),1);
   assert(!await answer.isVisible());
   await p.locator('.journey-show').tap();assert(await answer.isVisible());
   assert.equal(await p.locator('[data-review=f-algebra] svg rect').count(),16);
   for(const lang of ['ko','en','both']){
    await p.locator('.rd-more').tap();await p.locator('[data-lang='+lang+']').tap();
    assert(await answer.isVisible());assert(await p.locator('.review-diagram').isVisible());
    const text=await answer.innerText();
    assert.equal(text.includes('152자루'),lang!=='en');assert.equal(text.includes('get 152'),lang!=='ko');
   }
   await p.locator('.rd-prev').tap();assert(!await answer.isVisible());
   assert.deepEqual(errors,[]);console.log(width,{moved});await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
