const advance=require('./read-step.cjs');
// 7번의 원·사다리·관람차에서 실제 표시된 점과 값을 따로 계산한다.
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
   await p.goto(base+'study.html?lang=both#f-trig');
   const l=s=>p.locator(s),use=async id=>{
    if(id==='quiz')await l('.rd-more').click();
    await l('[data-use="'+id+'"]').click();
   };
   await l('.see[data-visual="f-trig"]').waitFor();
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
      [-.36,2.6,-1.34,1.36],[-.48,4.78,-.74,2.97],[-.6,6.6,-.65,4.25],
      [-.26,1.58,-.27,1.25],[-1.5,15.5,-1.25,13.25],[-2.65,2.65,-2.45,2.45],
      [-.45,5.3,-.5,2.75],[-1.6,1.6,-1.4,1.65],[-1.5,1.5,-1.35,1.48],
      [-2.8,6.9,-1.55,1.55],[-2,6.8,-1.45,1.45],[-4.8,4.8,-4,4],[-4.8,4.8,-4,4],
      [-1,6,-.6,6.2],[-3.6,4.6,-1,4.8],[-3,6,-1.5,5],[-1.6,1.6,-1.45,1.58],
      [0,6.6,-1.35,1.35],[-1.25,1.25,-.45,1.65],[0,12.5,-3,5],[-52,84,-6,56]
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
      const {sin,cos,PI,atan,sqrt}=Math;
      const rad=a*PI/180,tick=a*PI/12,turn=a*PI/6;
      // 중심을 지날 때부터 센 사인으로 출발 시각이 다른 코사인 식을 검산한다.
      const height=22+20*sin((a-3)*PI/6);
      const expected=[
       [],[],[[b*cos(rad),b*sin(rad)]],[],[[a,1.5],[a,11.5]],
       [[0,0],[2*cos(rad),2*sin(rad)]],[[cos(rad),sin(rad)],[2.5+2*cos(rad),2*sin(rad)]],
       [[cos(tick),sin(tick)]],[[cos(rad),sin(rad)],[-cos(rad),sin(rad)]],
       [[-1.5+cos(tick),sin(tick)],[tick,sin(tick)]],[[PI/2-tick,1],[-tick,0]],[],[],
       [[a,0],[0,sqrt(25-a*a)]],[[0,0],[4,0],[3*cos(rad),3*sin(rad)]],[],[[0,0]],[],
       [[1,0],[cos(a),sin(a)]],[[0,1],[b,1]],
       [[-26,22],[-26+20*sin(turn),height],[6*a,height]]
      ][index];
      check(points.length===expected.length,'점 개수');
      expected.forEach(([x,y],i)=>{
       const dot=points[i];
       check(Math.abs(dot.cx.baseVal.value-X(x))<.06&&Math.abs(dot.cy.baseVal.value-Y(y))<.06,'점 '+i);
      });
      if(![10,11,12,17,19].includes(index))
       check(Math.abs(X(1)-X(0)+Y(1)-Y(0))<.01,'가로세로 축척');
      const want=[[],[],[b*sin(rad),b*cos(rad),sin(rad),cos(rad),sin(rad)/cos(rad)],[],
       [a,atan(10/a)*180/PI],[2*sin(rad)],[rad,2*rad],[a*15,cos(tick),sin(tick)],
       [180-a,a,sin(rad)],[a*15,sin(tick)],[],[],[],[sqrt(25-a*a),a],
       [Math.hypot(4-3*cos(rad),3*sin(rad))],[4*sin(rad)],[a+60,a],[],
       [a,sin(a)],[a,b],[height,a]][index];
      const read=g.querySelector('.g-readout');
      if(want.length){
       check(!!read.offsetHeight===(innerWidth<=720),'작은 화면 표시');
       const numbers=[...read.querySelectorAll('span')].flatMap(s=>s.textContent.replaceAll('−','-').match(/-?\d+(?:\.\d+)?/g).map(Number));
       check(want.length===numbers.length&&want.every((n,i)=>Math.abs(n-numbers[i])<.0051),'표시 '+numbers+' 예상 '+want);
      }
      const labels=[...svg.querySelectorAll('.g-lb')].map(n=>n.getBBox()).filter(box=>box.width);
      const overlap=(r,s)=>r.x<s.x+s.width&&s.x<r.x+r.width&&r.y<s.y+s.height&&s.y<r.y+r.height;
      check(!labels.some((r,i)=>r.x<0||r.y<0||r.x+r.width>560||r.y+r.height>svg.viewBox.baseVal.height||labels.slice(i+1).some(s=>overlap(r,s))),'값 겹침 또는 잘림');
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
        [...pane.querySelectorAll('.parallel-pair,.md,.katex-display,.katex')].find(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2);
      requireState(!bad&&document.documentElement.scrollWidth<=innerWidth+1,'본문 너비 '+(i+1)+' '+bad?.textContent.slice(0,20));
     }
     if(c.road){
      const answer=pane.querySelector('.journey-answer');
      requireState(answer.hidden&&!!pane.querySelector('.journey-text .parallel-en'),'마무리 질문');
      pane.querySelector('.journey-show').click();
      requireState(!answer.hidden&&answer.querySelectorAll('.parallel-en').length===2,'마무리 풀이와 다음 질문');
     }
     if(c.sec==='흔한 오개념')requireState(pane.querySelectorAll('.mis-k').length===8&&pane.querySelectorAll('.mis .parallel-en').length===8,'오개념 표시');
     if(c.sec==='요약')requireState(pane.querySelectorAll('li.parallel-segment').length===8&&pane.querySelector('.return-question .parallel-en'),'요약과 첫 질문');
     for(const graph of pane.querySelectorAll('figure.graph[data-g]'))checkGraph(graph);
    }
    const qs=QUIZ_BANK[sv.id].filter(q=>q.type==='num').map(q=>drawQuiz(sv.id,[q])[0]);
    requireState(qs.length===8&&qs.every(q=>q.tol===0),'수치 답');
    localStorage.setItem('ng.quiz.round.f-trig',JSON.stringify({items:[...qs,...qs],i:0,scores:[]}));
    return {pages:cs.length,scenes:cs.filter(c=>c.type==='scene').map(c=>c.key),checks,examples,graphs};
   });
   console.log(width,result);
   assert.deepEqual(result,{pages:106,scenes:[],checks:21,examples:[1,2,3,4,5,6,7],graphs:[1,1,65,1,9,25,7,37,7,25,7,1,1,7,9,7,13,1,31,66,25]});
   await use('quiz');await use('start');
   for(const [right,answers] of [[false,['0.4171','34.61','75.1','75.41','-0.8661','13.1','6.01','-0.961']],
     [true,['0.417','34.6','75','75.4','-0.866','13','6','-0.96']]]){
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
