const advance=require('./read-step.cjs');
// 첫 질문을 두 언어로 읽고 손잡이, 번역, 그림 단계가 서로 간섭하지 않는지 확인한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const p=await b.newPage({viewport:{width,height:844},hasTouch:width<980,isMobile:width<980});
   p.setDefaultTimeout(5000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const l=s=>p.locator(s);
   // 이전 문제를 풀어 본 빈 연습 기록에서 4~17번 연결 장의 복습 문장도 검사한다.
   await p.addInitScript(()=>localStorage.getItem('ng.journey.1')||localStorage.setItem('ng.journey.1',JSON.stringify({'f-algebra':{tried:true},'f-vector':{tried:true},'f-measure':{tried:true},'f-method':{tried:true},'f-ratio':{tried:true},'f-func':{tried:true},'f-sci':{tried:true},'f-trig':{tried:true},'c-matter':{tried:true},'f-logic':{tried:true},'f-proof':{tried:true},'b-life':{tried:true},'f-set':{tried:true},'f-induct':{tried:true}})));
   await p.goto(base+'study.html?lang=both#f-techn');
   assert(await l('.parallel-question').isVisible());
   await advance(p);
   const range=l('.see-tune input');
   await range.press('ArrowRight');
   assert.equal(await range.inputValue(),'6');
   assert.match(await l('.see-figure').innerText(),/1\.82/);
   await l('.rd-more').click();await l('[data-lang=en]').click();
   assert.equal(await range.inputValue(),'6');
   await l('.parallel-reveal').click();
   assert.match(await l('.see-prompt').innerText(),/가로로/);
   assert(await range.isVisible()&&await l('.see-figure svg').first().isVisible());
   await p.reload();assert.equal(await l('[data-lang=en]').getAttribute('aria-pressed'),'true');
   const summary=await p.evaluate(()=>{
    const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s));
    const tally={pairs:0,prompts:0,settings:0,graphs:0,samples:0,body:0};
    const check=where=>{
     if(q('code.tex,.katex-error,.g-err')||document.documentElement.scrollWidth>innerWidth+1)throw Error(where+' 수식 또는 너비');
    };
    // 한 화면의 기본 그림만 검사하면 조절 도중 겹치는 축 이름과 수치를 놓친다.
    function labels(where){
     const svg=q('.see-figure svg'),box=svg.getBoundingClientRect();
     const items=[...svg.querySelectorAll('text')].map(n=>[n.textContent,n.getBoundingClientRect()]);
     for(const [j,[t,a]] of items.entries()){
      if(a.left<box.left-1||a.top<box.top-1||a.right>box.right+1||a.bottom>box.bottom+1)throw Error(where+' 범위 '+t);
      for(const [u,b] of items.slice(j+1)){
       const dx=Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x);
       const dy=Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y);
       if(dx>1&&dy>1)throw Error(where+' 겹침 '+t+' / '+u);
      }
     }
    }
    function verifyValues(id,k){
     const text=qa('.see-figure text').map(t=>t.textContent);
     const expect=label=>{if(!text.includes(label))throw Error(id+'/'+k+' 예상값 '+label)};
     if(id==='c-matter'){
      const atoms=qa('.see-figure text').filter(n=>/^[HO]$/.test(n.textContent));
      for(const right of [false,true]){
       const side=atoms.filter(n=>(n.getBoundingClientRect().x>q('.see-figure svg').getBoundingClientRect().x+q('.see-figure svg').getBoundingClientRect().width/2)===right);
       if(side.map(n=>n.textContent).sort().join('')!=='HHHHOO')throw Error('물 분해 전후 원자 수');
      }
      expect(k?'산소':'수증기');
      if(k)expect('수소');
     }else if(id==='f-sci'){
      const power=String(k-10).replace(/[-0-9]/g,d=>d==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
      expect('10'+power+' m');
      const ticks=qa('.see-figure [data-mark]');
      const x=q('.see-figure [data-pointer]').cx.baseVal.value;
      if(ticks.length!==32||ticks[k].x1.baseVal.value!==x)throw Error(id+' 칸과 눈금 '+k);
     }else if(id==='f-odetwo'||id==='p-osc'){
      const dots=qa('.see-figure circle');
      const a=Math.cos(k*Math.PI/8),b=id==='p-osc'?2*a:Math.SQRT2*Math.sin(k*Math.PI/8+Math.PI/4);
      if(dots.length!==2||[a,b].some((v,j)=>Math.abs(dots[j].cx.baseVal.value-171-v*55)>.001))throw Error(id+' 추 위치 '+k);
     }else if(id==='c-mole'){
      const bars=qa('.see-figure rect');
      if(bars.length!==2*(k+1)||bars.some(r=>r.x.baseVal.value+r.width.baseVal.value>340))throw Error('질량 보존 또는 잘림 '+k);
     }else if(id==='f-stats'){
      const [a,b]=qa('.see-figure rect').map(r=>r.width.baseVal.value);
      if(Math.abs((a/b)**2-k)>.0001)throw Error('평균의 표준오차 '+k);
     }else if(id==='f-linalg'){
      const [a,b,c]=qa('.see-figure circle').map(r=>(179-r.cy.baseVal.value)/21);
      if(a+b!==c||c!==(text.includes('2p')?k+4:3))throw Error('높이의 합 '+k);
     }else if(id==='f-hyper'){
      const rise=(Math.exp(k/10)-1)*10/k;
      expect('상승 ÷ h ≈ '+Number(rise.toFixed(3)));
      expect('틈 ÷ h ≈ '+Number((rise-1).toFixed(3)));
     }else if(id==='f-series'){
      // 남은 길이를 반으로 줄여 계산하고, 색칠한 조각의 실제 폭을 더해 대조한다.
      let gap=1;
      for(let j=0;j<k;j++)gap/=2;
      const [strip,...pieces]=qa('.see-figure rect').map(r=>r.width.baseVal.value);
      if(pieces.length!==k||Math.abs(pieces.reduce((a,b)=>a+b,0)/strip+gap-1)>1e-7)throw Error('종이띠 '+k);
      expect('1/'+(1/gap)+' m');
     }else if(id==='f-complex'){
      let x=1,y=0;
      for(let j=0;j<k;j++)[x,y]=[-y,x];
      const tip=qa('.see-figure line').at(-1);
      if(Math.abs(tip.x2.baseVal.value-170-69*x)>.001||Math.abs(tip.y2.baseVal.value-110+69*y)>.001)throw Error('회전 '+k);
     }else if(id==='f-taylor'){
      const x=k/10,bound=x**5/120;
      if(Math.abs(Math.sin(x)-(x-x**3/6))>bound+1e-14)throw Error('사인 오차 '+k);
      expect('상한  x⁵/120 ≈ '+bound.toFixed(7));
     }else if(id==='f-optim'){
      const [sheet,...cuts]=qa('.see-figure rect').map(r=>r.width.baseVal.value);
      const side=cuts.pop()*18/sheet;
      if(cuts.length!==4||cuts.some(a=>a*18/sheet!==k)||side+2*k!==18)throw Error('네 귀퉁이 '+k);
      expect(side*side*k+' cm³');
     }else if(id==='f-rate'){
      const area=qa('.see-figure rect').reduce((v,r)=>v+r.width.baseVal.value*r.height.baseVal.value,0)/(240*120);
      const midpoint=2/3+1/(12*k*k);
      if(Math.abs(area-midpoint)>1e-6)throw Error('직사각형 합 '+k);
      if(Math.abs(+text.at(-1).match(/\d+\.\d+/)[0]-midpoint)>.0000051)throw Error('유량 '+k);
     }else if(id==='c-kinetics'){
      if(qa('.see-figure rect').length!==k*k)throw Error('대리석 한 층 '+k);
      expect('겉넓이의 합  '+Math.round(6*k**3/k**2)+' cm²');
     }
    }
    for(const [id,pairs] of Object.entries(parallelText)){
     showUnit(id,true);
     const sv=UI.study,R=sv.reader,cs=readChunks(sv);
     R.i=cs.findIndex(c=>c.sec==='핵심 질문');paintLesson();
     const mode=m=>q('.parallel-mode [data-lang='+m+']').click();
     mode('ko');const original=q('.see-lead .md').textContent;
     mode('both');check(id);
     if(qa('.parallel-en').length!==pairs.length||qa('.parallel-ko').length!==pairs.length)throw Error(id+' 번역 누락');
     tally.pairs+=pairs.length;
     for(let stage=0;stage<q('.see').stages.size;stage++){
      q('.see').stages.move(stage);
      if(!q('.parallel-question')?.textContent||!/[가-힣]/.test(q('.see-prompt').textContent))throw Error(id+' 그림 질문');
      tally.prompts++;labels(id+'/'+tally.prompts);
      const range=q('.see-tune:not([hidden]) input');
      if(range){
       for(let k=+range.min;k<=+range.max;k+=+range.step){
        range.value=k;range.dispatchEvent(new Event('input',{bubbles:true}));check(id);
        if(q('.see-figure').innerHTML.match(/NaN|Infinity|undefined/))throw Error(id+' 손잡이');
        if(!range.getAttribute('aria-valuetext'))throw Error(id+' 손잡이 이름');
        labels(id+'/'+tally.prompts+'/'+k);verifyValues(id,k);tally.settings++;
       }
      }
     }
     mode('en');
     if(qa('.parallel-ko').some(n=>n.offsetHeight))throw Error(id+' 가린 번역');
     for(const d of qa('.parallel-hint'))d.open=true;
     if(qa('.parallel-ko').some(n=>!n.closest('[hidden]')&&!n.offsetHeight))throw Error(id+' 번역 열기');
     mode('ko');
     if(q('.see-lead .md').textContent!==original)throw Error(id+' 본문 복원');
     if(!parallelBody[id]&&!['f-techn','f-improp','f-ode'].includes(id))continue;
     const seen=new Set();
     const full=['f-algebra','f-measure','f-method','f-ratio','f-func','f-sci','f-trig','f-vector','c-matter','f-logic','f-proof','b-life','f-set','f-induct','f-limit','e-sphere','f-deriv'].includes(id);
     const through=!parallelBody[id]?-1:full?cs.length-1:cs.findIndex(x=>x.type==='check');
     if(through<0&&parallelBody[id])throw Error(id+' 점검 범위');
     for(const [j,c] of cs.entries()){
      R.i=j;
      if(j<=through&&c.type==='check'){
       R.revealed=false;paintLesson();mode('both');
       if(!q('.cb-q .parallel-en')||q('.cb-a')||!q('#chk-form'))throw Error(id+' 풀이 미리 노출');
       q('#chk-typed').value='test';
       mode('en');mode('both');
       if(q('#chk-typed').value!=='test')throw Error(id+' 입력 사라짐');
       q('#chk-form').requestSubmit();
       if(!q('.cb-a .parallel-en'))throw Error(id+' 풀이 번역 누락');
      }else{R.revealed=true;paintLesson()}
      check(id+'/'+j);
      if(full&&!q('.parallel-mode'))throw Error(id+'/'+j+' 병기 버튼');
      if(parallelBody[id]&&(c.sec==='원리'||full)&&j<=through){
       if(q('.parallel-mode'))mode('both');
       const leftover=qa('.rd-body .md p,.rd-body figure.graph figcaption,.rd-body .md li:not(.mis),.rd-body .mis-o,.rd-body .mis-x,.rd-body .md td,.rd-body .md th,.rd-body .g-lk-w').find(n=>!n.closest('[data-pair-index],.recap > .eyebrow,.see,.parallel-pair,[data-scene]')&&/[가-힣]/.test(n.textContent));
       if(full&&q('.rd-body [data-scene]')){
        const lab=q('.rd-body [data-scene]');
        if(!lab.querySelector('.parallel-en'))throw Error(id+'/'+j+' 실습 병기');
        for(const n of lab.querySelectorAll('p:not(.parallel-en),li,blockquote,.ul-prompt')){
         if(!n.querySelector('.parallel-pair')&&!n.previousElementSibling?.classList.contains('parallel-pair'))throw Error(id+'/'+j+' 실습 원문 '+n.textContent.slice(0,24));
        }
       }
       if(full&&q('.see')){
        for(let stage=0;stage<q('.see').stages.size;stage++){
         q('.see').stages.move(stage);
         for(const part of ['.see-prompt','.see-note']){
          if(!q(part+' .parallel-question')||!/[가-힣]/.test(q(part).textContent))throw Error(id+'/'+j+' 그림 병기 '+part);
         }
        }
       }
       if(leftover)throw Error(id+'/'+j+' 대조하지 않은 원문 '+leftover.textContent.slice(0,24));
      }
      if(parallelBody[id]&&(c.sec==='원리'||full)&&q('.parallel-mode')){
       mode('both');check(id+'/'+j);
       for(const node of qa('[data-pair-index]')){
        const index=+node.dataset.pairIndex;
        if(node.querySelectorAll('.parallel-en').length!==parallelBody[id][index].length)throw Error(id+' 문장 수');
        seen.add(index);
       }
       mode('en');
       if(qa('.parallel-ko').some(n=>n.offsetHeight))throw Error(id+' 본문 번역 가리기');
       mode('ko');if(q('[data-pair-index]'))throw Error(id+' 본문 복원');
       mode('both');
      }
      for(const graph of qa('figure.graph[data-g]')){
       tally.graphs++;
       const verify=()=>{
        if(!graph.querySelector('svg')||graph.innerHTML.match(/\b(?:NaN|Infinity|undefined)\b/))throw Error(id+' 그래프 '+j);
        check(id+'/'+j);tally.samples++;
       };
       verify();
       for(const input of graph.querySelectorAll('input[type=range]')){
        const saved=input.value;
        for(const val of [input.min,(+input.max+ +input.min)/2,input.max,saved]){
         input.value=val;
         input.dispatchEvent(new Event('input',{bubbles:true}));verify();
        }
       }
      }
     }
     if(parallelBody[id]){
      const missing=parallelBody[id].map((v,i)=>i).filter(i=>!seen.has(i));
      if(missing.length)throw Error(id+' 본문 누락 '+missing);
      tally.body+=seen.size;
     }
    }
    return tally;
   });
   console.log(width,JSON.stringify(summary));assert.deepEqual(errors,[]);
   assert.equal(summary.pairs,323);assert.equal(summary.body,4457);
   assert.equal(summary.prompts,277);assert.equal(summary.settings,699);assert(summary.graphs>=188);
   await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
