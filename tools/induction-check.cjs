// 임시 기록에서 14번 그림과 문답, 확인 문제의 채점 기준을 검사한다.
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
   await p.goto(base+'study.html?lang=both#f-induct');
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
      if(c.body?.includes('#### 홀수를 더하면')){
       if(j<5){
        const tiles=[...svg.querySelectorAll('[data-tile]')];
        const filled=tiles.filter(t=>t.getAttribute('fill')!=='none');
        verify(filled.length===[1,4,9,16,24][j],'타일 수 '+j);
        verify(new Set(filled.map(t=>[t.getAttribute('x'),t.getAttribute('y')].join())).size===filled.length,'겹친 타일 '+j);
        verify(tiles.length-filled.length===[3,5,7,9,1][j],'다음 둘레와 빈 모서리 '+j);
       }else verify(svg.textContent.includes('k² + (2k + 1) = (k + 1)²'),'일반화');
      }
      if(c.body?.includes('#### 마지막 줄과')){
       verify(svg.querySelectorAll('rect').length===(j?15:10),'계단 전체');
       verify(svg.querySelectorAll('rect[fill="#a94316"]').length===(j?5:0),'다섯째 줄');
      }
      if(c.body?.includes('#### 책 네 권')&&j===2){
       const words=Array.from(svg.querySelectorAll('text'),n=>n.textContent);
       const tails=words.filter(v=>/^[ABCD]{3}$/.test(v));
       const orders=tails.map((v,n)=>'ABCD'[Math.floor(n/6)]+v);
       verify(new Set(orders).size===24&&orders.every(v=>[...v].sort().join('')==='ABCD'),'책 24가지 순서');
      }
     }
     for(const fig of pane.querySelectorAll('figure.graph')){
      graphs++;
      const input=fig.querySelector('input[type=range]');
      if(!input)continue;
      const all=sel=>[...fig.querySelectorAll(sel)];
      const near=(a,b)=>Math.abs(a-b)<.1;
      const live=()=>fig.querySelector('svg .g-live-label')?.textContent;
      for(let n=+input.min;n<=+input.max;n++){
       input.value=n;input.dispatchEvent(new Event('input',{bubbles:true}));
       const bars=all('rect.g-bar').map(r=>r.getBBox());
       if(+input.min===0){
        const ticks=all('.g-tk');
        const unit=bars[0].height/9;
        verify(bars.length===4&&near(bars.reduce((sum,r)=>sum+r.height,0)/unit,86),'첨자와 합');
        bars.forEach((r,k)=>{
         const tick=ticks.find(t=>t.textContent===String(k+1+n));
         verify(near(r.height/unit,(3+k)**2)&&near(r.x+r.width/2,+tick.getAttribute('x')),'막대 위치 '+n);
        });
       }else if(+input.max===8){
        const unit=bars[0].height;
        verify(bars.length===n&&bars.every((r,k)=>near(r.height/unit,k+1)),'계단 높이 '+n);
        const copy=all('path.g-fill.g-c2').map(r=>r.getBBox()).filter(r=>r.width>.01);
        verify(copy.length===n&&copy.every((r,i)=>near((r.height+bars[i].height)/unit,n+1)),'맞댄 높이 '+n);
        verify(live()===(n*(n-1)/2)+' + '+n+' = '+(n*(n+1)/2),'한 항 더하기 '+n);
       }else if(+input.min===1){
        const coords=c=>all('circle.g-pt.g-c'+c).map(e=>+e.getAttribute('cy'));
        const a=coords(1),b=coords(5),one=a[0]-b[0];
        const lines=all('line.g-line.g-c3');
        verify(a.length===5&&b.length===5&&one>0&&a.every((v,k)=>near(v-b[k],one)),'기저 오류');
        // 화면 좌표는 소수 첫째 자리로 반올림되므로 각 화살표와 해당 점을 직접 비교한다.
        verify(lines.length===2&&lines.every((v,i)=>{
         const ys=i?b:a;
         return +v.getAttribute('y1')===ys[n-1]&&+v.getAttribute('y2')===ys[n];
        }),'증가량 '+n+' '+JSON.stringify([a,b,lines.map(v=>v.outerHTML)]));
        verify(near((a[n-1]-a[n])/one,n+1),'합의 차 '+n);
       }else{
        const points=all('circle.g-pt.g-c0');
        verify(points.length===8&&all('circle.g-pt.g-c1').length===n,'귀납 가정 '+n);
        verify(fig.querySelector('circle.g-pt.g-c3').getAttribute('cx')===points[n].getAttribute('cx'),'목표 '+n);
        verify(live()==='P('+(n+1)+') ← P('+(n-1)+'), P('+n+')','앞 두 경우 '+n);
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
    localStorage.setItem('ng.quiz.round.f-induct',JSON.stringify({items:[...ns,...ns],i:0,scores:[]}));
    return {pages:cs.length,checks,examples,graphs,samples,stages};
   });
   console.log(width,results);
   assert.deepEqual(results,{pages:79,checks:20,examples:[1,2],graphs:8,samples:20,stages:21});
   await use('quiz');await use('start');
   for(const diff of [.001,0])for(const count of [38,105,42,63,210,49,19,5]){
    await l('.answer-form input').fill(String(count+diff));await l('.answer-form button').click();
    assert.equal(await l('.pane-body h3').first().innerText(),diff?'다시 볼 문제':'맞았어');
    await use('next');
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
