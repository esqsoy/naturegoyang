// 1번 도입에서 네 번째 점검까지, 나머지 한국어와 수치 입력을 빈 브라우저로 읽는다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const p=await b.newPage({viewport:{width,height:844},isMobile:width<980,hasTouch:width<980});
   p.setDefaultTimeout(6000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const l=s=>p.locator(s),use=async id=>{
    if(id==='quiz')await l('.rd-more').click();
    await l('[data-use="'+id+'"]').click();
   };
   for(const [anchor,title] of Object.entries({decimals:'유리수를 소수로 나타내면',repeating:'순환소수를 분수로 고치기',distribute:'분배 법칙',signs:'음수를 곱하면',balance:'등식의 성질과 이항'})){
    await p.goto(base+'study.html?lang=both#'+anchor);
    await l('.see[data-visual="f-algebra/'+title+'"]').waitFor();
   }
   const summary=await p.evaluate(()=>{
    const sv=UI.study,chunks=readChunks(sv);
    const summary={pages:chunks.length,check:0,pairs:0,wide:[]};
    for(const [i,c] of chunks.entries()){
     sv.reader.i=i;
     sv.reader.revealed=true;
     paintLesson();
     if(c.type==='check')summary.check++;
     const body=document.querySelector('.rd-body');
     if(!body)throw Error('missing page '+(i+1));
     for(const mode of ['ko','both']){
      const toggle=body.querySelector('[data-lang="'+mode+'"]');
      if(!toggle)throw Error('병기 버튼 누락 '+(i+1));
      toggle?.click();
      if(mode==='both'){
       // The recall section repeats previously translated definitions.
       summary.pairs+=[...body.querySelectorAll('.parallel-pair')].filter(n=>!n.closest('.recap')).length;
      }
      const bad=body.querySelector('.katex-error,code.tex,.k-wide,.g-err');
      const tooWide=[...body.querySelectorAll('.parallel-pair,p,.katex-display,.md')].find(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2);
      if(bad||tooWide||document.documentElement.scrollWidth>innerWidth+1)
       summary.wide.push([i+1,mode,(bad||tooWide)?.textContent.slice(0,35)]);
     }
    }
    // 채점 직전의 실제 출제 경로로 정규화한다. 저장한 시험은 이 빈 브라우저 안에서만 쓴다.
    const bank=QUIZ_BANK['f-algebra'].filter(x=>x.type==='num');
    const qs=bank.map(q=>drawQuiz('f-algebra',[q])[0]);
    if(qs.length!==8||qs.some(q=>q.tol!==0))throw Error('정확한 답 출제');
    const measured=normItem({...bank[0],answer:100,tol:0.02},3);
    if(!gradeNumber('101.9',measured)||gradeNumber('102.1',measured))throw Error('상대 오차');
    if(normItem({...bank[0],tol:undefined},3).tol!==0.02)throw Error('기본 오차');
    for(const bad of ['6-1','6/0','6e','6.0.1','6e99999','6,0','6x104','6/2/3'])
      if(gradeNumber(bad,qs[6])!==null)throw Error('형식 '+bad);
    if(gradeNumber('6.0000000000000001',qs[6])||!gradeNumber('1.8×10⁻⁴',qs[0]))throw Error('유효 자리');
    localStorage.setItem('ng.quiz.round.f-algebra',JSON.stringify({items:[...qs,...qs],i:0,scores:[]}));
    return summary;
   });
   console.log(width,JSON.stringify(summary));
   assert.deepEqual(summary.wide,[]);
   assert.equal(summary.pages,90);assert.equal(summary.pairs,763);
   await use('quiz');await use('start');
   for(const [ok,answers] of [[false,['0.000179','37001','0.126','9.01','2.51','2.001','6.01','7.01']],
                               [true,['1.8 × 10^(-4)','37,000','1/8','9.00','5 / 2','+2','6개','7']]]){
    for(const answer of answers){
     await l('.answer-form input').fill(answer);
     await l('.answer-form button').click();
     assert.equal(await l('.pane-body h3').first().innerText(),ok?'맞았어':'다시 볼 문제',answer);
     assert(!await l('.pane-body .katex-error').count());
     await use('next');
    }
   }
   assert.deepEqual(errors,[]);
   await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
