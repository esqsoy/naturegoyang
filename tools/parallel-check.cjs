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
   await p.goto(base+'study.html?lang=both#f-techn');
   assert(await l('.parallel-question').isVisible());
   await l('.rd-next').click();
   const range=l('.see-tune input');
   await range.press('ArrowRight');
   assert.equal(await range.inputValue(),'6');
   assert.match(await l('.see-figure').innerText(),/1\.82/);
   await l('[data-lang=en]').click();
   assert.equal(await range.inputValue(),'6');
   await l('.parallel-reveal').click();
   assert.match(await l('.see-prompt').innerText(),/가로로/);
   await l('.see-cover').click();assert(!await range.isVisible());
   await l('.see-cover').click();assert(await range.isVisible());
   await p.reload();assert.equal(await l('[data-lang=en]').getAttribute('aria-pressed'),'true');
   const summary=await p.evaluate(()=>{
    const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s));
    const tally={pairs:0,prompts:0,settings:0,graphs:0,samples:0,body:0};
    const check=where=>{
     if(q('code.tex,.katex-error,.g-err')||document.documentElement.scrollWidth>innerWidth+1)throw Error(where+' 수식 또는 너비');
    };
    for(const [id,pairs] of Object.entries(parallelText)){
     showUnit(id,true);
     const sv=UI.study,R=sv.reader,cs=readChunks(sv);
     R.i=cs.findIndex(c=>c.sec==='핵심 질문');paintLesson();
     const mode=m=>q('.parallel-mode [data-lang='+m+']').click();
     mode('ko');const original=q('.rd-body > .md').innerHTML;
     mode('both');check(id);
     if(qa('.parallel-en').length!==pairs.length||qa('.parallel-ko').length!==pairs.length)throw Error(id+' 번역 누락');
     tally.pairs+=pairs.length;
     for(const btn of qa('.see-step')){
      btn.click();
      if(!q('.parallel-question')?.textContent||!/[가-힣]/.test(q('.see-prompt').textContent))throw Error(id+' 그림 질문');
      tally.prompts++;
      const range=q('.see-tune:not([hidden]) input');
      if(range){
       for(let k=+range.min;k<=+range.max;k+=+range.step){
        range.value=k;range.dispatchEvent(new Event('input',{bubbles:true}));check(id);
        if(q('.see-figure').innerHTML.match(/NaN|Infinity|undefined/))throw Error(id+' 손잡이');
        if(!range.getAttribute('aria-valuetext'))throw Error(id+' 손잡이 이름');
        tally.settings++;
       }
      }
     }
     mode('en');
     if(qa('.parallel-ko').some(n=>n.offsetHeight))throw Error(id+' 가린 번역');
     for(const d of qa('.parallel-hint'))d.open=true;
     if(qa('.parallel-ko').some(n=>!n.offsetHeight))throw Error(id+' 번역 열기');
     mode('ko');
     if(q('.rd-body > .md').innerHTML!==original)throw Error(id+' 본문 복원');
     if(!parallelBody[id]&&!['f-techn','f-improp','f-ode'].includes(id))continue;
     const seen=new Set();
     for(const [j,c] of cs.entries()){
      R.i=j;
      if(parallelBody[id]&&j===cs.findIndex(x=>x.type==='check')){
       R.revealed=false;paintLesson();mode('both');
       if(!q('.cb-q .parallel-en')||q('.cb-a')||!q('#chk-form'))throw Error(id+' 풀이 미리 노출');
       q('#chk-typed').value='test';
       mode('en');mode('both');
       if(q('#chk-typed').value!=='test')throw Error(id+' 입력 사라짐');
       q('#chk-form').requestSubmit();
       if(!q('.cb-a .parallel-en'))throw Error(id+' 풀이 번역 누락');
      }else{R.revealed=true;paintLesson()}
      check(id+'/'+j);
      if(parallelBody[id]&&c.sec==='원리'&&q('.parallel-mode')){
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
   assert.equal(summary.pairs,128);assert.equal(summary.body,38);
   assert.equal(summary.prompts,109);assert.equal(summary.settings,266);assert(summary.graphs>=62);
   await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
