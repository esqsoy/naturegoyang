// 8번 수업에서 선택한 각·성분을 실제로 그린 좌표와 대조한다.
const {chromium}=require('playwright'), assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const p=await browser.newPage({viewport:{width,height:844},hasTouch:width<980,isMobile:width<980});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base+'study.html?lang=both#f-vector');
   await p.locator('.see-stage').first().waitFor({timeout:6000});
   const result=await p.evaluate(()=>{
    const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
    const verify=(v,msg)=>{if(!v)throw Error(UI.study.reader.i+' '+msg)};
    const set=(input,v)=>{input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}))};
    const near=(a,b)=>Math.abs(a-b)<.02;
    for(let stage=0;stage<q('.see').stages.size;stage++){
     q('.see').stages.move(stage);
     verify(q('.see-prompt .parallel-question')&&q('.see-note .parallel-question'),'도입 병기');
    }
    const dial=q('.see-tune input');
    for(let a=90;a<=180;a+=5){
     set(dial,a);
     const dot=qa('.see-figure circle').at(-1);
     const x=+dot.getAttribute('cx'),y=+dot.getAttribute('cy'),d=Math.hypot(x-49,155-y)/40;
     const expected=Math.sqrt(18+18*Math.cos(a*Math.PI/180));
     const shown=a===90?'3√2 km':a===180?'0 km':'≈'+expected.toFixed(2)+' km';
     verify(near(Math.hypot(x-169,155-y),120)&&near(d,expected),'경로 '+a);
     verify(q('.see-figure').textContent.includes('6 km')&&dial.getAttribute('aria-valuetext').endsWith(shown),'두 거리 '+a);
    }
    set(dial,135);q('.see-cover').click();q('.see-cover').click();
    verify(+dial.value===135,'가린 뒤 복원');
    const sv=UI.study,cs=readChunks(sv),figs=[],checks=[];
    for(const [i,c] of cs.entries()){
     sv.reader.i=i;sv.reader.revealed=false;paintLesson();
     if(c.type==='check'){
      verify(q('.cb-q .parallel-en')&&!q('.cb-a'),'점검 선공개');checks.push(i);
      sv.reader.revealed=true;paintLesson();verify(q('.cb-a .parallel-en'),'풀이 누락');
     }
     for(const el of qa('.rd-body .katex,.rd-body .parallel-pair,.rd-body .md,.g-sl')){
      if(el.clientWidth)verify(el.scrollWidth<=el.clientWidth+2,'가로 넘침 '+el.textContent.slice(0,40));
     }
     for(const g of qa('.rd-body figure.graph')){
      const n=figs.length,slider=g.querySelector('input'),values=[];
      figs.push(values);
      if(!slider)continue;
      const orig=slider.value;
      for(let j=0;j<=Math.round((slider.max-slider.min)/+slider.step);j++){
       const a=+slider.min+j*slider.step;set(slider,a);values.push(a);
       const svg=g.querySelector('svg');
       verify(svg&&!/NaN|Infinity/.test(svg.outerHTML),'비정상 좌표');
       const t=svg.textContent.replaceAll('−','-');
       const fmt=x=>String(Math.round(x*100)/100);
       const rad=a*Math.PI/180;
       if(n===0)verify(t.includes('Q('+fmt(a+3)+', 3)')&&t.includes('3.61'),'평행이동');
       if(n===1)verify(t.includes(fmt(Math.sqrt(13+a*a))+' m'),'공간의 거리');
       if(n===2)verify(t.includes('|A+B| = '+fmt(Math.hypot(3+4*Math.cos(rad),4*Math.sin(rad)))),'합벡터');
       if(n===3){
        const vertical=a===90||a===270;
        verify(t.includes('0으로 나눌 수 없음')===vertical,'수직일 때의 분모 '+a);
        verify(!!svg.querySelector('line.g-c5.dash')!==vertical,'계산기 화살표 '+a);
        if(!vertical)verify(t.includes('tan⁻¹(Ay/Ax) = '+fmt(a<=89?a:a<270?a-180:a-360)+'°'),'계산기 각 '+a);
       }
       if(n===4)verify(t.includes('A cos θ = '+fmt(3*Math.cos(rad)))&&t.includes(' = '+fmt(12*Math.cos(rad))),'정사영 '+a);
       if(n===5)verify(t.includes('일 '+(2*a)+' J'),'일 '+a);
      }
      set(slider,orig);
     }
    }
    return [cs.length,checks.length,figs.map(v=>v.length)];
   });
   console.log(width,JSON.stringify(result));
   assert.deepEqual(result,[60,11,[51,7,181,361,181,7,0]]);
   assert.deepEqual(errors,[]);
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
