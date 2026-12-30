const advance=require('./read-step.cjs');
// 6번의 로그 눈금과 자연로그, 진폭, 수조와 어림을 본문 식과 별도로 계산한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const p=await browser.newPage({viewport:{width,height:844},isMobile:width<980,hasTouch:width<980});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(6000);
   await p.goto(base+'study.html?lang=both#f-sci');
   const l=s=>p.locator(s),use=async id=>{
    if(id==='quiz')await l('.rd-more').click();
    await l('[data-use="'+id+'"]').click();
   };
   await l('.see[data-visual="f-sci"]').waitFor();
   const count=await l('.see').evaluate(n=>n.stages.size);
   for(let stage=0;stage<count;stage++){
    if(stage)await advance(p);
    for(const part of ['.see-prompt','.see-note'])assert(await l(part+' .parallel-question').isVisible());
   }
   const result=await p.evaluate(()=>{
    const sv=UI.study,cs=readChunks(sv),examples=[],graphs=[];
    let checks=0;
    const requireState=(ok,msg)=>{if(!ok)throw Error(msg)};
    function checkGraph(g){
     const index=graphs.length,inputs=[...g.querySelectorAll('input[type=range]')];
     const [left,right,bottom,top]=[
      [-.5,5.5,-2,40],[-2.5,4.5,-2.5,4.5],[-.25,3.5,-.2,4.5],
      [-2.5,3.5,-.75,1.4],[-.45,5.55,-.45,6.5],[0,12,54,75],
      [1.4,7.6,-.65,2.5],[-.3,3.3,-.55,2.8],[-.25,4.25,-.35,5.8],
      [-.2,3.2,-.7,1.2],[-.35,2.65,-.2,2.8]
     ][index];
     let samples=0;
     function sweep(level,values){
      if(level<inputs.length){
       const r=inputs[level];
       for(let i=0;i<=Math.round((+r.max-r.min)/r.step);i++){
        r.value=+r.min+i*r.step;
        r.dispatchEvent(new Event('input',{bubbles:true}));
        sweep(level+1,[...values,+r.value]);
       }
       return;
      }
      samples++;
      const [a,b]=values;
      const check=(ok,msg)=>requireState(ok,'그림 '+index+' '+values.join('/')+' '+msg);
      const svg=g.querySelector('svg'),frame=svg.querySelector('clipPath rect');
      const X=x=>frame.x.baseVal.value+(x-left)/(right-left)*frame.width.baseVal.value;
      const Y=y=>frame.y.baseVal.value+(top-y)/(top-bottom)*frame.height.baseVal.value;
      const points=[...svg.querySelectorAll('circle.g-pt')];
      const intensityLevel=i=>10*Math.log10(i*1e6);
      const mean=(1+10**a)/2;
      const row=fn=>Array.from({length:6},(_,j)=>fn(j));
      const expected=[
       [...row(j=>[j,2**j]),[a,2**a],[a+1,2**(a+1)]],
       [[0,1],[1,0],[1,a],[a,1]],[[a,1/a]],
       [...row(j=>[j-2,0]),[a,0],[a+1,0]],
       [...row(j=>[j,j]),[a,a],[a+1,a+1]],
       [[a,intensityLevel(a)],[2*a,intensityLevel(2*a)]],
       [[a,1],[a,-.15]],[[a,1.6],[1.5*a,.45]],[],
       [[a,0],[a/2,0],[Math.log10(mean),0]],[[a,b]]
      ][index];
      check(points.length===expected.length,'점 개수');
      expected.forEach(([x,y],i)=>{
       const dot=points[i];
       check(Math.abs(dot.cx.baseVal.value-X(x))<.06&&Math.abs(dot.cy.baseVal.value-Y(y))<.06,'점 '+i);
      });
      if(index===1)check(a!==1&&a>0,'밑');
      if(index===1||index===10)check(Math.abs(X(1)-X(0)+Y(1)-Y(0))<.01,'가로세로 축척');
      if(index===8){
       const bars=[...svg.querySelectorAll('rect.g-bar')];
       check(bars.length===4,'수조 수');
       const height=Y(0)-Y(1);
       bars.forEach((bar,j)=>{
        const depth=j<3?1+a:5-3*a;
        check(Math.abs(bar.height.baseVal.value-depth*height)<.11&&Math.abs(bar.x.baseVal.value-X(j))<.06,'깊이 또는 위치');
       });
       check(Math.abs(bars.reduce((total,n)=>total+n.height.baseVal.value,0)/height-8)<.012,'물의 양');
      }
      const want=[[2**a,2**(a+1),2**a],[],[Math.log(a)],[10**a,10**(a+1)],[2**a,2**(a+1)],
       [intensityLevel(a),intensityLevel(2*a),intensityLevel(2*a)-intensityLevel(a)],[-a,a],[10**a,10**(1.5*a)],
       [1+a,5-3*a],[Math.sqrt(10**a),mean,10**a],[a*b]][index];
      const read=g.querySelector('.g-readout');
      if(want.length){
       check(!!read.offsetHeight===(innerWidth<=720),'작은 화면 표시');
       const numbers=[...read.querySelectorAll('span')].flatMap(s=>s.textContent.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number));
       check(want.length===numbers.length&&want.every((n,i)=>Math.abs(n-numbers[i])<.0051),'표시 '+numbers+' 예상 '+want);
      }
      const labels=[...svg.querySelectorAll('.g-live-label')].map(n=>n.getBBox()).filter(box=>box.width);
      const overlap=(r,s)=>r.x<s.x+s.width&&s.x<r.x+r.width&&r.y<s.y+s.height&&s.y<r.y+r.height;
      check(!labels.some((r,i)=>r.x<0||r.x+r.width>560||labels.slice(i+1).some(s=>overlap(r,s))),'값 겹침');
     }
     sweep(0,[]);graphs.push(samples);
     if(inputs.length){
      const state=()=>JSON.stringify([inputs.map(n=>n.value),g.querySelector('.g-readout')?.textContent]);
      const saved=state();
      for(const lang of ['en','ko','both']){
       document.querySelector('.parallel-mode [data-lang='+lang+']').click();
       requireState(inputs.every(r=>r.isConnected)&&saved===state(),'언어 전환 뒤 눈금 '+index);
      }
     }
    }

    for(const [i,c] of cs.entries()){
     sv.reader.i=i;sv.reader.revealed=true;paintLesson();
     const pane=document.querySelector('.rd-body');
     if(c.type==='check')checks++;
     const ex=c.body?.match(/^#### 예제 (\d+)\./)?.[1];
     if(ex)examples.push(+ex);
     const lang=pane.querySelector('[data-lang=both]');
     requireState(!!lang,'병기 '+(i+1));
     for(const mode of ['ko','both']){
      pane.querySelector('[data-lang='+mode+']')?.click();
      const bad=pane.querySelector('.katex-error,code.tex,.k-wide,.g-err')||
        [...pane.querySelectorAll('.parallel-pair,.md,.katex-display')].find(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2);
      requireState(!bad&&document.documentElement.scrollWidth<=innerWidth+1,'본문 너비 '+(i+1)+' '+bad?.textContent.slice(0,20));
     }
     if(pane.querySelector('.g-photo')){
      const photo=pane.querySelector('.g-photo');
      for(const mode of ['en','ko','both']){
       pane.querySelector('[data-lang='+mode+']').click();
       requireState(photo.querySelectorAll('.g-credit a').length===1,'사진 출처');
       photo.querySelector('.photo-open').click();
       const viewer=document.querySelector('.photo-view');
       requireState(viewer.querySelector('.g-credit a').href===photo.querySelector('.g-credit a').href,'사진 확대 출처');
       viewer.close();
       viewer.remove();
      }
     }
     if(c.road){
      const answer=pane.querySelector('.journey-answer');
      requireState(answer.hidden&&!!pane.querySelector('.journey-text .parallel-en'),'마무리 질문');
      pane.querySelector('.journey-show').click();
      requireState(!answer.hidden&&answer.querySelectorAll('.parallel-en').length===2,'마무리 풀이와 다음 질문');
     }
     if(c.sec==='흔한 오개념')requireState(pane.querySelectorAll('.mis-k').length===6&&pane.querySelectorAll('.mis .parallel-en').length===6,'오개념 표시');
     if(c.sec==='요약')requireState(pane.querySelectorAll('li.parallel-segment').length===7&&pane.querySelector('.return-question .parallel-en'),'요약과 첫 질문');
     for(const graph of pane.querySelectorAll('figure.graph[data-g]'))checkGraph(graph);
    }
    const qs=QUIZ_BANK[sv.id].filter(q=>q.type==='num').map(q=>drawQuiz(sv.id,[q])[0]);
    requireState(qs.length===8&&qs.every(q=>q.tol===0),'수치 답');
    localStorage.setItem('ng.quiz.round.f-sci',JSON.stringify({items:[...qs,...qs],i:0,scores:[]}));
    return {pages:cs.length,scenes:cs.filter(c=>c.type==='scene').map(c=>c.key),checks,examples,graphs};
   });
   console.log(width,result);
   assert.deepEqual(result,{pages:79,scenes:[],checks:17,examples:[1,2,3],graphs:[9,11,11,5,5,46,6,5,5,5,16]});
   await use('quiz');await use('start');
   for(const [right,answers] of [[false,['1.861','1.291','266.1','8.41','87.1','4.01','12.1','61']],
     [true,['1.86','1.29','266','8.40','87','4','12','60']]]){
    for(const answer of answers){
     await l('.answer-form input').fill(answer);await l('.answer-form button').click();
     assert.equal(await l('.pane-body h3').first().innerText(),right?'맞았어':'다시 볼 문제',answer);
     await use('next');
    }
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
