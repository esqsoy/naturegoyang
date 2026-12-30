const {chromium}=require('playwright'),assert=require('node:assert/strict');
// Run against a disposable local preview. No account, uploaded PDF or saved session.
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
// Sweep every discrete choice at the narrowest width in a disposable preview.
function sweep(el,key){
 const svg=el.querySelector('svg'),slider=el.querySelector('input');
 const buttons=name=>el.querySelectorAll('[data-'+name+']');
 const set=v=>{slider.value=v;slider.dispatchEvent(new Event('input',{bubbles:true}))};
 let count=0;
 function check(values,tolerance){
  count++;
  const result=el.querySelector('output').textContent.replace(/−/g,'-');
  const numbers=(result.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
  if(!values&&!result.includes('정의되지'))throw Error(result);
  if(values&&(numbers.length!==values.length||values.some((n,i)=>Math.abs(n-numbers[i])>tolerance+1e-10)))throw Error(result);
  const labels=[...svg.querySelectorAll('text')].map(t=>t.getBBox());
  for(const [i,r] of labels.entries()){
   if(r.x<0||r.y<0||r.x+r.width>svg.viewBox.baseVal.width||r.y+r.height>svg.viewBox.baseVal.height)throw Error(key+' label bounds');
   for(const q of labels.slice(i+1)){
    if(r.x+1<q.x+q.width&&q.x+1<r.x+r.width&&r.y+1<q.y+q.height&&q.y+1<r.y+r.height)throw Error(key+' overlap');
   }
  }
  if(el.scrollWidth>el.clientWidth)throw Error(key+' overflow');
 }
 if(key==='zoom')for(const b of buttons('part')){
  b.click();
  for(const c of buttons('h')){
   c.click();const h=+c.dataset.h;
   check(h?[(Math.exp(h)-1)/h-(b.dataset.part==='gap'?1:0)]:null,.000005);
  }
 }
 if(key==='angle')for(const b of buttons('arc')){
  b.click();
  for(let j=-100;j<=100;j++){
   set(j);const a=180*Math.asin(j/100)/Math.PI;
   check(b.dataset.arc==='right'?[a]:Math.abs(j)===100?[j>0?90:270]:j<0?[180-a,360+a]:[a,180-a],.005);
  }
 }
 if(key==='hyperbola')for(let branch=0;branch<2;branch++){
  if(branch)buttons('both')[0].click();
  for(let i=-40;i<=40;i++){
   set(i/20);const a=2**(i/20);
   check([(a+1/a)/2,(a-1/a)/2],.0005);
  }
 }
 return count;
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 for(const width of [390,320,1150]){
  const p=await b.newPage({viewport:{width,height:844},hasTouch:true,isMobile:width<980});
  p.setDefaultTimeout(5000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const l=s=>p.locator(s),click=s=>l(s).click(),scene=()=>l('[data-scene]').getAttribute('data-scene');
  for(const key of ['length','units','cube','research','sugar','count','averages','cone','motion','time','space','slices','growth','cooling','zoom','angle','hyperbola']){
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
   if(key==='zoom'){
    const out=()=>l(id+' output').innerText();
    assert.match(await out(),/1\.71828/);
    await click(id+' [data-h="0.01"]');assert.match(await out(),/1\.00502/);
    await click(id+' [data-part=gap]');assert.match(await out(),/0\.00502/);
    await click(id+' [data-h="0"]');assert.match(await out(),/정의되지/);
    await click(id+' [data-h="1"]');assert.match(await out(),/0\.71828/);
   }
   if(key==='angle'){
    const out=()=>l(id+' output').innerText();
    assert.match(await out(),/30°와 150°/);
    await l('#angle-y').press('Home');assert.match(await out(),/한 점 · 270°/);
    await click(id+' [data-arc=right]');assert.match(await out(),/−90°/);
    await click(id+' [data-y="-50"]');assert.match(await out(),/−30°/);
    const rect=await l(id+' svg').boundingBox();
    await p.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2);
    assert.match(await out(),/주값 0°/);
    await click(id+' [data-y="99"]');assert.match(await out(),/81\.89°/);
   }
   if(key==='hyperbola'){
    const out=()=>l(id+' output').innerText();
    assert.match(await out(),/x = 1 · y = 0/);
    await click(id+' [data-power="1"]');assert.match(await out(),/1\.25 · y = 0\.75/);
    await click(id+' [data-swap]');assert.match(await out(),/1\.25 · y = −0\.75/);
    await click(id+' [data-both]');assert.equal(await l(id+' svg polyline').count(),2);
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
    await click('.rd-ask');await l('#chat-input').fill('다시 생각할 질문');await p.getByText('여기에 메모',{exact:true}).click();
    assert.match(await l('#fix-notes').innerText(),/A 4 cm/);
    if(width<=980)await click('#reading-notes header button');
    await require('./read-step.cjs')(p);assert.equal(await l('[data-scene]').count(),0);
    await click('.rd-ask');
    await p.getByText('이 장 다시 보기',{exact:true}).click();assert.equal(await scene(),'time');
   }
   const states={zoom:10,angle:402,hyperbola:162}[key];
   if(states&&width===320)assert.equal(await l(id).evaluate(sweep,key),states);
   if(width===390&&process.env.SHOTS)await l(id).screenshot({path:key+'.png'});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  // Check every referenced photo in the reader, including old-style lessons without scenes.
  const photos=await p.evaluate(()=>Object.entries(studyPages).flatMap(([id,md])=>
    Array.from(md.matchAll(/^src img\/([\w-]+)\.jpg$/gm),m=>[id,m[1]])));
  assert(photos.length>=22);
  for(const [unit,key] of photos){
   await p.goto(base+'study.html#'+key);
   assert.equal(await p.evaluate(()=>UI.study.id),unit);
   const button=l('.rd-body .photo-open:has(img[src="img/'+key+'.jpg"])');
   await button.locator('img').evaluate(img=>img.decode());
   await button.click();
   const pop=l('.photo-view[open]');
   await pop.waitFor();
   assert.equal(await pop.locator('img').getAttribute('src'),'img/'+key+'.jpg');
   assert(await pop.locator('.g-credit a').isVisible());
   await pop.getByText('확대',{exact:true}).click();
   assert(await pop.locator('.photo-pan').evaluate(el=>el.scrollWidth>el.clientWidth));
   await pop.getByText('전체 보기',{exact:true}).click();
   await pop.getByText('닫기',{exact:true}).click();
   await pop.waitFor({state:'detached'});
   assert(await button.evaluate(el=>document.activeElement===el));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  console.log('photos',photos.length);
  // Verify the numerical readouts at the extremes, then at the optimum.
  for(const [key,checks] of [['averages',[[0,2,.5,1.5,1,2]]],['cone',[[0,0,1.5,2,3,4],[0,3,2,1.5,4,0]]],['angle',[[0,.1,.9,.45,-1,.45],[1,2.76,2,1.09]]]]){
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
   await p.goto(base+'study.html#f-algebra');
   const expected=await p.evaluate(()=>unitIds.flatMap(id=>readChunks({id,lesson:{md:placeExamples(studyPages[id])}}).map((_,i)=>id+':'+i)));
   const seen=[],scenes=[],states=new Set(),moves={};
   for(let i=0;i<expected.length*3;i++){
    const row=await p.evaluate(()=>[UI.study.id+':'+UI.study.reader.i,openingKey(UI.study),
      document.documentElement.scrollWidth<=innerWidth,!document.querySelector('.katex-error,code.tex,.g-err'),
      document.querySelector('.rd-next').disabled,document.querySelector('.rd-next').dataset.move,
      document.querySelector('.see-stage')?.getAttribute('aria-label')||'']);
    const key=[row[0],row[5],row[6]].join('/');
    assert(!states.has(key)&&row[2]&&row[3],JSON.stringify(row));states.add(key);
    moves[row[5]]=(moves[row[5]]||0)+1;
    if(seen.at(-1)!==row[0]){
     assert.equal(row[0],expected[seen.length]);seen.push(row[0]);
     if(row[1])scenes.push(row[1]);
    }
    if(row[4])break;
    await l('.rd-next').evaluate(b=>{
     for(let n=0;n<60;n++){
      const y=scrollY,move=b.dataset.move,stage=document.querySelector('.see')?.stages.current;
      b.click();
      if(!b.isConnected||b.disabled||move!==b.dataset.move||stage!==document.querySelector('.see')?.stages.current)return;
      if(scrollY<=y)throw Error('더 읽기 멈춤');
     }
     throw Error('쪽을 넘기지 못함');
    });
   }
   console.log('path',states.size,JSON.stringify(moves));
   assert.deepEqual(seen,expected);
   assert(!moves.read&&!moves.prose);
   for(const [kind,count] of Object.entries({figure:294,passage:149,check:692,checked:692,question:116,arrived:116,review:113,recalled:113}))
    assert.equal(moves[kind],count,kind);
   assert(await l('.rd-next').isDisabled());
   assert.deepEqual(scenes,['length','units','cube','research','sugar','motion','time','count','averages','cone','space','slices','growth','cooling','zoom','angle','hyperbola']);
   console.log('pages',seen.length);
   await p.reload();assert(await l('.rd-next').isDisabled());
  }
  await p.goto(base+'#research');await l('#frames-lab').waitFor();
  assert.deepEqual(errors,[]);console.log('OK',width);await p.close();
 }
 }finally{await b.close()}
})()
