// 임시 기록에서 10번 그림과 문답, 확인 문제의 채점 기준을 검사한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:54836/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const p=await browser.newPage({viewport:{width,height:780},isMobile:width<980,hasTouch:width<980});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(6000);
   const l=s=>p.locator(s),use=async id=>{
    if(id==='quiz')await l('.rd-more').click();
    await l('[data-use="'+id+'"]').click();
   };
   await p.goto(base+'study.html?lang=both#f-logic');
   await l('.see').waitFor();await p.evaluate(()=>document.fonts.ready);
   const results=await p.evaluate(()=>{
    const sv=UI.study,R=sv.reader,cs=readChunks(sv),examples=[];
    let graphs=0,checks=0,samples=0;
    const verify=(ok,s)=>{if(!ok)throw Error(s)};
    for(const [i,c] of cs.entries()){
     R.i=i;R.revealed=true;paintLesson();
     const pane=document.querySelector('.rd-body'),q=s=>pane.querySelector(s);
     const ex=c.body?.match(/^#### 예제 (\d+)\./)?.[1];
     if(ex)examples.push(+ex);
     if(c.type==='check')checks++;
     verify(q('.parallel-mode'),'병기 '+(i+1));
     if(i===0){
      const scene=q('.see');
      for(let j=0;j<scene.stages.size;j++){
       scene.stages.move(j);
       verify(q('.see-note .parallel-question')&&q('.see-prompt .parallel-question'),'그림 설명 '+j);
      }
     }
     if(c.sec==='흔한 오개념')verify(pane.querySelectorAll('.mis .parallel-en').length===6,'오개념 구분');
     for(const g of pane.querySelectorAll('figure.graph')){
      graphs++;
      const labels=[...g.querySelectorAll('svg text')].map(n=>n.textContent);
      if(graphs===1)verify(labels.join('')==='월화수목비취소','나흘 기록');
      if(graphs===3)verify(labels.slice(-4).join('')==='참거짓참참','취소 규칙');
      if(graphs===7)verify(labels.join('')==='현관긴 열쇠창고짧은 열쇠','열쇠 두 개');
      const input=g.querySelector('input[type=range]');
      if(!input)continue;
      for(let x=-3;x<=3;x+=.5){
       input.value=x;input.dispatchEvent(new Event('input',{bubbles:true}));
       const s=g.querySelector('.g-live-label')?.textContent.replaceAll('−','-').replace(/\s/g,'');
       verify(s==='('+x+','+(-x)+')','합이 0인 점 '+s+' / '+x);
       samples++;
      }
     }
    }
    const bank=QUIZ_BANK[sv.id];
    for(const q of bank.filter(q=>q.type==='mcq')){
     const item=drawQuiz(sv.id,[q])[0];
     verify(item.choices[item.answer]===q.choices[q.answer],q.id+' 보기 섞기');
    }
    const ns=bank.filter(q=>q.type==='num').map(q=>drawQuiz(sv.id,[q])[0]);
    verify(ns.length===6&&ns.every(q=>q.tol===0),'개수 채점');
    localStorage.setItem('ng.quiz.round.f-logic',JSON.stringify({items:[...ns,...ns],i:0,scores:[]}));
    return {pages:cs.length,checks,examples,graphs,samples};
   });
   console.log(width,results);
   assert.deepEqual(results,{pages:75,checks:21,examples:[1,2,3,4,5,6,7],graphs:9,samples:13});
   await use('quiz');await use('start');
   for(const diff of [.001,0])for(const count of [4,3,1,2,2,4]){
    await l('.answer-form input').fill(String(count+diff));await l('.answer-form button').click();
    assert.equal(await l('.pane-body h3').first().innerText(),diff?'다시 볼 문제':'맞았어');
    await use('next');
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
