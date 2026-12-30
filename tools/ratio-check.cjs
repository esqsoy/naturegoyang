const advance=require('./read-step.cjs');
// 4번에서 그린 점의 실제 위치와 작은 화면에 따로 표시한 값을 각각 계산해 확인한다.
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
   await p.goto(base+'study.html?lang=both#f-ratio');
   const l=s=>p.locator(s),use=async id=>{
    if(id==='quiz')await l('.rd-more').click();
    await l('[data-use="'+id+'"]').click();
   };
   await l('.see[data-visual="f-ratio"]').waitFor();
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
     const [left,right,bottom,top]=[[0,11,0,680],[0,3,0,13],[-1,7,0,7],[-2,6,-2,5],[-3,3,-2,2],[-1,5,-6,10],[0,8,0,7],[0,55,0,9]][index];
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
      const expected=[
       [[a,60*a]],
       [[1,a],[2,2*a],[2,a/2],[2,4*a]],
       [[1,2],[4,6]],
       [[2-a,a*a-1],[2+a,a*a-1],[2,-1]],
       [[0,0],[2,0],[0,1],[-2,0],[0,-1]],
       [[1,1+a],[1+b,1+a+a*b]],
       [],
       [[0,0],[10,1.5],[20,3],[30,6.3],[40,6],[50,7.5]]
      ][index];
      check(points.length===expected.length,'점 개수');
      expected.forEach(([x,y],i)=>{
       const dot=points[i];
       check(Math.abs(dot.cx.baseVal.value-X(x))<.06&&Math.abs(dot.cy.baseVal.value-Y(y))<.06,'점 '+i);
      });
      if([2,3,4].includes(index))check(Math.abs(X(1)-X(0)+Y(1)-Y(0))<.01,'축척');
      if(index===0)check([...svg.querySelectorAll('.g-tk')].some(n=>n.textContent==='5'),'가로 눈금 5');
      const want=[[a,60*a],[a,2*a,a/2,4*a],[],[2-a,a*a-1,2+a,a*a-1],[],[b,a*b],[a*(2+(2+a/2))/2],[]][index];
      const read=g.querySelector('.g-readout');
      if(want.length){
       check(!!read.offsetHeight===(innerWidth<=720),'작은 화면 표시');
       const numbers=[...read.querySelectorAll('span')].flatMap(s=>s.textContent.replace(/x=[12]/g,'').replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number));
       check(want.length===numbers.length&&want.every((n,i)=>Math.abs(n-numbers[i])<.0051),'표시 '+numbers+' 예상 '+want);
      }
      const labels=[...svg.querySelectorAll('.g-live-label')].map(n=>n.getBBox()).filter(box=>box.width);
      const overlap=(r,s)=>r.x<s.x+s.width&&s.x<r.x+r.width&&r.y<s.y+s.height&&s.y<r.y+r.height;
      check(!labels.some((r,i)=>r.x<0||r.x+r.width>560||labels.slice(i+1).some(s=>overlap(r,s))),'값 겹침');
     }
     sweep(0,[]);graphs.push(samples);
    }

    for(const [i,c] of cs.entries()){
     sv.reader.i=i;sv.reader.revealed=true;paintLesson();
     const pane=document.querySelector('.rd-body');
     if(c.type==='check')checks++;
     const ex=c.body?.match(/^#### 예제 (\d+)\./)?.[1];
     if(ex)examples.push(+ex);
     const lang=pane.querySelector('[data-lang=both]');
     requireState(!!lang,'병기 '+(i+1));
     for(const mode of lang?['ko','both']:['ko']){
      pane.querySelector('[data-lang='+mode+']')?.click();
      const bad=pane.querySelector('.katex-error,code.tex,.k-wide,.g-err')||
        [...pane.querySelectorAll('.parallel-pair,.md,.katex-display')].find(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2);
      requireState(!bad&&document.documentElement.scrollWidth<=innerWidth+1,'본문 너비 '+(i+1)+' '+bad?.textContent.slice(0,20));
     }
     for(const graph of pane.querySelectorAll('figure.graph[data-g]'))checkGraph(graph);
    }
    const qs=QUIZ_BANK[sv.id].filter(q=>q.type==='num').map(q=>drawQuiz(sv.id,[q])[0]);
    requireState(qs.length===8&&qs.every(q=>q.tol===0),'수치 답');
    localStorage.setItem('ng.quiz.round.f-ratio',JSON.stringify({items:[...qs,...qs],i:0,scores:[]}));
    return {pages:cs.length,scenes:cs.filter(c=>c.type==='scene').map(c=>c.key),checks,examples,graphs};
   });
   console.log(width,result);
   assert.deepEqual(result,{pages:68,scenes:[],checks:10,examples:[1,2,3,4],graphs:[21,26,1,5,1,216,17,1]});
   await use('quiz');await use('start');
   for(const [right,answers] of [[false,['10.1','5.01','1.01','-1.51','61','-5.01','0.201','1.81']],
     [true,['10','5','1','-1.5','60','-5','0.2','1.8']]]){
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
