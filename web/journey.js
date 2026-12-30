// 본문을 옮겨 다니지 않고 그림, 점검, 이전 질문과 다음 단원을 잇는다.
// 학습 기록의 쪽 번호는 그대로 쓰고, 이 기기에서만 쪽 안의 위치를 덧붙인다.
const journey=(()=>{
  const key='ng.journey.1';
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
  const keep=()=>{try{localStorage.setItem(key,JSON.stringify(saved))}catch{}};
  const original=readChunks;
  readChunks=function(sv){
    const chunks=original(sv),r=trail[sv.id];
    if(r)chunks.push({sec:r.next?'다음 단원으로':'마지막 질문',grp:'road',type:'text',road:true,sub:'',body:r.q});
    return chunks;
  };
  const node=(tag,cls,text)=>{
    const e=document.createElement(tag);
    e.className=cls;
    if(text)e.textContent=text;
    return e;
  };
  function paragraph(text){
    const p=node('div','md journey-text');
    p.innerHTML=md(text);return p;
  }
  function revealBlock(text){
    const e=node('div','journey-answer');
    e.append(node('b','journey-label','풀이'),paragraph(text));
    return e;
  }
  function scroll(el){
    const r=el.getBoundingClientRect();
    if(r.top<65||r.bottom>innerHeight-70)window.scrollBy({top:Math.min(r.top-78,r.bottom-innerHeight+82),behavior:'instant'});
  }
  function insertPrerequisites(sv,body){
    const missing=NODE[sv.id].pre.filter(u=>Object.hasOwn(primers,u));
    if(!missing.length)return;
    const box=node('section','journey-pre');
    box.append(node('b','journey-label','여기서 필요한 생각'));
    for(const u of missing){
      box.append(node('h4','',NODE[u].t),paragraph(primers[u]));
    }
    body.append(box);
  }
  function nextPassage(sv,answer){
    const passage=trail[sv.id],next=NODE[passage.next];
    const lead=node('section','journey-lead');
    lead.append(node('b','journey-label',next?'다음 이야기 · '+next.t:'마지막으로'),paragraph(passage.lead));
    if(next&&next.no>NODE[sv.id].no+1){
      const start=NODE[sv.id].no+1,last=next.no-1;
      const gap=node('details','course-gap');
      gap.append(node('summary','',(start===last?start:start+'~'+last)+'번은 집필 중 · '+next.no+'번으로 이어져. 핵심 개념 보기'));
      for(const u of PATH.slice(start-1,last)){
        gap.append(node('h4','',NODE[u].no+'번 · '+NODE[u].t),paragraph(primers[u]));
      }
      lead.append(gap);
    }
    answer.append(lead);
    const practice=node('details','journey-tools');
    practice.append(node('summary','','더 연습하기'));
    for(const [act,text] of [['cards','암기 카드'],['quiz',QUIZ_BANK[sv.id]?.length?'확인 문제':'본문 점검'],['books','교재 문제']]){
      const b=node('button','btn',text);b.type='button';
      b.onclick=()=>info.querySelector('[data-use='+act+']').click();practice.append(b);
    }
    answer.append(practice);
  }
  // 단원을 둘 더 지난 뒤부터 풀이를 보았던 질문을 한 번씩 다시 만난다.
  // 먼저 읽어 본 적 없는 단원을 중간에서 시작한 사람에게 묻지 않는다.
  function prior(id){
    const from=unitIds[unitIds.indexOf(id)-3];
    return from&&saved[from]?.tried?from:null;
  }
  function draw(sv,chunks,backwards){
    const R=sv.reader,cur=chunks[R.i],body=document.querySelector('.rd-body');
    const next=document.querySelector('.rd-next'),prev=document.querySelector('.rd-prev');
    if(!body||!next||!cur)return;
    const id=sv.id,nxt=nextUnit(id);
    const local=saved[id]||{};
    const at=local.page===R.i?local:{};
    const page={page:R.i,tried:local.tried};
    function remember(stage){
      Object.assign(page,stage);
      saved[id]=page;keep();
    }
    function buttons(label,forward,back,disabled=false,kind='page'){
      next.textContent=kind==='arrived'&&!disabled?'다음 단원':label;
      next.setAttribute('aria-label',label);
      Object.assign(next.dataset,{label:next.textContent,name:label,end:disabled?'yes':'no'});
      readingStep.schedule();
      next.disabled=disabled;next.dataset.move=kind;
      next.advance=forward;prev.retreat=back;
      prev.textContent='이전';
      prev.disabled=!back&&!R.i&&id===unitIds[0];
    }
    const ordinary=()=>buttons(chunks[R.i+1]?.road?'한 번 풀어 보기':'다음',null,null);
    ordinary();
    if(R.toc){
      buttons('본문으로',()=>{R.toc=false;paintLesson()},null,false,'toc');return;
    }
    if(cur.sec==='핵심 질문')insertPrerequisites(sv,body);
    if(cur.type==='check'){
      // 앱의 원래 입력 폼과 해설을 그대로 사용한다.
      if(!R.revealed){
        const form=body.querySelector('#chk-form');
        if(at.kind==='check'&&at.open&&form){
          R.revealed=true;paintLesson();return;
        }
        remember({kind:'check',open:false});
        if(form)buttons('풀이 보기',()=>form.requestSubmit(),null,false,'check');
      }else{
        remember({kind:'check',open:true});
        buttons('다음',null,()=>{remember({open:false});R.revealed=false;paintLesson()},false,'checked');
      }
      return;
    }
    const review=cur.sec==='연결'&&chunks[R.i-1]?.sec!=='연결'&&prior(id);
    if(cur.road||review){
      const from=review||id,original=trail[from];
      const apply=!!(review&&original.apply);
      const entry=apply?original.apply:original;
      const section=node('section','journey-turn');
      const title=apply?'조건을 바꿔 보면':'다시 만난 질문';
      section.append(node('b','journey-label',review?title+' · '+NODE[from].t:'배운 것을 써 보자'));
      section.append(paragraph(entry.q));
      const answer=revealBlock(entry.a);
      if(apply){
        const diagram=ngVisual.review?.(from);
        if(diagram)answer.firstElementChild.after(diagram);
        const before=node('details','journey-original');
        before.append(node('summary','','앞서 푼 문제와 비교하기'),paragraph(original.q),paragraph(original.a));
        answer.append(before);
      }
      if(cur.road)nextPassage(sv,answer);
      const show=node('button','btn journey-show','풀이 보기');
      show.type='button';
      section.append(show,answer);
      if(cur.road)body.replaceChildren(section);
      else{
        const links=node('details','journey-tools');
        links.append(node('summary','','이 단원과 이어지는 내용'),...body.childNodes);
        body.append(section,links);
      }
      const reveal=()=>{
        remember({kind:'question',from,apply,open:true,...(cur.road?{tried:true}:{})});
        answer.hidden=false;show.hidden=true;
        if(cur.road){
          buttons(nxt?'다음 단원 · '+NODE[nxt].s:'마지막 장',null,hide,!nxt,'arrived');
        }else buttons('다음',null,hide,false,'recalled');
        fitMath();
      };
      const look=()=>{reveal();scroll(answer)};
      const hide=()=>{
        remember({kind:'question',from,apply,open:false});
        answer.hidden=true;show.hidden=false;
        buttons('풀이 보기',look,null,false,review?'review':'question');
      };
      show.onclick=look;
      const open=at.kind==='question'&&at.from===from&&!!at.apply===apply&&at.open;
      if(open)reveal();else hide();
      return;
    }
    const panel=body.querySelector('.see');
    if(panel){
      const controls=panel.stages;
      const end=controls.size-1;
      function change(i){
        remember({kind:'visual',step:i});
        buttons('다음',i<end?()=>controls.move(i+1):null,
          i?()=>controls.move(i-1):null,false,i<end?'figure':'passage');
      }
      const savedStep=at.kind==='visual'&&Number.isInteger(at.step)?Math.max(0,Math.min(end,at.step)):0;
      const stage=backwards?end:savedStep;
      controls.restore(stage);
      controls.onmove=change;
      change(stage);
      return;
    }
    if(local.kind)remember({});
  }
  function reset(id){
    saved[id]={tried:saved[id]?.tried};keep();
  }
  return {draw,reset};
})();
