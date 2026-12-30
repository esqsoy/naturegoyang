// 읽기 도구를 열고 닫은 뒤, 같은 본문에서 입력과 스페이스가 이어지는지 확인한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['127.0.0.1','localhost'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const mobile=width<=980,errors=[];
   const p=await browser.newPage({viewport:{width,height:844},isMobile:mobile,hasTouch:mobile});
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
   const l=s=>p.locator(s),click=s=>mobile?l(s).tap():l(s).click();
   const menu=()=>click('.rd-more'),key=k=>p.keyboard.press(k);
   const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&
    [...document.querySelectorAll('.rd-nav button,dialog[open]')].every(n=>n.scrollWidth<=n.clientWidth+1));
   const clear=async()=>assert.equal(await l('dialog[open]').count(),0);
   const go=async i=>p.evaluate(i=>{UI.study.reader.i=i;paintLesson();scrollToReader()},i);
   await p.goto(base+'study.html?lang=both#f-proof');
   await l('.rd-more').waitFor();await p.evaluate(()=>document.fonts.ready);
   assert(await l('.study-head').isVisible());
   assert(!await l('.parallel-mode').isVisible());
   assert(!await l('.rd-bar').isVisible());
   const labels=await l('.rd-nav button').allTextContents();
   assert.deepEqual(labels.slice(0,3),['⋯','질문','이전']);
   assert.equal(labels.length,4);assert(['더 읽기','다음'].includes(labels[3]));
   await go(2);
   assert(!await l('.study-head').isVisible());
   assert((await l('.rd-body .parallel-en').first().boundingBox()).y<135);
   assert(await fits());
   await menu();assert(await fits());
   await click('[data-lang=en]');await clear();
   assert.equal(await l('.parallel-ko:visible').count(),0);
   await menu();await click('[data-use=quiz]');
   await click('#tools-pane header button');await clear();
   await key('Space');await clear();
   assert.equal(await p.evaluate(()=>UI.study.reader.i),3);
   if(!mobile){
    await p.waitForFunction(()=>getComputedStyle(document.querySelector('.rd-navbar')).opacity==='0');
    await p.mouse.move(12,100);
    await p.waitForFunction(()=>getComputedStyle(document.querySelector('.rd-navbar')).opacity==='1');
   }
   await l('.rd-more').focus();await key('Enter');await key('Escape');await clear();
   assert(await l('.rd-more').evaluate(b=>b===document.activeElement));
   await go(4);
   await l('#chk-typed').fill('내 답 42');
   await menu();await click('[data-lang=both]');
   assert.equal(await l('#chk-typed').inputValue(),'내 답 42');
   await menu();await click('[data-act=rd-toc]');
   assert(await l('.rd-bar').isVisible());assert(await fits());
   await click('.rd-next');assert.equal(await l('#chk-typed').inputValue(),'내 답 42');
   await click('.rd-ask');await l('#chat-input').fill('질문 초안');
   if(mobile){
    await click('#reading-notes header button');await clear();
    await key('Space');await clear();
    await click('.rd-ask');assert.equal(await l('#chat-input').inputValue(),'질문 초안');
    await key('Escape');await clear();
   }
   await go(1);await p.evaluate(()=>window.scrollTo(0,180));
   const old=await p.evaluate(()=>scrollY);
   await menu();await click('#reading-options header button');
   assert.equal(await p.evaluate(()=>scrollY),old);
   await go(0);assert(await l('.study-head').isVisible());
   assert.deepEqual(errors,[]);await p.close();console.log('OK',width);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
