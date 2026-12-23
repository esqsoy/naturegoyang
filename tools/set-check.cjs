// 임시 기록에서 13번 그림과 문답, 확인 문제의 채점 기준을 검사한다.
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
   await p.goto(base+'study.html?lang=both#f-set');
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
      if(ex==='1'){
       const numbers=[...panel.querySelectorAll('svg text[fill="white"]')].map(n=>n.textContent).join('');
       verify(numbers===['34','12345','12','6'][j],'두 명단 '+j);
      }
      if(c.body?.includes('#### 세 자리로')&&j===2){
       const seen=[...panel.querySelectorAll('svg text')].map(n=>n.textContent);
       for(let k=0;k<8;k++){
        const code=k.toString(2).padStart(3,'0'),subset=[3,4,5].filter((_,n)=>k&(4>>n));
        verify(seen.includes(code+' → '+(k?'{'+subset.join(',')+'}':'∅')),'부분집합 '+code);
       }
      }
     }
     for(const fig of pane.querySelectorAll('figure.graph')){
      graphs++;
      const sliders=fig.querySelectorAll('input[type=range]'),[a,b]=sliders;
      if(!a)continue;
      const set=(el,x)=>{el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}))};
      if(b){
       // 왼쪽 끝을 포함하므로 음의 해가 끝점에 있을 때도 하나로 센다.
       for(let m=-12;m<=0;m++){
        set(a,m/4);
        for(let n=-8;n<=16;n++){
         set(b,n/4);
         const count=n<0?0:1+Number(n>0&&m*m>=4*n);
         verify(fig.querySelectorAll('circle.g-pt.g-c2').length===count,'제곱의 원상 '+m+'/4, '+n+'/4');
         samples++;
        }
       }
      }else if(+a.min===3.5){
       for(let d=35;d<=83;d++){
        set(a,d/10);
        const labels=Array.from(fig.querySelectorAll('svg text'),e=>e.textContent);
        verify(labels.length===4&&labels[3]===(d<=41?'B ⊆ A':d<73?'A ∩ B ≠ ∅':d===73?'|A ∩ B| = 1':'A ∩ B = ∅'),'원판 '+d+' '+labels);
        samples++;
       }
      }else{
       for(let x=-2;x<=6;x++){
        set(a,x);
        const nodes=Array.from(fig.querySelectorAll('svg .g-live-label'));
        verify(nodes.every(n=>n.getBoundingClientRect().width>0),'화살표 끝 숫자 숨김');
        const values=nodes.map(n=>Number(n.textContent.replace('−','-')));
        verify(values.join()===[x,x-1,3*(x-1),x,3*x,3*x-1].join(),'합성 순서 '+x+' '+values);
        verify(values[5]-values[2]===2,'합성의 차');
        samples++;
       }
      }
     }
    }
    const bank=QUIZ_BANK[sv.id];
    for(const q of bank.filter(q=>q.type==='mcq')){
     const item=drawQuiz(sv.id,[q])[0];
     verify(item.choices[item.answer]===q.choices[q.answer],q.id+' 보기 섞기');
    }
    const ns=bank.filter(q=>q.type==='num').map(q=>drawQuiz(sv.id,[q])[0]);
    verify(ns.length===7&&ns.every(q=>q.tol===0),'수치 채점');
    localStorage.setItem('ng.quiz.round.f-set',JSON.stringify({items:[...ns,...ns],i:0,scores:[]}));
    return {pages:cs.length,checks,examples,graphs,samples,stages};
   });
   console.log(width,results);
   assert.deepEqual(results,{pages:101,checks:21,examples:[1,2,3,4,5],graphs:13,samples:383,stages:19});
   await use('quiz');await use('start');
   for(const diff of [.001,0])for(const count of [5,64,3,4,3,63,.75]){
    await l('.answer-form input').fill(String(count+diff));await l('.answer-form button').click();
    assert.equal(await l('.pane-body h3').first().innerText(),diff?'다시 볼 문제':'맞았어');
    await use('next');
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
