const advance=require('./read-step.cjs');
// 3번에서 같은 관찰을 달리 설명할 때, 화면의 근거와 말로 읽은 값이 일치하는지 확인한다.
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
   await p.goto(base+'study.html?lang=both#f-method');
   const l=s=>p.locator(s),use=async id=>{
    if(id==='quiz')await l('.rd-more').click();
    await l('[data-use="'+id+'"]').click();
   };
   await l('.see[data-visual="f-method"]').waitFor();
   const count=await l('.see').evaluate(n=>n.stages.size);
   for(let stage=0;stage<count;stage++){
    if(stage)await advance(p);
    for(const part of ['.see-prompt','.see-note'])assert(await l(part+' .parallel-question').isVisible());
   }
   const result=await p.evaluate(()=>{
    const sv=UI.study,cs=readChunks(sv),examples=[],graphs=[];
    let checks=0;
    const requireState=(ok,msg)=>{if(!ok)throw Error(msg)};
    const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
    function checkGraph(g){
     const index=graphs.length,range=g.querySelector('input[type=range]');
     const [lo,hi]=[[0,100],[1,10],[0,6],[6,50]][index];
     requireState(+range.min===lo&&+range.max===hi&&+range.step===1,'눈금 범위 '+index);
     for(let n=lo;n<=hi;n++){
      range.value=n;range.dispatchEvent(new Event('input',{bubbles:true}));
      const svg=g.querySelector('svg'),area=svg.querySelector('clipPath rect');
      const got=Array.from(g.querySelectorAll('.g-readout span'),s=>Number(s.textContent.replace('−','-').match(/-?\d+(?:\.\d+)?/)[0]));
      const [min,max]=[[0,170],[6,25],[0,13],[0,105]][index];
      const y=Array.from(svg.querySelectorAll('circle.g-pt'),c=>max-(+c.getAttribute('cy')-area.y.baseVal.value)/area.height.baseVal.value*(max-min));
      const near=(a,b)=>Math.abs(a-b)<(max-min)*.00021;
      const check=(ok,msg)=>requireState(ok,'그림 '+index+' 눈금 '+n+' '+msg);
      let want;
      if(index===0){
       const means=[[94,98,96],[61,58,60],[37,39,38]].map(xs=>Math.round(mean(xs)));
       check(y.length===5&&means.every((v,i)=>near(v,y[i])),'세 온도 평균');
       want=[24/7+648/7*(11/18)**((n-20)/20),.0175*n*n-2.85*n+146];
       check(want.every((v,i)=>near(v,y[i+3])),'예측 두 점');
      }else if(index===1){
       check(y.length===2*n,'화분 수');
       const control=mean(y.slice(0,n)),treatment=mean(y.slice(n));
       want=[control,treatment,treatment-control];
      }else if(index===2){
       const vals=y.map(Math.round);
       check(y.length===12&&vals.every((v,i)=>near(v,y[i])&&v>=0),'하루 건수');
       for(const group of [vals.slice(0,6),vals.slice(6)]){
        check(group.reduce((s,v,i)=>s+(i-2.5)*v,0)===0,'같은 기온 안의 기울기');
       }
       want=[3,3+n];
       check(mean(vals.slice(0,6))===3&&mean(vals.slice(6))===3+n,'기온별 평균');
      }else{
       // 내부를 빼는 본문과 달리, 꼭짓점과 모서리와 각 면 안쪽을 나눠 센다.
       const single=8+12*(n-2)+6*(n-2)**2;
       want=[100*6*n*n/n**3,100*single/n**3];
       check(y.length===2&&want.every((v,i)=>near(v,y[i])),'표면 원자');
      }
      // 점의 좌표는 0.1화소, 화면의 수치는 소수 둘째 자리로 반올림된다.
      check(want.length===got.length&&want.every((v,i)=>Math.abs(v-got[i])<(index===1 ? .014 : .0051)),[want,got].join('/'));
      const labels=[...svg.querySelectorAll('.g-live-label')].map(n=>n.getBBox()).filter(r=>r.width);
      const overlap=(r,s)=>r.x<s.x+s.width&&s.x<r.x+r.width&&r.y<s.y+s.height&&s.y<r.y+r.height;
      check(!labels.some((r,i)=>r.x<0||r.x+r.width>560||labels.slice(i+1).some(s=>overlap(r,s))),'설명 겹침');
     }
     graphs.push(hi-lo+1);
    }
    for(const [i,c] of cs.entries()){
     sv.reader.i=i;sv.reader.revealed=true;paintLesson();
     const pane=document.querySelector('.rd-body');
     if(c.type==='check')checks++;
     if(c.type==='scene'){
      requireState(c.key===(checks===1?'research':checks===2?'sugar':'')&&pane.querySelector('[data-scene]')?.dataset.scene===c.key,'실습 위치');
     }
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
    requireState(qs.length===6&&qs.every(q=>q.tol===0),'수치 답');
    localStorage.setItem('ng.quiz.round.f-method',JSON.stringify({items:[...qs,...qs],i:0,scores:[]}));
    return {pages:cs.length,scenes:cs.filter(c=>c.type==='scene').map(c=>c.key),checks,examples,graphs};
   });
   console.log(width,result);
   assert.deepEqual(result,{pages:57,scenes:['research','sugar'],checks:8,examples:[1,2,3,4,5,6],graphs:[101,10,7,45]});
   await use('quiz');await use('start');
   for(const [right,answers] of [[false,['74.1','3.01','3.01','0.61','101','78.5']],
     [true,['74 s','3 cm','3.0 cm⁻¹','0.60 nm⁻¹','100배','78.4 %']]]){
    for(const answer of answers){
     await l('.answer-form input').fill(answer);await l('.answer-form button').click();
     assert.equal(await l('.pane-body h3').first().innerText(),right?'맞았어':'다시 볼 문제',answer);
     await use('next');
    }
   }
   // 같은 탭에서 일단 다른 단원으로 갔다가 돌아와도 제출한 점수는 남는다.
   const jump=key=>p.evaluate(key=>new Promise(resolve=>{
    window.addEventListener('hashchange',()=>resolve(),{once:true});location.hash=key;
   }),key);
   await jump('no-such-unit');assert(await l('#tools-pane').isVisible());
   await use('more');await use('start');
   const round=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ng.quiz.round.f-method')));
   const first=(await round()).items[0];
   if(first.type==='mcq')await use('pick'+first.answer);
   else if(first.type==='num'){
    await l('.answer-form input').fill(String(first.answer));await l('.answer-form button').click();
   }else{
    await l('.answer-form textarea').fill('근거');await l('.answer-form button').click();await use('yes');
   }
   await use('next');
   const saved=await round();assert.equal(saved.i,1);
   await jump('length');assert(!await l('#tools-pane').isVisible());await l('#rulelab').waitFor();
   // 바로 가기로 장면만 열어도 입력 전에는 다음 단서가 보이지 않아야 한다.
   await jump('research');
   await use('quiz');assert.equal(await l('[data-use=start]').innerText(),'이어서 풀기');
   await use('start');assert.deepEqual(await round(),saved);
   await jump('research');assert(!await l('#tools-pane').isVisible());
   const frames=l('#frames-lab'),inputs=frames.locator('input');
   assert(!await frames.locator('.middle').isVisible());
   async function record(distance){
    await inputs.first().fill('+2');await inputs.last().fill(distance);await frames.locator('.go').click();
   }
   await record('2');assert(await frames.locator('.middle img').isVisible());
   await record('2');assert.match(await frames.locator('output').innerText(),/6에서 4/);
   await record('6');assert.match(await frames.locator('output').innerText(),/맞아/);
   await frames.locator('.again').click();assert(!await frames.locator('.middle').isVisible());
   await p.goto(base+'study.html#sugar');
   const sugar=l('#sugar-lab'),buttons=sugar.locator('button'),resultText=sugar.locator('.result');
   const options=[/조건이 같아/,/조각 크기만 달라/,/온도만 달라/,/함께 달라/];
   for(let i=0;i<4;i++){
    await buttons.nth(i>>1).click();await buttons.nth(2+i%2).click();
    assert.equal(await resultText.textContent(),'');
    await sugar.locator('.check').click();assert.match(await resultText.innerText(),options[i]);
   }
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
