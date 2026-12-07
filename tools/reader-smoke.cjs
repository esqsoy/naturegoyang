const {chromium}=require('playwright'),assert=require('node:assert/strict');
// Run against a disposable local preview. No account, uploaded PDF or saved session.
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 for(const width of [390,320,1150]){
  const p=await b.newPage({viewport:{width,height:844},hasTouch:true,isMobile:width<980});
  p.setDefaultTimeout(3500);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const l=s=>p.locator(s),click=s=>l(s).click(),scene=()=>l('[data-scene]').getAttribute('data-scene');
  for(const key of ['length','units','cube','research','sugar','count','motion','time']){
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
   if(key==='motion'){
    await l(id+' button').nth(1).click();assert.match(await l(id).getAttribute('data-observation'),/현재 3/);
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
  await p.goto(base+'study.html#length');
  await p.evaluate(()=>{const s=UI.study; s.reader.i=readChunks(s).findIndex(c=>c.type==='check');paintLesson()});
  await l('#chk-typed').fill('내 예측');await l('#chk-typed').press('Enter');
  assert.match(await l('.cb-typed').innerText(),/내 예측/);
  // Walk actual next buttons, including unit boundaries. An omitted scene or a
  // loop must fail even if each direct URL works.
  if(width<980){
   await p.goto(base+'study.html#length');
   const seen=[],scenes=[];
   for(let i=0;i<220;i++){
    const row=await p.evaluate(()=>[UI.study.id+':'+UI.study.reader.i,openingKey(UI.study),
      document.documentElement.scrollWidth<=innerWidth,!document.querySelector('.katex-error,code.tex'),
      document.querySelector('.rd-next').disabled]);
    assert(!seen.includes(row[0])&&row[2]&&row[3],JSON.stringify(row));seen.push(row[0]);
    if(row[1])scenes.push(row[1]);
    if(row[4])break;
    await click('.rd-next');
   }
   assert(await l('.rd-next').isDisabled());
   assert.deepEqual(scenes,['length','units','cube','research','sugar','count','motion','time']);
   console.log('pages',seen.length);
   await p.reload();assert(await l('.rd-next').isDisabled());
  }
  await p.goto(base+'#research');await l('#frames-lab').waitFor();
  assert.deepEqual(errors,[]);console.log('OK',width);await p.close();
 }
 }finally{await b.close()}
})()
