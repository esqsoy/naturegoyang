const previews=new Map(),unitIds=Object.keys(studyPages);
const brand=document.querySelector('.brand'),info=document.getElementById('banner');
brand.removeAttribute('data-act');
brand.setAttribute('aria-label','전체 과정 열기');
document.getElementById('brand-n').textContent=TOTAL;
const courseButton=document.createElement('button');
courseButton.type='button';courseButton.className='course-open';
const recordButton=document.createElement('button');
recordButton.type='button';recordButton.textContent='내 기록';recordButton.className='record-open';
document.querySelector('.topbar-in').replaceChildren(brand,courseButton,recordButton);
brand.onclick=courseButton.onclick=()=>studyTools.catalog();
recordButton.onclick=()=>studyTools.history();
const placeKey='ng.study.reader.1';
let places={};
try{places=JSON.parse(localStorage.getItem(placeKey))||{}}catch{}
const nextUnit=id=>unitIds[unitIds.indexOf(id)+1];
// 절 제목 아래에 목표를 반복하지 않는다. 목표와 용어의 첫 정의는 목차에서 찾는다.
previewHTML=()=>'';
function unitIndex(sv,chunks){
  const toc=document.querySelector('.rd-body .toc');
  if(!toc||toc.querySelector('.unit-index'))return;
  const idx=document.createElement('div');
  idx.className='unit-index';
  const terms=new Map(),of=objOfChunk(chunks);
  chunks.forEach((c,j)=>{
    if(c.type==='text')for(const name of lessonTerms(c.body))if(!terms.has(name))terms.set(name,j);
  });
  function group(label,entries,cls){
    if(!entries.length)return;
    const d=document.createElement('details'),head=document.createElement('summary');
    head.textContent=label+' '+entries.length+'개';d.className=cls;d.append(head);
    const list=document.createElement('div');
    for(const [name,j] of entries){
      const jump=document.createElement('button');
      jump.type='button';jump.dataset.act='rd-go';jump.dataset.i=j;
      jump.innerHTML='<span>'+inl(name)+'</span><small>'+(j+1)+'쪽</small>';
      if(cls==='idx-terms')jump.onclick=()=>{
        const target=jump.firstElementChild.textContent;
        requestAnimationFrame(()=>{
          if(UI.study!==sv||sv.reader.i!==j)return;
          const word=[...document.querySelectorAll('.rd-body .md strong')].find(e=>e.textContent.trim()===target);
          if(word){
            const group=word.closest('.see-passage');
            if(group?.hidden)document.querySelector('.see')?.stages.move(+group.dataset.stage);
            word.classList.add('term-found');word.scrollIntoView({block:'center',behavior:'instant'})}
        });
      };
      list.append(jump);
    }
    d.append(list);idx.append(d);
  }
  group('학습 목표',NODE[sv.id].obj.map((name,i)=>[name,chunks.findIndex(c=>of(c)===i+1&&c.type==='text')]).filter(([,j])=>j>=0),'idx-goals');
  group('용어 찾기',[...terms].sort(([a],[b])=>a.localeCompare(b,'ko')),'idx-terms');
  toc.prepend(idx);
}
function revisit(sv,chunks){
  const recap=document.querySelector('.rd-body .md.sum');
  if(!recap||recap.querySelector('.return-question'))return;
  const start=chunks.find(c=>c.sec==='핵심 질문'&&c.type==='text');
  if(!start||chunks.findIndex(c=>c.sec==='요약')!==sv.reader.i)return;
  const question=document.createElement('details');
  question.className='return-question';
  question.innerHTML='<summary>처음 질문 다시 보기</summary>'+md(start.body);
  recap.prepend(question);
}
// 전체 주기율표는 기호를 읽을 수 있는 너비로 두고 선택한 족을 따라간다.
function followGroup(){
  const slider=document.querySelector('.rd-body .graph input[data-gv="g"]');
  if(!slider)return;
  const frame=slider.closest('figure').querySelector('.g-svg');
  frame.classList.add('element-groups');
  function center(){
    const band=frame.querySelector('svg .g-fill');
    if(!band||!frame.clientWidth)return;
    const a=band.getBoundingClientRect(),b=frame.getBoundingClientRect();
    frame.scrollLeft+=a.left+a.width/2-b.left-b.width/2;
  }
  // 그림을 다시 그리는 공통 input 처리 뒤에 새 띠를 찾는다.
  slider.addEventListener('input',()=>requestAnimationFrame(center));
  center();
}
let savePosition=true,returningToPage=false;
function rememberPage(){
  const sv=UI.study,R=sv.reader;
  const chunks=readChunks(sv);
  if(!R.toc){
    document.querySelectorAll('.rd-body .rd-obj').forEach(n=>n.remove());
    revisit(sv,chunks);
    if(sv.id==='c-matter')followGroup();
    if(!chunks[R.i].road&&chunks[R.i].sec!=='연결')parallelReader.mount(sv,chunks[R.i]);
    ngVisual.mount(sv.id,chunks[R.i]);
  }else unitIndex(sv,chunks);
  journey.draw(sv,chunks,returningToPage);
  // 마무리와 이전 단원의 회상은 journey가 만든 뒤 본문과 같은 방식으로 읽는다.
  if(!R.toc&&(chunks[R.i].road||chunks[R.i].sec==='연결'))parallelReader.mount(sv,chunks[R.i]);
  readingUI.mount(sv,chunks);
  readingStep.mount();
  if(savePosition&&(places.last!==sv.id||places[sv.id]?.i!==R.i))studyRecords.set('p/'+sv.id,R.i);
  places.last=sv.id;
  places[sv.id]={i:R.i};
  try{localStorage.setItem(placeKey,JSON.stringify(places))}catch{}
}
scrollToReader=()=>window.scrollTo({top:0,behavior:'instant'});
const originalPaint=paintLesson;
paintLesson=function(){originalPaint();if(UI.study?.reader){rememberPage();enableBack()}};
finishReading=function(sv){const id=nextUnit(sv.id);if(id)showUnit(id,true)};
// ‘다음’과 스페이스가 같은 범위의 글을 보여 준다. 현재 보이는 본문만 재므로
// 닫힌 풀이와 다른 그림의 지문, 메모, 하단 고정 도구는 읽을 분량에 넣지 않는다.
const readingStep=(()=>{
  let pending=0,observer;
  function view(){
    const next=document.querySelector('.rd-navbar .rd-next');
    const body=document.querySelector('.reader .rd-body');
    if(!next?.getClientRects().length||!body||UI.view!=='study'||UI.study?.step!=='lesson'||
       UI.study.reader?.toc||UI.study.reader?.whole||document.querySelector('dialog[open]'))return;
    const top=Math.max(0,document.querySelector('.topbar')?.getBoundingClientRect().bottom||0)+12;
    const bottom=Math.min(innerHeight,next.closest('.rd-navbar').getBoundingClientRect().top)-12;
    const rest=body.getBoundingClientRect().bottom-bottom;
    const room=document.scrollingElement.scrollHeight-innerHeight-scrollY;
    return {next,top,height:bottom-top,rest,more:rest>2&&room>1};
  }
  function label(v){
    if(!v)return;
    const {next,more}=v;
    const text=more?'더 읽기':next.dataset.label;
    if(!text)return;
    if(next.textContent!==text)next.textContent=text;
    next.setAttribute('aria-label',more?'이어서 더 읽기':next.dataset.name);
    next.disabled=!more&&next.dataset.end==='yes';
  }
  function schedule(){
    if(!pending)pending=requestAnimationFrame(()=>{pending=0;label(view())});
  }
  function mount(){
    observer?.disconnect();
    const body=document.querySelector('.reader .rd-body');
    if(!body)return;
    observer??=new ResizeObserver(schedule);
    observer.observe(body);
    observer.observe(document.querySelector('.rd-navbar'));
    schedule();
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  document.addEventListener('close',schedule,true);
  // 아래에 걸친 문장이 다음 화면에서도 잘리지 않도록 시작점을 찾는다.
  // 표 안에는 여러 열이 있으므로 같은 높이를 가로지르는 묶음을 모두 본다.
  function stepSize(v){
    const height=v.height;
    const fallback=Math.max(1,height-Math.min(58,height/3));
    const step=v.rest<=height-10?v.rest:fallback;
    const edge=v.top+height+12;
    let start=step;
    for(const el of document.querySelectorAll('.reader .rd-body :is(.parallel-pair,.see-prompt,.see-note)')){
      if(el.closest('details:not([open])'))continue;
      const r=el.getBoundingClientRect();
      if(r.top>=edge||r.top<=2)continue;
      // 실습은 조작에 따라 달라지는 한국어 원소를 영문 바로 뒤에 둔다.
      const ko=el.matches('[data-scene] .parallel-pair')&&el.nextElementSibling;
      const bottom=ko?Math.max(r.bottom,ko.getBoundingClientRect().bottom):r.bottom;
      const size=bottom-r.top;
      if(bottom<=edge||size>edge)continue;
      // 거의 한 화면을 차지하는 묶음은 여백만 줄여 위에서부터 읽는다.
      const pad=Math.min(v.top,Math.max(0,edge-size-1));
      const y=r.top-pad;
      if(y>=1)start=Math.min(start,y);
    }
    return start;
  }
  function read(v){
    if(!v?.more)return false;
    const before=scrollY;
    const step=stepSize(v);
    window.scrollBy({top:step,behavior:'instant'});
    label(view());
    return scrollY>before;
  }
  document.addEventListener('click',e=>{
    if(!e.target.closest?.('.rd-next'))return;
    const v=view();
    if(!v)return;
    if(read(v)||v.next.dataset.end==='yes'){
      e.preventDefault();e.stopImmediatePropagation();
    }else schedule();
  },true);
  return {mount,schedule,view,read};
})();

// 입력 중이거나 다른 조작에 초점이 있으면 원래 동작을 남긴다.
document.addEventListener('keydown',e=>{
  if(e.key!==' '||e.defaultPrevented||e.isComposing||e.keyCode===229||
     e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  const v=readingStep.view();
  if(!v)return;
  const {next}=v;
  if(e.target!==document.body&&e.target!==document.documentElement&&e.target!==next)return;
  e.preventDefault();
  if(e.repeat)return;
  if(e.target===next)next.blur();
  document.body.classList.add('reading-keys');
  if(readingStep.read(v))return;
  if(!next.disabled)next.click();
},true);
// 마우스로 언어·그림을 고른 다음에도 스페이스가 같은 선택을 반복하지 않도록 한다.
document.addEventListener('click',e=>{
  if(e.detail>0&&e.target.matches('.parallel-mode button')&&e.target===document.activeElement)e.target.blur();
});
const originalNext=rdNext;
rdNext=function(){
  const advance=document.querySelector('.rd-next')?.advance;
  if(advance){advance();return}
  originalNext();
};
const originalPrev=rdPrev;
rdPrev=function(){
  const retreat=document.querySelector('.rd-prev')?.retreat;
  if(retreat){retreat();return}
  const sv=UI.study,R=sv.reader,prev=unitIds[unitIds.indexOf(sv.id)-1];
  if(prev&&R.i===0){showUnit(prev,false,true);return}
  returningToPage=true;
  try{originalPrev()}finally{returningToPage=false}
};
function enableBack(){
  const btn=document.querySelector('.rd-prev');
  if(btn&&UI.study.id!==unitIds[0]&&UI.study.reader.i===0)btn.disabled=false;
}
function showUnit(id,first=false,last=false){
  if(!Object.hasOwn(studyPages,id))return;
  UI.view='study'; UI.cs=null;
  if(!previews.has(id)){
    const sv={id,mode:'learn',step:'lesson',lesson:{state:'done',md:placeExamples(studyPages[id])},chat:[],fixes:[]};
    const R=ensureReader(sv), saved=places[id];
    R.free=true;
    if(Number.isInteger(saved?.i)&&saved.i>=0&&saved.i<readChunks(sv).length){
      R.i=saved.i;
    }
    previews.set(id,sv);
  }
  const sv=UI.study=previews.get(id);
  sv.step='lesson';
  if(!first&&!last&&Number.isInteger(places[id]?.i)&&places[id].i<readChunks(sv).length&&sv.reader.i!==places[id].i)
    Object.assign(sv.reader,{i:places[id].i,whole:false,toc:false,revealed:false,typed:''});
  if(first)journey.reset(id);
  if(first||last)Object.assign(sv.reader,{i:last?readChunks(sv).length-1:0,whole:false,toc:false,revealed:false,typed:''});
  const m=document.getElementById('main');m.className='view-study';m.dataset.unit=id;
  m.innerHTML=studyView();
  m.querySelectorAll('.study-top').forEach(n=>n.remove());
  sv.heading=m.querySelector('.study-head');
  studyTools.nav('lesson');
  mountExamples();fitMath();
  rememberPage();enableBack();
  const box=m.querySelector('.study-side'),form=box.querySelector('form'),input=form.querySelector('textarea');
  box.querySelector('h3').textContent='질문과 메모';
  const log=box.querySelector('#chat-log');
  log.textContent='메모는 이 브라우저에 남아. 질문을 복사하면 지금 보고 있는 장면도 함께 복사돼.';
  input.placeholder='이 장면에서 궁금한 점을 적어 봐.';
  input.value=sv.draft||'';input.oninput=()=>sv.draft=input.value;
  const send=form.querySelector('[type=submit]'),note=form.querySelector('[data-act=fix-note]');
  send.textContent='질문 복사';note.removeAttribute('data-act');note.textContent='여기에 메모';
  const storeKey='ng.study.notes.1.'+id;
  const read=()=>JSON.parse(localStorage.getItem(storeKey)||'[]');
  function notes(){
    const el=box.querySelector('#fix-notes');el.replaceChildren();
    let list;try{list=read()}catch{return}
    for(const [i,n] of list.entries()){
      const row=document.createElement('div'),txt=document.createElement('p'),del=document.createElement('button');
      row.className='fix-i';row.textContent=n.where;txt.textContent=n.text;
      del.type='button';del.className='linkbtn';del.textContent='삭제';
      del.onclick=()=>{if(!confirm('이 메모를 지울까?'))return;try{const a=read();if(a[i]?.ts===n.ts){a.splice(i,1);localStorage.setItem(storeKey,JSON.stringify(a))}notes()}catch{toast('삭제하지 못했어.')}};
      row.append(txt);
      if(Number.isInteger(n.page)&&n.page>=0&&n.page<readChunks(sv).length){
        const go=document.createElement('button');
        go.className='linkbtn';go.textContent='이 장 다시 보기';go.type='button';
        go.onclick=()=>{box.closest('dialog')?.close();Object.assign(sv.reader,{i:n.page,toc:false,whole:false,revealed:false,typed:''});paintLesson();scrollToReader()};
        row.append(go);
      }
      row.append(del);el.append(row);
    }
  }
  function where(){
    const ex=activeExample(sv),scene=m.querySelector('.rd-body .see');
    return [NODE[id].t,ex?.title||('본문 '+(sv.reader.i+1)+'쪽'),ex?.state||scene?.dataset.caption].filter(Boolean).join(' · ');
  }
  note.onclick=()=>{
    const text=input.value.trim();if(!text)return input.focus();
    try{const a=read();a.unshift({text,where:where(),page:sv.reader.i,ts:Date.now()});localStorage.setItem(storeKey,JSON.stringify(a));sv.draft=input.value='';notes();toast('이 브라우저에 저장했어.')}catch{toast('저장하지 못했어. 입력한 글을 복사해 줘.')}
  };
  form.onsubmit=async e=>{
    e.preventDefault();e.stopPropagation();
    if(!input.value.trim())return input.focus();
    try{await navigator.clipboard.writeText(where()+'\n'+input.value.trim());toast('질문과 장면을 복사했어.')}catch{input.select();toast('선택한 질문을 직접 복사해 줘.')}
  };
  readingUI.notes(box);
  notes();window.scrollTo(0,0);
}

function jumpToScene(){
  const jump=location.hash.slice(1),key=jump==='paper'?'length':jump;
  if(!/^[a-z][a-z0-9-]*$/.test(key))return false;
  const photo='src img/'+key+'.jpg';
  const figure=[...ngVisual.scenes].find(([,scene])=>scene.anchor===key)?.[0];
  const id=figure?.split('/')[0]||unitIds.find(id=>id===key||examplesByUnit[id]?.includes(key)||
    Object.values(inlineScenes[id]||{}).includes(key)||studyPages[id].includes(photo));
  if(!id)return false;
  const chunks=readChunks({id,lesson:{md:placeExamples(studyPages[id])}});
  const i=figure?chunks.findIndex(c=>c.type==='text'&&c.body?.trim().split('\n')[0]==='#### '+figure.slice(id.length+1))
    :id===key?0:chunks.findIndex(c=>c.type==='scene'?c.key===key:c.body?.includes(photo));
  if(i<0)return false;
  // 같은 탭의 새 수업 링크 위에 이전 단원의 문제 창이 남지 않게 한다.
  document.querySelector('#tools-pane[open]')?.close();
  if(previews.has(id))Object.assign(previews.get(id).reader,{i,toc:false,whole:false,typed:'',revealed:false});
  journey.reset(id);
  studyRecords.set('p/'+id,i);places[id]={i};showUnit(id);
  history.replaceState(null,'',location.pathname+location.search);
  if(figure)requestAnimationFrame(()=>{
    const scene=document.querySelector('.see');
    if(scene?.dataset.visual===figure)scene.scrollIntoView({block:'start',behavior:'instant'});
  });
  if(studyPages[id].includes(photo))requestAnimationFrame(()=>{
    const target=document.querySelector('.rd-body img[src="img/'+key+'.jpg"]');
    if(target){
      target.loading='eager';
      target.decode().then(()=>{
        if(target.isConnected)target.scrollIntoView({block:'center',behavior:'instant'});
      }).catch(()=>{});
    }
  });
  if(jump==='paper')requestAnimationFrame(()=>{
    const paper=document.getElementById('paper');
    if(paper){
      const top=paper.previousElementSibling.getBoundingClientRect().top-80;
      window.scrollBy(0,Math.max(top,paper.getBoundingClientRect().bottom-innerHeight+16));
    }
  });
  return true;
}
normalize();
studyRecords.restore();
(async()=>{
  const linked=jumpToScene();
  if(!linked){
    savePosition=false;
    showUnit(unitIds.includes(places.last)?places.last:unitIds[0]);
    savePosition=true;
  }
  const start=UI.study,at=start.reader.i;
  let active=false;
  const mark=()=>{active=true};
  for(const event of ['pointerdown','keydown','wheel'])window.addEventListener(event,mark);
  await studyRecords.sync();
  for(const event of ['pointerdown','keydown','wheel'])window.removeEventListener(event,mark);
  const last=studyRecords.last();
  if(last&&!linked&&!active&&UI.study===start&&start.reader.i===at&&(last!==start.id||places[last]?.i!==at)){
    savePosition=false;showUnit(last);savePosition=true;
  }
})();
window.addEventListener('hashchange',jumpToScene);
