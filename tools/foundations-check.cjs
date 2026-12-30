// 1~17번을 빈 기록에서 순서대로 넘긴다. 숨겨진 본문과 실제로 읽는 풀이를 구별한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const p=await browser.newPage({viewport:{width,height:width===320?670:844},isMobile:width<980,hasTouch:width<980});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base+'study.html?lang=ko#f-algebra');
   await p.locator('.rd-next').waitFor();
   const result=await p.evaluate(()=>{
    const ids=['f-algebra','f-measure','f-method','f-ratio','f-func','f-sci','f-trig','f-vector','c-matter','f-logic','f-proof','b-life','f-set','f-induct','f-limit','e-sphere','f-deriv'];
    let scrolls=0;
    const pages=[],states=new Set(),moves={},reviews=[],answers=new Map();
    const text=n=>n.innerText.replace(/\s/g,'');
    for(let i=0;i<2000;i++){
     const sv=UI.study,id=sv.id,no=ids.indexOf(id),idx=sv.reader.i;
     const next=document.querySelector('.rd-next'),kind=next.dataset.move,pane=document.querySelector('.rd-body');
     const name=id+'/'+idx+'/'+kind+'/'+pane.querySelector('.see-stage')?.getAttribute('aria-label');
     const check=(ok,message)=>{if(!ok)throw Error(name+' '+message)};
     check(no>=0&&!states.has(name),'되풀이 또는 범위');
     states.add(name);
     const key=id+'/'+idx;
     if(pages.at(-1)!==key)pages.push(key);
     moves[kind]=(moves[kind]||0)+1;
     check(!pane.querySelector('.katex-error,code.tex,.g-err')&&document.documentElement.scrollWidth<=innerWidth+1,'표시 오류');
     for(const el of pane.querySelectorAll('.katex,.katex-display,.md,.parallel-pair,.g-sl')){
      if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)throw Error(name+' 가로 넘침 '+el.textContent.slice(0,38));
     }
     if(['review','question','arrived','recalled'].includes(kind)){
      const turn=pane.querySelector('.journey-turn'),q=text(turn.querySelector('.journey-text'));
      const answer=turn.querySelector('.journey-answer'),a=text(answer.querySelector('.journey-text'));
      const open=['arrived','recalled'].includes(kind);
      check(!!answer.getClientRects().length===open,'풀이를 보여 주는 시점');
      if(kind==='arrived'){
       check(q&&a&&turn.querySelector('.journey-lead .journey-label').textContent.includes(NODE[trail[id].next].t),'다음 단원 연결');
       answers.set(id,[q,a]);
      }else if(kind==='recalled'){
       const from=ids[no-3],prior=answers.get(from);
       check(prior&&prior[0]!==q&&prior[1]!==a,'조건을 바꾼 질문과 풀이');
       const saved=answer.querySelector('.journey-original');
       check(saved&&!saved.open,'앞 단원 비교는 선택');
       saved.open=true;
       const old=[...saved.querySelectorAll('.journey-text')].map(text);
       check(prior[0]===old[0]&&prior[1]===old[1],'앞 단원 원문 비교');
       saved.open=false;
       reviews.push(from);
      }
     }
     if(id==='f-deriv'&&kind==='arrived')break;
     check(!next.disabled,'조기 종료');
     for(let j=0;;j++){
      const y=scrollY,stage=pane.querySelector('.see')?.stages.current;
      const end=pane.getBoundingClientRect().bottom-document.querySelector('.rd-navbar').getBoundingClientRect().top;
      next.click();
      if(!pane.isConnected||kind!==next.dataset.move||stage!==pane.querySelector('.see')?.stages.current){
       check(end<=1,'아래 글 건너뜀 '+end);break;
      }
      check(j<50&&scrollY>y&&scrollY-y<innerHeight,'읽기 중단');
      scrolls++;
     }
    }
    const expected=ids.flatMap(id=>readChunks(previews.get(id)).map((_,i)=>id+'/'+i));
    if(expected.join()!==pages.join())throw Error('쪽 누락 또는 순서 변경');
    return {pages:pages.length,states:states.size,moves,reviews,scrolls};
   });
   console.log(width,JSON.stringify(result));
   assert.equal(result.pages,1219);
   assert.deepEqual(result.moves,{figure:119,passage:66,page:863,check:259,checked:259,question:17,arrived:17,review:14,recalled:14});
   assert.deepEqual(result.reviews,['f-algebra','f-measure','f-method','f-ratio','f-func','f-sci','f-trig','f-vector','c-matter','f-logic','f-proof','b-life','f-set','f-induct']);
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
