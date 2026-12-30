const advance=require('./read-step.cjs');
// 새 브라우저에서 2번의 읽기 순서, 측정값 표기, 정답 근처의 입력을 검사한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const p=await b.newPage({viewport:{width,height:844},isMobile:width<980,hasTouch:width<980});
   p.setDefaultTimeout(6000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const l=s=>p.locator(s),use=async id=>{
    if(id==='quiz')await l('.rd-more').click();
    await l('[data-use="'+id+'"]').click();
   };
   await p.goto(base+'study.html?lang=both#paper');
   await l('#rulelab').waitFor();
   await p.goto(base+'study.html?lang=both#f-measure');
   await l('.see[data-visual="f-measure"]').waitFor();
   const count=await l('.see').evaluate(n=>n.stages.size);
   for(let stage=0;stage<count;stage++){
    if(stage)await advance(p);
    for(const s of ['.see-note','.see-prompt'])assert(await l(s+' .parallel-question').isVisible(),s);
   }
   const result=await p.evaluate(()=>{
    const sv=UI.study,cs=readChunks(sv),wide=[],examples=[];
    if(cs[0].sec!=='핵심 질문'||cs[1].key!=='length'||cs[2].key!=='units')throw Error('쪽지와 자');
    const cube=cs.findIndex(c=>c.key==='cube');
    if(cube<4||!cs[cube+1].body.includes('정육면체'))throw Error('부피 앞 블록');
    const bank=QUIZ_BANK[sv.id];
    for(const id of ['q21','q22','q24']){
     const q=bank.find(q=>q.id===id),item=drawQuiz(sv.id,[q])[0];
     if(item.type!=='mcq'||item.choices[item.answer]!==q.choices[q.answer])throw Error(id+' 보기 섞기');
    }
    const qs=bank.filter(q=>q.type==='num').map(q=>drawQuiz(sv.id,[q])[0]);
    if(qs.length!==5||qs.some(q=>q.tol!==0))throw Error('수치형');
    let count=0;
    for(const [i,c] of cs.entries()){
     sv.reader.i=i;sv.reader.revealed=true;paintLesson();
     if(c.type==='check')count++;
     const b=document.querySelector('.rd-body');
     if(c.type==='scene'&&b.querySelector('[data-scene]')?.dataset.scene!==c.key)throw Error('장면 '+c.key);
     const num=c.body?.match(/^#### 예제 (\d+)\./)?.[1];
     if(num)examples.push(Number(num));
     const mode=b.querySelector('[data-lang=both]');
     if(!mode)throw Error('병기 '+(i+1));
     for(const lang of mode?['ko','both']:['ko']){
      b.querySelector('[data-lang='+lang+']')?.click();
      const bad=b.querySelector('.katex-error,code.tex,.k-wide,.g-err')||
       [...b.querySelectorAll('.parallel-pair,.md,.katex-display')].find(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2);
      if(bad||document.documentElement.scrollWidth>innerWidth+1)wide.push([i+1,lang,bad?.textContent.slice(0,30)]);
     }
    }
    localStorage.setItem('ng.quiz.round.f-measure',JSON.stringify({items:[...qs,...qs],i:0,scores:[]}));
    return {pages:cs.length,count,examples,wide};
   });
   console.log(width,JSON.stringify(result));
   assert.deepEqual(result,{pages:61,count:6,examples:[1,2,3,4,5,6,7,8,9,10],wide:[]});
   await use('quiz');await use('start');
   for(const [right,answers] of [[false,['240001','2499','6.01','4.01','0.301']],
                                [true,['2.4×10⁵ J','2,500 L','6','4 %','0.3 m/s']]]){
    for(const answer of answers){
     const input=l('.answer-form input');
     if(answer==='2499'){
      await input.fill('2500 kg');await l('.answer-form button').click();
      assert(await input.evaluate(el=>!el.validity.valid));
     }
     await input.fill(answer);await l('.answer-form button').click();
     assert.equal(await l('.pane-body h3').first().innerText(),right?'맞았어':'다시 볼 문제',answer);
     await use('next');
    }
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
