// 임시 기록에서 12번 그림과 문답, 확인 문제의 채점 기준을 검사한다.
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
   await p.goto(base+'study.html?lang=both#b-life');
   await l('.see').waitFor();await p.evaluate(()=>document.fonts.ready);
   const results=await p.evaluate(async()=>{
    const sv=UI.study,R=sv.reader,cs=readChunks(sv),examples=[];
    let graphs=0,checks=0,samples=0,photos=0,stages=0;
    const verify=(ok,s)=>{if(!ok)throw Error(s)};
    for(const [i,c] of cs.entries()){
     R.i=i;R.revealed=true;paintLesson();
     const pane=document.querySelector('.rd-body'),q=s=>pane.querySelector(s);
     const ex=c.body?.match(/^#### 예제 (\d+)\./)?.[1];
     if(ex)examples.push(+ex);
     if(c.type==='check')checks++;
     verify(q('.parallel-mode'),'병기 '+(i+1));
     const panel=q('.see');
     if(panel)for(let j=0;j<panel.stages.size;j++){
      panel.stages.move(j);stages++;
      verify(q('.see-note .parallel-question')&&q('.see-prompt .parallel-question'),'그림 병기 '+i+'/'+j);
      if(ex==='1'&&j===2){
       const labels=Array.from(panel.querySelectorAll('svg text'),e=>e.textContent);
       verify(labels.includes('2 / 10')&&labels.includes('8 / 10'),'두 세대의 비율');
       verify(panel.querySelectorAll('svg path[fill="#9c5228"]').length===10,'갈색 개체 수');
      }
      if(ex==='2'){
       const radii=Array.from(panel.querySelectorAll('svg>circle[cx="124"]'),e=>+e.getAttribute('r'));
       verify(String(radii)===String([116,78,42].slice(2-j)),'연못의 세 범위 '+j);
      }
     }
     for(const fig of pane.querySelectorAll('figure.graph')){
      if(fig.matches('.g-photo')){
       const img=fig.querySelector('img');img.loading='eager';await img.decode();
       verify(img.naturalWidth>0&&img.alt&&fig.querySelector('.g-credit a')&&fig.querySelector('figcaption .parallel-en'),'사진 '+i);
       photos++;continue;
      }
      graphs++;
      const input=fig.querySelector('input[type=range]');
      if(!input){
       const labels=Array.from(fig.querySelectorAll('svg text'),e=>e.textContent);
       verify(labels.join('')==='AB하마고래붕어','공통 조상');continue;
      }
      for(let r=12;r<=34;r++){
       input.value=r;input.dispatchEvent(new Event('input',{bubbles:true}));
       const path=n=>fig.querySelector('path.g-c'+n);
       const core=path(1),water=path(2),start=water.getPointAtLength(0).y;
       const perDegree=(start-core.getPointAtLength(0).y)/17;
       const final=20+(start-water.getPointAtLength(water.getTotalLength()).y)/perDegree;
       verify(Math.abs(final-(20+(r-20)*(1-Math.exp(-100/30))))<.06,'물 온도 '+r);
       verify(core.getBBox().height<.1&&+fig.querySelector('output').value===r,'체온과 설정값 '+r);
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
    verify(ns.length===5&&ns.every(q=>q.tol===0),'개수 채점');
    localStorage.setItem('ng.quiz.round.b-life',JSON.stringify({items:[...ns,...ns],i:0,scores:[]}));
    return {pages:cs.length,checks,examples,graphs,samples,photos,stages};
   });
   console.log(width,results);
   assert.deepEqual(results,{pages:54,checks:15,examples:[1,2,3],graphs:2,samples:23,photos:4,stages:9});
   await use('quiz');await use('start');
   for(const diff of [.001,0])for(const count of [40,10,3,4,6]){
    await l('.answer-form input').fill(String(count+diff));await l('.answer-form button').click();
    assert.equal(await l('.pane-body h3').first().innerText(),diff?'다시 볼 문제':'맞았어');
    await use('next');
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
