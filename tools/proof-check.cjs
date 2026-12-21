// 임시 기록에서 11번 그림과 문답, 확인 문제의 채점 기준을 검사한다.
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
   await p.goto(base+'study.html?lang=both#f-proof');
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
     for(const g of pane.querySelectorAll('figure.graph')){
      graphs++;
      const labels=()=>[...g.querySelectorAll('svg text')].map(n=>n.textContent.replaceAll('−','-').replace(/\s/g,''));
      const sliders=[...g.querySelectorAll('input[type=range]')];
      const set=(i,v)=>{
       sliders[i].value=v;
       sliders[i].dispatchEvent(new Event('input',{bubbles:true}));
      };
      if(graphs===1)for(let k=0;k<=4;k++)for(let l=0;l<=4;l++){
       set(0,k);set(1,l);
       verify(labels().at(-1)===(2*k+1)+'+'+(2*l+1)+'='+(2*k+2*l+2),'홀수 두 무리');
       verify(g.querySelectorAll('svg circle').length===2*k+2*l+2,'점 개수');
       samples++;
      }
      if(graphs===3)verify(labels().join(',')==='12분,18분,0,18,36','두 시계');
      if(graphs===4)for(let n=-15;n<=14;n++){
       set(0,n);
       const q=Math.floor(n/5),r=n-q*5;
       verify(labels().slice(-2).join(';')==='q='+q+',r='+r+';n='+n,'몫과 나머지 '+n);
       samples++;
      }
      if(graphs===6)for(let y=-4;y<=4;y+=.5){
       set(0,y);
       const paths=[...g.querySelectorAll('path')].map(p=>p.getAttribute('d'));
       verify(paths.length>=2&&paths.every(d=>d&&!/NaN|Infinity/.test(d)),'삼각 부등식 '+y);
       samples++;
      }
      if(graphs===7)for(let i=-20;i<=29;i++){
       const x=i/10;set(0,x);
       verify(labels().slice(-2).join(',')==='⌈x⌉='+Math.ceil(x)+',⌊x⌋='+Math.floor(x),'천장과 바닥 '+x);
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
    verify(ns.length===8&&ns.every(q=>q.tol===0),'개수 채점');
    localStorage.setItem('ng.quiz.round.f-proof',JSON.stringify({items:[...ns,...ns],i:0,scores:[]}));
    return {pages:cs.length,checks,examples,graphs,samples};
   });
   console.log(width,results);
   assert.deepEqual(results,{pages:76,checks:21,examples:[1,2,3,4],graphs:10,samples:122});
   await use('quiz');await use('start');
   for(const diff of [.001,0])for(const count of [11,10,840,5,3,-1,17,5]){
    await l('.answer-form input').fill(String(count+diff));await l('.answer-form button').click();
    assert.equal(await l('.pane-body h3').first().innerText(),diff?'다시 볼 문제':'맞았어');
    await use('next');
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
