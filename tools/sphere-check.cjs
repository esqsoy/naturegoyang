// 임시 기록에서 16번 그림과 문답, 확인 문제의 채점 기준을 검사한다.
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
   await p.goto(base+'study.html?lang=both#e-sphere');
   await l('.see').waitFor();await p.evaluate(()=>document.fonts.ready);
   const results=await p.evaluate(async()=>{
    const sv=UI.study,R=sv.reader,cs=readChunks(sv),examples=[];
    let graphs=0,checks=0,samples=0,stages=0;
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
      const svg=q('.see-figure svg');
      verify(svg?.getBoundingClientRect().width>0&&!q('.see-cover,.see-sketch'),'그림 표시 '+i+'/'+j);
      const input=q('.see-tune:not([hidden]) input');
      if(!input)continue;
      const initial=input.value;
      for(let x=+input.min;x<=+input.max;x+=+input.step){
       input.value=x;input.dispatchEvent(new Event('input',{bubbles:true}));
       const svg=q('.see-figure svg'),text=svg.textContent;
       if(+input.max===200){
        verify(text.includes('약 '+Math.round(x*3480/6371)+' cm'),'핵 지름 '+x);
        verify(text.includes((x*10*35/12742).toFixed(2)+' mm'),'지각 두께 '+x);
       }else{
        const a=14*Math.exp(-x/3);
        verify(text.includes(x+' m  ±'+a.toFixed(2)+' °C'),'지중 온도 '+x);
        // 그림의 두 번째 곡선은 연평균을 뺀 값이다. 표지 숫자와 독립적으로 검산한다.
        const curve=[...svg.querySelectorAll('path')].at(-1);
        const pairs=curve.getAttribute('d').match(/-?[\d.]+/g).map(Number);
        verify(pairs.length===242,'가로 눈금');
        for(let j=0;j<=120;j++){
         const phase=(1+j/10-7.5)*Math.PI/6-x/3;
         verify(Math.abs(pairs[2*j]-45-2.2*j)<.01&&Math.abs((112-pairs[2*j+1])/4.4-a*Math.cos(phase))<.002,'온도 곡선 '+x+' / '+j);
        }
       }
       samples++;
      }
      input.value=initial;input.dispatchEvent(new Event('input',{bubbles:true}));
     }
     for(const photo of pane.querySelectorAll('img')){
      photo.loading='eager';await photo.decode();
      verify(photo.naturalWidth>0&&photo.alt,'사진 '+i);
     }
     graphs+=pane.querySelectorAll('figure[data-g]').length;
     for(const eq of pane.querySelectorAll('.katex')){
      verify(!eq.classList.contains('k-wide')&&(!eq.clientWidth||eq.scrollWidth<=eq.clientWidth+2),'수식 너비 '+i);
     }
    }
    const bank=QUIZ_BANK[sv.id];
    for(const q of bank.filter(q=>q.type==='mcq')){
     const item=drawQuiz(sv.id,[q])[0];
     verify(item.choices[item.answer]===q.choices[q.answer],q.id+' 보기 섞기');
    }
    const ns=bank.filter(q=>q.type==='num').map(q=>drawQuiz(sv.id,[q])[0]);
    verify(ns.length===8&&ns.every(q=>q.tol===0),'수치 채점');
    localStorage.setItem('ng.quiz.round.e-sphere',JSON.stringify({items:[...ns,...ns],i:0,scores:[]}));
    return {pages:cs.length,checks,examples,graphs,samples,stages};
   });
   console.log(width,results);
   assert.deepEqual(results,{pages:34,checks:8,examples:[1,2],graphs:4,samples:32,stages:20});
   await use('quiz');await use('start');
   for(const diff of [.001,0])for(const count of [15-9,20-8,5+6,5100-2900,30/15,1360/4,4.7e13/1e12,25*(500-100)/1000]){
    await l('.answer-form input').fill(String(count+diff));await l('.answer-form button').click();
    assert.equal(await l('.pane-body h3').first().innerText(),diff?'다시 볼 문제':'맞았어');
    await use('next');
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
