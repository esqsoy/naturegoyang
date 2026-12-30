const advance=require('./read-step.cjs');
// 로컬로 만든 독립 웹앱에서만 실행한다. 개인 계정과 소장 자료는 쓰지 않는다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['127.0.0.1','localhost'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,1150]){
   const page=await browser.newPage({viewport:{width,height:844},hasTouch:width<980,isMobile:width<980,reducedMotion:'reduce'});
   const errors=[];
   page.setDefaultTimeout(5000);
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'study.html#f-algebra');
   const sel=s=>page.locator(s);
   await sel('.see').waitFor();
   const results=await page.evaluate(()=>{
    let states=0,seen=new Set(),intro=0;
    const bugs=[],q=s=>document.querySelector(s);
    for(const id of unitIds.filter(u=>[...ngVisual.scenes.keys()].some(k=>k===u||k.startsWith(u+'/')))){
     showUnit(id,true);
     const sv=UI.study,cs=readChunks(sv);
     for(const [j,c] of cs.entries()){
      const h=c.body?.trim().match(/^#### (.+)/)?.[1];
      const key=c.sec==='핵심 질문'?id:id+'/'+h;
      if(!ngVisual.scenes.has(key))continue;
      if(seen.has(key))bugs.push('repeat '+key);
      seen.add(key);
      if(id===key)intro++;
      sv.reader.i=j;paintLesson();
      const panel=q('.see');
      if(!panel||panel.dataset.visual!==key)throw Error(key+' missing');
      if(key===id&&!panel.querySelector('.see-lead .md')?.offsetHeight)bugs.push('본문 가림 '+id);
      for(let i=0;i<panel.stages.size;i++){
       panel.stages.move(i);
       const svg=q('.see-figure svg'),f=ngVisual.scenes.get(key).frame(i);
       // 수치와 단위 사이에 줄바꿈 방지 공백을 넣은 경우만 같은 글자로 본다.
       const spaces=s=>s.replaceAll('\u00a0',' ');
       if(!(svg?.getAttribute('aria-label')&&spaces(q('.see-note').textContent)===spaces(f.note)&&spaces(q('.see-prompt').textContent)===spaces(f.ask)))bugs.push(key+' 누락');
       if(panel.stages.current!==i||document.documentElement.scrollWidth>innerWidth+1)bugs.push(key+' overflow');
       const bounds=svg.getBoundingClientRect();
       for(const el of svg.querySelectorAll('text')){
        const a=el.getBoundingClientRect();
        if(a.left<bounds.left-1||a.right>bounds.right+1||a.top<bounds.top-1||a.bottom>bounds.bottom+1)bugs.push([key,i,el.textContent]);
       }
       // 같은 대상을 돌리거나 축을 바꾸었을 때 보존할 양도 좌표로 대조한다.
       if(key==='f-algebra/대각선을 수직선에 옮기면'){
        const d=svg.querySelector('[data-leg="diagonal"]'),x=d.x2.baseVal.value-50,y=152-d.y2.baseVal.value;
        const close=(a,b)=>Math.abs(a-b)<.001;
        if(d.x1.baseVal.value!==50||d.y1.baseVal.value!==152||!close(Math.hypot(x,y),116*Math.SQRT2)||
           !close(Math.atan2(y,x),[Math.PI/4,Math.PI/8,0][i]))bugs.push(key+' 길이 또는 회전각 '+i);
       }
       if(key==='f-ratio/가로 눈금에 어떤 수를 적을까?'){
        for(const x of [1,2,3]){
         const dot=svg.querySelector('[data-square="'+x+'"]');
         if((dot.cx.baseVal.value-165)/15!==(i?x*x:x)||(166-dot.cy.baseVal.value)/15!==x*x)
          bugs.push(key+' 좌표 '+i+'/'+x);
        }
       }
       if(key==='f-set/반대쪽 가지를 남겨도 될까?'){
        const dot=svg.querySelector('[data-input]'),x=(dot.cx.baseVal.value-170)/50,y=(160-dot.cy.baseVal.value)/31;
        if(x!==(i?-2:2)||y!==4||x*x!==y)bugs.push(key+' 가지 '+i);
       }
       if(key==='f-algebra'){
        const boxes=svg.querySelectorAll('[data-box]');
        if(boxes.length!==7||[...boxes].some(box=>box.querySelectorAll('.packet').length!==1||box.querySelectorAll('[data-pencil]').length!==2))bugs.push('상자 또는 연필 수');
        for(const box of boxes){
         const parcel=box.querySelector('.packet').getBoundingClientRect(),pen=box.querySelector('[data-pencil]').getBoundingClientRect();
         if((parcel.bottom<pen.top)!==(i>0))bugs.push('꺼낸 묶음 위치');
        }
       }
       if(key.startsWith('p-osc/')&&i===2){
        // 정상 응답을 수치로 훑어 두 극대 표시의 가로 위치와 비교한다.
        const slider=q('.see-tune input');
        for(let k=2;k<=13;k++){
         slider.value=k;slider.dispatchEvent(new Event('input',{bubbles:true}));
         const peaks=Array.from(document.querySelectorAll('.see-figure circle')).map(dot=>(dot.cx.baseVal.value-32)/138);
         const max=[0,0],at=[];
         for(let j=0;j<=20000;j++){
          const x=j/10000,y=1/Math.hypot(1-x*x,k*x/10);
          [y,x*x*y*y].forEach((z,l)=>{if(z>max[l]){max[l]=z;at[l]=x}});
         }
         if(peaks.length!==2||peaks.some((x,l)=>Math.abs(x-at[l])>.00006))bugs.push('공명 '+k);
        }
       }
       states++;
      }
      if(q('.see-go')||q('.rd-next').dataset.move!=='passage')bugs.push('마지막 그림 뒤 경로 '+key);
      panel.stages.move(0);
      if(panel.stages.current!==0)bugs.push('처음 그림으로 '+key);
     }
    }
    const unmounted=[...ngVisual.scenes.keys()].filter(k=>!seen.has(k));
    showUnit('f-algebra',true);
    return {width:innerWidth,units:intro,stories:seen.size,states,bugs,unmounted};
   });
   console.log(JSON.stringify(results));
   assert.equal(results.units,89);assert.equal(results.stories,149);assert.equal(results.states,443);assert.deepEqual(results.bugs,[]);assert.deepEqual(results.unmounted,[]);
   assert.equal(await sel('.see-cover,.see-sketch,.see-pen').count(),0);
   assert(await sel('.see-figure svg').isVisible());
   await sel('.rd-more').click();await sel('[data-act=rd-toc]').first().click();
   await sel('.idx-terms summary').click();
   const word=sel('.idx-terms button').filter({hasText:'분배 법칙'}).first();
   const dest=Number(await word.getAttribute('data-i'));
   await word.click();
   await sel('.term-found').first().waitFor();
   assert.equal(await page.evaluate(()=>UI.study.reader.i),dest);
   // 실제 이미지가 있는 열람본도 통신 실패 뒤에 단서와 표시가 남아야 한다.
   await page.route('**/img/cliff.png',route=>route.abort());
   await page.evaluate(()=>{
    ngVisual.cliff=true;showUnit('e-history',true);
    UI.study.reader.i=readChunks(UI.study).findIndex(c=>c.sec==='핵심 질문');paintLesson();
   });
   await page.waitForFunction(()=>ngVisual.cliff===false);
   for(let j=0;j<2;j++)await advance(page);
   assert.equal(await sel('.see-figure image').count(),0);
   assert(await sel('.see-figure path').count()>=2);
   assert.match(await sel('.see-figure').innerText(),/화강암 조각/);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
