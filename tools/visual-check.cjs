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
      const steps=[...panel.querySelectorAll('.see-step')];
      for(const [i,step] of steps.entries()){
       step.click();
       const svg=q('.see-figure svg'),f=ngVisual.scenes.get(key).frame(i);
       if(!(svg?.getAttribute('aria-label')&&q('.see-note').textContent===f.note&&q('.see-prompt').textContent===f.ask))bugs.push(key+' 누락');
       if(q('.see-step[aria-pressed=true]')!==step||document.documentElement.scrollWidth>innerWidth+1)bugs.push(key+' overflow');
       const bounds=svg.getBoundingClientRect();
       for(const el of svg.querySelectorAll('text')){
        const a=el.getBoundingClientRect();
        if(a.left<bounds.left-1||a.right>bounds.right+1||a.top<bounds.top-1||a.bottom>bounds.bottom+1)bugs.push([key,i,el.textContent]);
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
      steps[0].click();
      if(steps[0].getAttribute('aria-pressed')!=='true')bugs.push('처음 그림으로 '+key);
     }
    }
    const unmounted=[...ngVisual.scenes.keys()].filter(k=>!seen.has(k));
    showUnit('f-algebra',true);
    return {width:innerWidth,units:intro,stories:seen.size,states,bugs,unmounted};
   });
   console.log(JSON.stringify(results));
   assert.equal(results.units,89);assert.equal(results.stories,112);assert.equal(results.states,336);assert.deepEqual(results.bugs,[]);assert.deepEqual(results.unmounted,[]);
   await sel('.see-cover').click();
   const canvas=sel('.see-sketch canvas');
   await canvas.scrollIntoViewIfNeeded();
   const box=await canvas.boundingBox();
   await page.mouse.move(box.x+15,box.y+20);await page.mouse.down();
   await page.mouse.move(box.x+95,box.y+60,{steps:7});await page.mouse.up();
   const hasInk=()=>canvas.evaluate(e=>e.getContext('2d').getImageData(0,0,e.width,e.height).data.some(x=>x));
   assert(await hasInk());await sel('.see-compare').click();
   assert(await hasInk());assert(await sel('.see-figure svg').isVisible());
   await sel('.see-cover').click();await sel('.see-pen button').first().click();assert(!await hasInk());
   await sel('.see-cover').click();
   await sel('[data-act=rd-toc]').first().click();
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
   await sel('.see-step').nth(2).click();
   assert.equal(await sel('.see-figure image').count(),0);
   assert(await sel('.see-figure path').count()>=2);
   assert.match(await sel('.see-figure').innerText(),/화강암 조각/);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
