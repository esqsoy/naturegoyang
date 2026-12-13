const {chromium}=require('playwright'),assert=require('node:assert/strict');
// Run against a disposable local preview. No account, uploaded PDF or saved session.
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 for(const width of [390,320,1150]){
  const p=await b.newPage({viewport:{width,height:844},hasTouch:true,isMobile:width<980});
  p.setDefaultTimeout(5000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const l=s=>p.locator(s),click=s=>l(s).click(),scene=()=>l('[data-scene]').getAttribute('data-scene');
  for(const key of ['length','units','cube','research','sugar','count','averages','cone','motion','time','space','slices','growth','cooling']){
   await p.goto(base+'study.html#'+key);assert.equal(await scene(),key);
   assert.equal(await l('.shelf').count(),1);
   let id='#'+({length:'rulelab',research:'frames-lab'}[key]||key+'-lab');
   await l(id).waitFor();
   if(key==='units'){
    await click('[data-step="10"]');await click('[data-op=multiply]');
    assert.equal(await l('#ul-slider').inputValue(),'10');
   }
   if(key==='cube'){
    await p.locator('summary').filter({hasText:'125개'}).click();
    await l('#layers-lab input').press('End');
    assert.match(await l('#layers-lab output').innerText(),/750 cm²/);
    if(process.env.SHOTS&&width===390)await l('#layers-lab').screenshot({path:'layers.png'});
   }
   if(key==='research'){
    const set=async d=>{await l(id+' input').first().fill('+2');await l(id+' input').last().fill(d);await click(id+' .go')};
    await set('2');assert(await l(id+' img').isVisible());await set('6');assert.match(await l(id+' output').innerText(),/맞아/);
   }
   if(key==='sugar'){
    await l(id+' button').nth(2).click();await click(id+' .check');assert.match(await l(id+' .result').innerText(),/온도/);
   }
   if(key==='count'){
    const station=i=>l('#count-lab .node').nth(i).click();
    for(const n of [3,4]){
     await l('#count-lab button').nth(n-3).click();
     for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j){await station(i);await station(j)}
     await station(0);await station(1);
     assert.equal(await l('#count-lab b').innerText(),'신호 '+n*(n-1)+'방향 · 통신선 '+n*(n-1)/2+'개');
    }
   }
   if(key==='averages'){
    assert.match(await l(id+' .prob').innerText(),/62.5%/);
    await l(id+' button').nth(1).click();await click(id+' .pick');
    assert.equal(await l(id+' .row i').count(),16);
    assert.match(await l(id+' .prob').innerText(),/7.68%/);
    assert.equal(await l(id+' rect').count(),17);
   }
   if(key==='cone'){
    assert.match(await l(id+' output').innerText(),/12.5%/);
    await l(id+' button').nth(1).click();
    assert.match(await l(id+' output').innerText(),/4.712/);
    await l('#cone-steps').press('ArrowRight');
    assert.match(await l(id+' output').innerText(),/2.356/);
    await l(id+' button').nth(2).click();
    assert.equal(await l(id+' .shape ellipse').count(),8);
    await l('#cone-height').press('Home');
    assert.equal(await l(id+' .shape ellipse').count(),0);
    await l('#cone-height').press('End');
   }
   if(key==='motion'){
    await l(id+' button').nth(1).click();assert.match(await l(id).getAttribute('data-observation'),/현재 3/);
   }
   if(['space','slices','cooling'].includes(key)){
    await l('[data-scene] img').evaluate(img=>img.decode());
    assert.equal(await l('[data-scene] img').evaluate(img=>img.naturalWidth),960);
   }
   if(key==='space'){
    const angle=l('#space-angle'),info=()=>l(id+' output').innerText();
    await click('[data-top]');await l(id+' [data-top][aria-pressed=true]').waitFor();
    await click('[data-swap]');assert.match(await info(),/넓이 1 · B × A · 아래쪽/);
    await angle.press('Home');assert.match(await info(),/영벡터/);
    for(let i=0;i<6;i++)await angle.press('ArrowRight');
    assert.match(await info(),/넓이 0.5/);
    await angle.press('End');assert.match(await info(),/영벡터/);
    for(let i=0;i<6;i++)await angle.press('ArrowLeft');
    assert.match(await info(),/넓이 0.5/);await click(id+' [data-reset]');
   }
   if(key==='slices'){
    await click(id+' [data-z="-3"]');assert.match(await l(id+' output').innerText(),/오른쪽 2/);
    await click(id+' [data-z="0"]');assert.match(await l(id+' output').innerText(),/왼쪽 2, 오른쪽 1/);
   }
   if(key==='growth'){
    const ratio=()=>l(id+' strong').innerText();
    assert.equal(await ratio(),'1/일');
    await click(id+' [data-gap="0.1"]');assert.equal(await ratio(),'0.718/일');
    await click(id+' [data-gap="0"]');assert.equal(await ratio(),'0.693/일');
    await l('#growth-t').press('End');assert.match(await l(id+' output').innerText(),/1.386/);
    await click(id+' [data-base="3"]');assert.equal(await ratio(),'1.099/일');
    await click(id+' [data-base="e"]');assert.equal(await ratio(),'1/일');
   }
   if(key==='cooling'){
    const result=()=>l(id+' output').innerText();
    for(const temp of [50,35,27.5,23.8]){
     await click(id+' [data-later]');assert((await result()).includes(temp+' °C'));
    }
    assert(await l(id+' [data-later]').isDisabled());
    await l('#cooling-t').evaluate(e=>{e.value=15.8;e.dispatchEvent(new Event('input',{bubbles:true}))});
    assert.match(await result(),/40\.1 °C/);
    await click(id+' [data-ahead]');assert.match(await result(),/39\.9 °C/);
    await click(id+' [data-back]');assert.match(await result(),/40\.1 °C/);
    await click(id+' [data-room="30"]');await click(id+' [data-start]');
    await click(id+' [data-later]');assert.match(await result(),/55 °C/);
   }
   if(key==='time'){
    await l(id+' button').last().click();assert.match(await l(id+' output').innerText(),/A 4 cm · B 7 cm/);
    await l('#time-slider').press('ArrowRight');assert.equal(await scene(),'time');await l('#time-slider').press('ArrowLeft');
    assert.equal(await l('#time-lab .balls g').first().getAttribute('transform'),'translate(164 0)');
    if(process.env.SHOTS&&width===390)await l('#time-lab').screenshot({path:'compare.png'});
    await l('#chat-input').fill('다시 생각할 질문');await p.getByText('여기에 메모',{exact:true}).click();
    assert.match(await l('#fix-notes').innerText(),/A 4 cm/);
    await click('.rd-next');assert.equal(await l('[data-scene]').count(),0);
    await p.getByText('이 장 다시 보기',{exact:true}).click();assert.equal(await scene(),'time');
   }
   if(width===390&&process.env.SHOTS)await l(id).screenshot({path:key+'.png'});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  // Verify the numerical readouts at the extremes, then at the optimum.
  for(const [key,checks] of [['averages',[[0,2,.5,1.5,1,2]]],['cone',[[0,0,1.5,2,3,4],[0,3,2,1.5,4,0]]]]){
   await p.goto(base+'study.html#'+key);
   const graphs=await p.evaluate(()=>readChunks(UI.study).map((c,i)=>String(c.body).includes('```graph')?i:-1).filter(i=>i>=0));
   assert.equal(graphs.length,checks.length);
   for(const [j,i] of graphs.entries()){
    await p.evaluate(i=>{UI.study.reader.i=i;paintLesson()},i);
    const vals=checks[j];
    for(let k=0;k<vals.length;k+=2){
     await l('.rd-body input[data-gv]').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},vals[k]);
     const label=l(width<720?'.rd-body .g-readout':'.rd-body .g-live-label');
     assert(await label.isVisible());
     assert.equal(Number((await label.textContent()).match(/[0-9.]+/)[0]),vals[k+1]);
    }
   }
  }
  await p.goto(base+'study.html#length');
  await p.evaluate(()=>{const s=UI.study; s.reader.i=readChunks(s).findIndex(c=>c.type==='check');paintLesson()});
  await l('#chk-typed').fill('내 예측');await l('#chk-typed').press('Enter');
  assert.match(await l('.cb-typed').innerText(),/내 예측/);
  // Walk actual next buttons, including unit boundaries. An omitted scene or a
  // loop must fail even if each direct URL works.
  if(width<980){
   await p.goto(base+'study.html#length');
   const seen=[],scenes=[];
   for(let i=0;i<400;i++){
    const row=await p.evaluate(()=>[UI.study.id+':'+UI.study.reader.i,openingKey(UI.study),
      document.documentElement.scrollWidth<=innerWidth,!document.querySelector('.katex-error,code.tex,.g-err'),
      document.querySelector('.rd-next').disabled]);
    assert(!seen.includes(row[0])&&row[2]&&row[3],JSON.stringify(row));seen.push(row[0]);
    if(row[1])scenes.push(row[1]);
    if(row[4])break;
    await click('.rd-next');
   }
   assert(await l('.rd-next').isDisabled());
   assert.deepEqual(scenes,['length','units','cube','research','sugar','count','averages','cone','motion','time','space','slices','growth','cooling']);
   console.log('pages',seen.length);
   await p.reload();assert(await l('.rd-next').isDisabled());
  }
  await p.goto(base+'#research');await l('#frames-lab').waitFor();
  assert.deepEqual(errors,[]);console.log('OK',width);await p.close();
 }
 }finally{await b.close()}
})()
