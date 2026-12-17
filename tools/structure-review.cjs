// 브라우저에서 각 단원의 실제 장 묶음과 목차, 점검, 예제, 요약을 함께 본다.
// NODE_PATH=… node tools/structure-review.cjs [로컬 주소] [--baseline]
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.argv.slice(2).find(s=>s.startsWith('http'))||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(url).hostname)&&url.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'study.html#f-algebra');
  await page.waitForFunction(()=>document.querySelector('.rd-body'));
  const stats=await page.evaluate(()=>{
   const sum={units:0,pages:0,checks:0,legacy:0,examples:0,groups:0,answers:0,gaps:[],issues:[]};
   for(const [i,id] of unitIds.entries()){
    const src=studyPages[id],cs=readChunks({id,lesson:{md:placeExamples(src)}});
    const issue=msg=>sum.issues.push(id+' '+msg);
    const next=NODE[unitIds[i+1]],n=NODE[id];
    if(next&&next.no>n.no+1)sum.gaps.push([n.no,next.no]);
    sum.units++;sum.pages+=cs.length;
    const toc=document.createElement('div');
    toc.innerHTML=tocHTML(cs,{free:true,i:0,passed:{}});
    const rows=toc.querySelectorAll('.toc-row');
    if(rows.length!==cs.length)issue('목차 수');
    if(toc.querySelector('.katex-error'))issue('목차 수식');
    const intro=cs.find(c=>c.type==='text'),end=cs.at(-1);
    if(intro?.sec!=='핵심 질문'||(end.road?cs.at(-2):end).sec!=='요약')issue('시작과 끝');
    if(typeof trail!=='undefined'&&(!end.road||trail[id].next!==(unitIds[i+1]||null)))issue('끝 질문 또는 순서');
    const recap=cs.find(c=>c.sec==='요약');
    if(intro?.body.includes('?')&&/^(?!- )\S.+\n\s*\n- /s.test(recap?.body.trim()))sum.answers++;
    else issue('도입 질문과 요약 첫 문장 확인');
    const checks=cs.filter(c=>c.type==='check');
    sum.checks+=checks.length;
    if(checks.length!==(src.match(/^\*\*Q\.\*\*/gm)||[]).length||checks.some(c=>!c.q||!c.a))issue('점검 누락');
    const expected=src.split(/^## 예제\s*$/m)[1]?.split(/^## /m)[0].match(/^\*\*예제.*\*\*/gm)||[];
    // 원리 안에서 바로 푸는 예제도 원고 번호와 실제 읽기 장을 대조한다.
    const numbers=s=>[...s.matchAll(/^(?:#### |\*\*)예제\s*(\d*)\./gm)].map(m=>+m[1]);
    const planned=numbers(src),shown=cs.filter(c=>c.type==='text').flatMap(c=>numbers(c.body));
    sum.examples+=planned.length;
    const key=a=>a.sort((x,y)=>x-y).join(',');
    if(key(planned)!==key(shown))issue('본문 속 예제 번호 또는 개수 확인');
    const seen=[];
    for(const [j,c] of cs.entries()){
     if(c.type!=='text')continue;
     const title=c.body.trim().match(/^#### (.+)/)?.[1];
     if(title&&/^(직관|통상|엄밀)(·(직관|통상|엄밀))*$/.test(title))sum.legacy++;
     if(expected.length&&title?.startsWith('예제')&&title!==seen.at(-1))seen.push(title);
     if(title&&!(c.body.trim().split('\n').slice(1).join('').trim()))issue('제목만 있는 장 '+j);
     if(title&&rows[j].textContent.includes('$'))issue('목차에 수식 원문 '+j);
     if(/^\*\*예제.*\*\*/m.test(c.body)&&expected.length)sum.groups++;
    }
    if(expected.length){
     const names=expected.map(s=>s.slice(2,-2).trim());
     if(JSON.stringify(seen.sort())!==JSON.stringify(names.sort()))issue('예제 제목 또는 분리 누락');
    }
   }
   return sum;
  });
  if(!process.argv.includes('--baseline')){
   // 임시 브라우저에서 실제로 펼쳐 보고, 요약이 가리키는 질문이 그 단원의 도입인지 본다.
   stats.opened=await page.evaluate(()=>{
    let opened=0;
    for(const [i,id] of unitIds.entries()){
     showUnit(id,true);
     const sv=UI.study,cs=readChunks(sv);
     let question='';
     for(const sec of ['핵심 질문','요약']){
      sv.reader.i=cs.findIndex(c=>c.sec===sec);
      paintLesson();
      const body=document.querySelector('.rd-body');
      const plain=e=>e.textContent.replace(/\s+/g,'');
      if(sec==='핵심 질문'){
       const copy=body.querySelector('.md');
       if(!copy?.offsetHeight||body.querySelector('.preview, .see-original'))throw Error(id+' 본문 가림');
       question=plain(copy);
       sv.reader.toc=true;paintLesson();
       const index=document.querySelector('.unit-index');
       const links=index?.querySelectorAll('.idx-terms button');
       if(!links?.length||index.querySelectorAll('.idx-goals button').length!==NODE[id].obj.length)throw Error(id+' 찾아보기');
       for(const link of links){
        const c=cs[+link.dataset.i];
        if(!c||!lessonTerms(c.body).length)throw Error(id+' 용어 위치');
       }
       sv.reader.toc=false;
       sv.reader.i=cs.findIndex(c=>c.sec==='원리'&&c.type==='text');
       paintLesson();
       if(document.querySelector('.rd-body .rd-obj')||!document.querySelector('.rd-body .md'))throw Error(id+' 목표와 본문');
      }else{
       const control=body.querySelector('.return-question summary');
       control.click();
       if(!control.parentNode.open||!plain(control.parentNode).includes(question))throw Error(id+' 처음 질문 대조');
      }
      if(body.querySelector('.katex-error'))throw Error(id+' 수식');
      opened++;
     }
     sv.reader.i=cs.length-1;paintLesson();
     const gap=NODE[unitIds[i+1]]?.no>NODE[id].no+1;
     if(gap!==!!document.querySelector('.course-gap'))throw Error(id+' 다음 단원 안내');
    }
    return opened;
   });
  }
  console.log(JSON.stringify(stats));
  assert.deepEqual(errors,[]);
  if(!process.argv.includes('--baseline')){
   assert.equal(stats.legacy,0);assert.equal(stats.groups,0);assert.deepEqual(stats.issues,[]);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
