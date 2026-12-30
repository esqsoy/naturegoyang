const advance=require('./read-step.cjs');
// 그림 속 점 조작은 눈금·키보드와 같은 값을 가리켜야 한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const touch=width<980;
   const page=await browser.newPage({viewport:{width,height:844},isMobile:touch,hasTouch:touch});
   const dev=touch?await page.context().newCDPSession(page):null;
   page.setDefaultTimeout(4500);
   const errors=[];page.on('pageerror',err=>errors.push(err.message));
   const l=s=>page.locator(s);
   await page.goto(base+'study.html?lang=en#f-linmap');
   const jump=async(id,heading)=>{
    await page.evaluate(([id,h])=>{
     showUnit(id,true);
     UI.study.reader.i=readChunks(UI.study).findIndex(c=>h?c.body?.trim().startsWith('#### '+h):c.sec==='핵심 질문');
     paintLesson();
    },[id,heading]);
   };
   const range=l('.see-tune input');
   for(const [id,k,dx,dy] of [['f-linmap',-2,0,-76],['f-inner',8,-38.4,19.2],['f-eigen',10,0,-17],['e-surface',80,102,0]]){
    await jump(id,id==='e-surface'?'두 시기에 본 물길':'');
    for(let j=0;j<(id==='e-surface'?2:1);j++)await advance(page);
    await l('.parallel-reveal').click();
    await l('.see-figure').evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
    const box=await l('.see-grip').boundingBox(),scale=(await l('.see-figure').boundingBox()).width/340;
    async function pointer(t){
     const x=box.x+box.width/2+t*dx*scale,y=box.y+box.height/2+t*dy*scale;
     if(dev){
      const type=t===0?'touchStart':t>1?'touchEnd':'touchMove';
      await dev.send('Input.dispatchTouchEvent',{type,touchPoints:t>1?[]:[{x,y}]});
     }else{
      if(t<=1)await page.mouse.move(x,y);
      if(t===0)await page.mouse.down();
      if(t>1)await page.mouse.up();
     }
    }
    for(const t of [0,.35,.7,1,2])await pointer(t);
    assert.equal(+await range.inputValue(),k,id+' '+width);
    assert.match(await l('.see-prompt').innerText(),/[가-힣]/);
    await range.press('ArrowLeft');assert.equal(+await range.inputValue(),k-1);
    await range.press('ArrowRight');assert.equal(+await range.inputValue(),k);
    const before=await l('.see-figure svg').first().getAttribute('aria-label');
    assert(await l('.see-grip').isVisible());
    await range.press('ArrowLeft');await range.press('ArrowRight');
    assert.equal(await l('.see-figure svg').first().getAttribute('aria-label'),before);
    assert.equal(+await range.inputValue(),k);
    const counts=await page.evaluate(()=>{
     const panel=document.querySelector('.see'),range=panel.querySelector('input[type=range]');
     const key=panel.dataset.visual;
     const image=panel.querySelector('image');
     let count=0;
     for(let k=+range.min;k<=+range.max;k++){
      range.value=k;range.dispatchEvent(new Event('input',{bubbles:true}));
      const s=panel.querySelector('.see-figure svg'),g=panel.querySelector('.see-grip').getBoundingClientRect();
      const b=s.getBoundingClientRect();
      const x=340*(g.x+g.width/2-b.x)/b.width,y=340*(g.y+g.height/2-b.y)/b.width;
      const close=(u,v)=>Math.abs(u-v)<.1;
      if(key==='f-linmap'&&(!close(x,126)||!close(y,194-38*(2-k/2))))throw Error('절편');
      if(key==='f-inner'&&(!close(x,138+48*(1-k/5))||!close(y,187-48*(2-k/10))))throw Error('옆변');
      if(key==='f-eigen'&&(!close(x,140)||!close(y,167-34*k/10)))throw Error('고유벡터');
      if(key.includes('물길')){
       const cut=s.querySelector('[data-crop]');
       if(!close(x,3.4*k)||!close(cut.width.baseVal.value,x))throw Error('비교선 '+k);
       // 안쪽 SVG의 바깥 상자는 화면 밖 원본까지 포함한다. 실제로 찍히는 영상의 순서를 확인한다.
       if(image)for(const t of [.055,.255,.505,.755,.955]){
        const target=document.elementsFromPoint(b.x+b.width*t,b.y+b.width*.24).find(el=>el.matches('image[data-mamore]'));
        if(!target||target.getAttribute('href')!==(t*100<k?'img/mamore85.jpg':'img/mamore14.jpg'))throw Error('영상 경계 '+k+' / '+t);
       }
       if(image!==panel.querySelector('image'))throw Error('슬라이더가 영상을 교체함');
      }
      if(document.documentElement.scrollWidth>innerWidth+1)throw Error(key+' 가로 넘침');
      count++;
     }
     return count;
    });
    console.log(width,id,counts);
   }
   for(const [slug,part] of [['river-bend','모래톱과 깎인 둑'],['mamore','두 시기에 본 물길']]){
    await page.goto(base+'study.html?lang=both#'+slug);
    await l('[data-visual="e-surface/'+part+'"]').waitFor();
    assert.equal(await l('.see').evaluate(n=>n.stages.current),0);
    await advance(page);
    await advance(page);
    assert(await l('.see').evaluate(n=>n.stages.current===n.stages.size-1));
    if(await page.evaluate(()=>ngVisual.mamore)){
     const sources=await l('.see-figure image').evaluateAll(list=>list.map(n=>n.getAttribute('href')));
     assert.equal(sources.length,slug==='mamore'?2:1);
     const sizes=await page.evaluate(list=>Promise.all(list.map(async src=>{
      const img=new Image();img.src=src;await img.decode();return [img.naturalWidth,img.naturalHeight];
     })),sources);
     assert.deepEqual(sizes,slug==='mamore'?[[2000,3000],[2000,3000]]:[[1536,1024]]);
    }
   }
   if(await page.evaluate(()=>ngVisual.mamore)){
    await page.route('**/img/mamore14.jpg',r=>r.abort());
    await page.reload();await jump('e-surface','두 시기에 본 물길');
    for(let j=0;j<2;j++)await advance(page);
    await page.waitForFunction(()=>ngVisual.mamore===false);
    assert.match(await l('.see-figure').innerText(),/모식도/);
    assert.equal(await l('.see-figure image').count(),0);
   }
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
