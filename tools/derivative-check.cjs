// 임시 기록에서 17번 그림과 문답, 확인 문제의 채점 기준을 검사한다.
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
   await p.goto(base+'study.html?lang=both#f-deriv');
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
       const close=(a,b)=>Math.abs(a-b)<1e-5;
       const at=(id,X,Y)=>{
        const el=svg.querySelector('[data-plot="'+id+'"]');
        verify(el&&close(+el.getAttribute('cx'),X)&&close(+el.getAttribute('cy'),Y),id+' '+x);
       };
       if(input.min==='-0.5'){
        // 좌표로 직접 구한 차와 그림의 두 변, 기울기, 계산식이 일치하는지 확인한다.
        const h=+input.value,t=1+h,ds=t**3-1;
        at('P',202,141);
        const sec=svg.querySelector('[data-plot="secant"]');
        if(!h){
         verify(!sec&&!svg.querySelector('[data-plot="Q"]')&&text.includes('0 ÷ 0')&&!/NaN|Infinity/.test(text),'겹친 두 점');
        }else{
         at('Q',42+160*t,177-36*t**3);
         const coords=(id)=>{const e=svg.querySelector('[data-plot="'+id+'"]');return ['x1','y1','x2','y2'].map(k=>+e.getAttribute(k))};
         const [x1,y1,x2,y2]=coords('secant');
         verify(close((y1-y2)/36/((x2-x1)/160),3+3*h+h**2),'할선 기울기 '+h);
         const [u,v,w,z]=coords('run'),[a,b,c,d]=coords('rise');
         verify(close(u,202)&&close(v,141)&&close(v,z)&&close(w,a)&&close(a,c)&&close(b,z)&&close((w-u)/160,h)&&close((b-d)/36,ds),'가로·세로 '+h);
         const f=n=>String(+n.toFixed(6)).replace('-','−');
         verify(text.includes(f(ds)+' ÷ '+(h<0?'('+f(h)+')':f(h))+' = '+f(ds/h)+' m/s'),'할선 계산 '+h);
        }
       }else if(input.min==='-2'){
        at('value',170+62*x,98-16*x*x);
        at('slope',170+62*x,174-13*(2*x));
       }else{
        const v=24.5-9.8*x,h=24.5*x-4.9*x*x;
        at('ball',88,189-4.8*h);
        verify(text.includes((v>0?'+':'')+String(+v.toFixed(2)).replace('-','−')+' m/s')&&text.includes('−9.8 m/s²'),'속도·가속도 '+x);
        // 숫자가 맞더라도 그림의 방향이 틀릴 수 있다. 화살표와 영점을 따로 확인한다.
        const arrow=X=>svg.querySelector('line[x1="'+X+'"][y1="110"][x2="'+X+'"]');
        verify(+arrow(286)?.getAttribute('y2')===157,'가속도 방향 '+x);
        if(v===0)verify(!arrow(189)&&svg.querySelector('circle[cx="189"][cy="110"]'),'꼭대기');
        else verify(close(+arrow(189)?.getAttribute('y2'),110-2.6*v),'속도 방향 '+x);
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
    localStorage.setItem('ng.quiz.round.f-deriv',JSON.stringify({items:[...ns,...ns],i:0,scores:[]}));
    return {pages:cs.length,checks,examples,graphs,samples,stages};
   });
   console.log(width,results);
   assert.deepEqual(results,{pages:61,checks:15,examples:[1,2,3,4],graphs:5,samples:59,stages:26});
   await use('quiz');await use('start');
   for(const diff of [.001,0])for(const count of [7.5,7,2*7+3*4,-1/4,-2,-10,20+5,4]){
    await l('.answer-form input').fill(String(count+diff));await l('.answer-form button').click();
    assert.equal(await l('.pane-body h3').first().innerText(),diff?'다시 볼 문제':'맞았어');
    await use('next');
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
