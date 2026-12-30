const advance=require('./read-step.cjs');
// Disposable profiles only. Do not point at the study service or a personal browser.
const {chromium}=require('playwright'), assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['127.0.0.1','localhost'].includes(new URL(base).hostname));
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 for(const width of [390,320,1150]){
   const p=await b.newPage({viewport:{width,height:844},isMobile:width<980,hasTouch:true});
   p.setDefaultTimeout(3500);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const l=s=>p.locator(s),click=async s=>{
    if(['.course-open','.record-open','[data-use="cards"]','[data-use="books"]','[data-use="quiz"]'].includes(s))await l('.rd-more').click();
    await l(s).click();
   },use=async id=>click('[data-use="'+id+'"]');
   const close=async()=>{await click('#tools-pane header button');await p.waitForFunction(()=>!document.querySelector('#tools-pane').open&&!UI.cs)};
   const fits=async()=>assert(await l('.pane-body').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await p.goto(base+'study.html');
   await click('.course-open');assert.equal(await l('.catalog button').count(),126);
   assert.equal(await l('.catalog button:enabled').count(),116);await fits();
   await l('.find-unit').fill('측정과 단위');await click('.catalog button');
   await l('.see[data-visual="f-measure"]').waitFor();
   for(const move of ['figure','figure','passage']){
     assert.equal(await l('.rd-next').getAttribute('data-move'),move);
     await advance(p);
   }
   await l('#rulelab').waitFor();
   await use('cards');await click('#reveal-form button');await click('[data-g="1"]');
   const answer=await l('.copy-key').innerText();
   await l('#card-copy').fill('오답');await l('#card-copy').press('Enter');
   await l('.copy-miss').waitFor();await fits();
   await l('#card-copy').fill(answer);await l('#card-copy').press('Enter');
   for(let i=0;i<3;i++){await click('#reveal-form button');await click('[data-g="3"]')}
   await l('#card-recall').fill(answer);await l('#card-recall').press('Enter');
   assert.equal(await p.evaluate(()=>Object.keys(cst('f-measure')).length),4);
   await close();
   assert(await l('#rulelab').isVisible());
   await p.reload();await use('cards');assert.equal(await p.evaluate(()=>Object.keys(cst('f-measure')).length),4);await close();
   await use('quiz');await use('start');
   for(let i=0;i<8;i++){
     const t=await p.evaluate(()=>{const q=JSON.parse(localStorage.getItem('ng.quiz.round.f-measure'));return q.items[q.i]});
     if(t.type==='mcq')await use('pick'+(i===0?(t.answer+1)%t.choices.length:t.answer));
     else if(t.type==='num'){await l('.answer-form input').fill(String(t.answer));await click('.answer-form button')}
     else {await l('.answer-form textarea').fill('스스로 쓴 설명');await click('.answer-form button');await use('yes')}
     await fits();await use('next');
   }
   assert.match(await l('.pane-body').innerText(),/7개 정답/);
   await use('more');await use('wrong');await close();
   await use('books');await fits();await use('pdf');await l('#library[open]').waitFor();
   await click('#library [data-action=close]');await close();
   await p.goto(base+'study.html#f-algebra');await use('books');
   await l('#tools-pane summary').first().click();await l('.book-mark').first().click();
   await close();await p.reload();await use('books');
   assert.equal(await l('.book-mark[aria-pressed=true]').count(),1);
   await close();await click('.record-open');await fits();await close();
   assert.deepEqual(errors,[]);console.log('OK',width);
   await p.close();
 }
 }finally{await b.close()}
})();
