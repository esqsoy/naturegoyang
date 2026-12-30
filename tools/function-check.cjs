const advance=require('./read-step.cjs');
// 5번의 점, 정의역 경계, 언어 전환과 마지막 복습까지 같은 화면에서 다시 본다.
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
   await p.goto(base+'study.html?lang=both#f-func');
   const l=s=>p.locator(s),use=async id=>{
    if(id==='quiz')await l('.rd-more').click();
    await l('[data-use="'+id+'"]').click();
   };
   await l('.see[data-visual="f-func"]').waitFor();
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
     const [left,right,bottom,top]=[[-4,4,-1,13],[-2,2,-1.5,1.8],[-2.5,2.5,-2.6,3.3],[-5,7,-3,11],
      [-.2,3.4,-.3,8.5],[-2,2,-3,4],[0,2.15,0,25],[3,9,-2,9],[-.4,2.4,-.4,7.4]][index];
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
      const root=Math.sqrt(a),height=Math.sqrt(1-a*a);
      const floor=Math.floor(a),power=1.2**a,other=(-1.2)**a,mid=(power+other)/2;
      const fallen=9.8*a*a/2,remaining=19.6-fallen;
      const count=Math.abs(a)>1?0:Math.abs(a)===1?1:2;
      const expected=[
       [[-root,a],[root,a]],
       count?[[a,-height],[a,height]]:[],
       [[-2,-2],[-1,-2],[-1,-1],[0,-1],[0,0],[1,0],[1,1],[2,1],[a,floor]],
       [[0,0],[2,4],[a,b],[2+a,4+b]],
       [[1.5,2.25],[1.5,2.25*a],[1.5/a,2.25]],
       [[1.2,power],[-1.2,other],[0,mid]],
       [[a,fallen],[a,remaining]],
       [[5,0],[7,0],[6,-1]],
       [[0,1],[1,4],[2,4]]
      ][index];
      check(points.length===expected.length,'점 개수');
      expected.forEach(([x,y],i)=>{
       const dot=points[i];
       check(Math.abs(dot.cx.baseVal.value-X(x))<.06&&Math.abs(dot.cy.baseVal.value-Y(y))<.06,'점 '+i);
      });
      if(index===1){
       const distinct=new Set(points.map(p=>p.getAttribute('cy')));
       check(distinct.size===count,'끝점의 중복');
       check(Math.abs(X(1)-X(0)+Y(1)-Y(0))<.01,'반원 축척');
      }
      if(index===2)check(points.every((n,i)=>n.classList.contains('open')===(i%2===1)),'계단 양 끝');
      const ss=[1,4,4].reduce((total,y,x)=>total+(y-(3+a*(x-1)))**2,0);
      const want=[[a===0?1:2,-root,root],[count,Math.min(1,count)],[floor,Math.ceil(a)],[a,b,2+a,4+b],
        [1.5,2.25*a,1.5/a,2.25],[other,mid,power],[fallen,remaining],[],[ss]][index];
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
      const state=()=>JSON.stringify([inputs.map(n=>n.value),g.querySelector('.g-readout').textContent]);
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
    localStorage.setItem('ng.quiz.round.f-func',JSON.stringify({items:[...qs,...qs],i:0,scores:[]}));
    return {pages:cs.length,scenes:cs.filter(c=>c.type==='scene').map(c=>c.key),checks,examples,graphs};
   });
   console.log(width,result);
   assert.deepEqual(result,{pages:70,scenes:[],checks:13,examples:[1,2],graphs:[10,61,40,221,21,5,21,1,31]});
   await use('quiz');await use('start');
   for(const [right,answers] of [[false,['10.1','7.1','3.01','2.01','7.01','293.16','-5.01','-1.01']],
     [true,['10','7','3','2','7','293.15','-5','-1']]]){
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
