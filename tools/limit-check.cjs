// 임시 기록에서 15번 그림과 문답, 확인 문제의 채점 기준을 검사한다.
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
   await p.goto(base+'study.html?lang=both#f-limit');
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
      if(c.body?.includes('#### 친구가 오차를')){
       const band=name=>q('.see-figure [data-band="'+name+'"]');
       const checkBand=(n,zoom)=>{
        const e=n/100,h=band('output'),v=band('input');
        const near=(a,b)=>Math.abs(a-b)<1e-7;
        verify(near(h.height.baseVal.value/(1300*zoom),e),'주황 띠 반폭');
        verify(near(h.y.baseVal.value+h.height.baseVal.value/2,118),'출력 중심');
        if(j===0||j===2){verify(!v,'범위 먼저 노출');return}
        verify(near(v.width.baseVal.value/(4000*zoom),e/2),'초록 띠 반폭');
        verify(near(v.x.baseVal.value+v.width.baseVal.value/2,185),'입력 중심');
        const ends=q('.see-figure').querySelectorAll('circle[fill="white"]');
        verify(ends.length===2,'경계 두 점');
        ends.forEach((dot,k)=>{
         const dx=(dot.cx.baseVal.value-185)/(2000*zoom),dy=(118-dot.cy.baseVal.value)/(650*zoom);
         verify(near(2*dx,dy)&&near(dy,(k?1:-1)*e),'열린 경계 '+n);
        });
       };
       checkBand([10,10,1,1,6][j],j===3?10:1);
       if(j===4){
        const input=q('.see-tune input');
        for(let n=1;n<=10;n++){
         input.value=n;input.dispatchEvent(new Event('input',{bubbles:true}));
         checkBand(n,1);
         verify(input.getAttribute('aria-valuetext').includes(String(n/200)+' 미만'),'입력 거리 안내 '+n);
        }
       }
      }
      if(i===0&&j<3){
       const h=10**(-j-1),distance=2*(3+h)**2-18;
       verify(svg.textContent.includes(String(+(distance/h).toFixed(3))+' m/s'),'평균 빠르기 '+h);
      }
      if(c.body?.includes('#### 한 점에만')){
       const dots=svg.querySelectorAll('circle');
       verify(dots.length===(j===2?2:1)&&((dots[0].getAttribute('fill')==='white')===(j>0)),'빈 점 '+j);
       if(j===2)verify(dots[1].cy.baseVal.value<dots[0].cy.baseVal.value,'함숫값의 위치');
      }
     }
     for(const fig of pane.querySelectorAll('figure.graph')){
      graphs++;
      const input=fig.querySelector('input[type=range]');
      if(!input)continue;
      const all=sel=>[...fig.querySelectorAll(sel)];
      const near=(a,b,t=.16)=>Math.abs(a-b)<=t;
      const lo=+input.min,hi=+input.max,step=+input.step;
      for(let j=0;j<=Math.round((hi-lo)/step);j++){
       input.value=lo+j*step;input.dispatchEvent(new Event('input',{bubbles:true}));
       const n=+input.value,tag=i+'/'+n;
       const svg=fig.querySelector('svg'),box=svg.querySelector('clipPath rect').getBBox();
       const px=(x,a,b)=>box.x+box.width*(x-a)/(b-a);
       const py=(y,a,b)=>box.y+box.height*(b-y)/(b-a);
       const live=all('svg .g-live-label').map(el=>el.textContent);
       const pt=color=>fig.querySelector('circle.g-pt.g-c'+color);
       const test=(ok,why)=>verify(ok,why+' '+tag+' '+live.join(','));
       test(!/NaN|Infinity|undefined/.test(svg.outerHTML),'그림 계산');
       if(lo===-1){
        const mark=pt(3);
        test(!!mark===(n!==0)&&pt(1).classList.contains('open'),'빈 점');
        if(n){
         const v=(2*(3+n)**2-18)/n;
         test(near(mark.cx.baseVal.value,px(n,-1.25,1.25))&&near(mark.cy.baseVal.value,py(v,9,15)),'평균 빠르기');
         test(live[0]===String(+v.toFixed(2))+' m/s','표시값');
        }else test(svg.textContent.includes('0 / 0')&&!live.length,'0으로 나누기');
       }else if(hi===.6||live[0]?.startsWith('δ')){
        const time=hi===.6;
        const delta=time?n/2:Math.min(4-(2-n)**2,(2+n)**2-4);
        const band=fig.querySelector('rect.g-fill.g-c3').getBBox();
        test(near(band.width,box.width*2*delta/(time ? .84 : 10)),'입력 띠');
        test(near(band.x+band.width/2,time?px(0,-.42,.42):px(4,0,10)),'띠 중심');
        test(near(Number(live[0].split('=')[1]),delta,1e-8),'δ');
       }else if(lo===.1){
        for(const sign of [-1,1]){
         const p=pt(sign<0?5:3);
         test(near(p.cx.baseVal.value,px(sign*n/2,-1.2,1.2))&&near(p.cy.baseVal.value,py(sign<0?0:1,-.4,1.8)),'계단의 두 점');
        }
       }else if(lo===.05){
        const a=Math.sin(n),b=Math.tan(n);
        test(a<n&&n<b&&Math.cos(n)<a/n&&a/n<1,'부채꼴 부등식');
        const values=[a/2,n/2,b/2,a/n,Math.cos(n)];
        test(live.length===5&&live.every((v,k)=>near(Number(v.split('=')[1]),values[k],.005001)),'부채꼴 반올림');
       }else{
        test(lo===-.9,'조절 막대 범위');
        let a=1,b=2;
        for(let m=0;m<45;m++){
         const x=(a+b)/2;
         if(x**3+x-3<n)a=x;else b=x;
        }
        test(near(pt(3).cx.baseVal.value,px(a,.5,2.5))&&near(pt(3).cy.baseVal.value,py(n,-3.8,9)),'사잇값');
        test(near(Number(live[0].split('≈')[1]),a,.005001),'근의 근삿값');
       }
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
    verify(ns.length===8&&ns.every(q=>q.tol===0),'수치 채점');
    localStorage.setItem('ng.quiz.round.f-limit',JSON.stringify({items:[...ns,...ns],i:0,scores:[]}));
    return {pages:cs.length,checks,examples,graphs,samples,stages};
   });
   console.log(width,results);
   assert.deepEqual(results,{pages:93,checks:21,examples:[1,2,3],graphs:19,samples:402,stages:23});
   await use('quiz');await use('start');
   for(const diff of [.001,0])for(const count of [-3,3,5,-1,3.5,4,7,.125]){
    await l('.answer-form input').fill(String(count+diff));await l('.answer-form button').click();
    assert.equal(await l('.pane-body h3').first().innerText(),diff?'다시 볼 문제':'맞았어');
    await use('next');
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
