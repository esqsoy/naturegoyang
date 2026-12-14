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
// 목표는 각 절에서 읽고, 목록과 용어의 첫 정의는 목차에서 찾는다.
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
          if(word){word.classList.add('term-found');word.scrollIntoView({block:'center',behavior:'instant'})}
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
let savePosition=true;
function rememberPage(){
  const sv=UI.study,R=sv.reader;
  const chunks=readChunks(sv),n=chunks.length;
  if(!R.toc){
    revisit(sv,chunks);
    ngVisual.mount(sv.id,chunks[R.i]);
  }else unitIndex(sv,chunks);
  const last=R.i===n-1;
  const next=document.querySelector('.rd-next');
  const previous=document.querySelector('.rd-prev');
  if(previous)previous.textContent='이전 장';
  if(next&&!last){
    next.textContent='다음 장';
    next.setAttribute('aria-label','다음 장');
  }
  if(next&&last){
    const id=nextUnit(sv.id);
    next.textContent=id?'다음 단원 · '+NODE[id].s:'마지막 장';
    next.disabled=!id;
    next.setAttribute('aria-label',next.textContent);
  }
  if(last&&!R.toc&&!document.querySelector('.end-practice')){
    const end=document.createElement('section');end.className='end-practice';
    const t=document.createElement('b');t.textContent='기억을 확인해 볼까?';
    end.append(t);
    const a=NODE[sv.id].no,b=NODE[nextUnit(sv.id)]?.no;
    if(b>a+1){
      const gap=document.createElement('p');gap.className='course-gap';
      const range=b===a+2?String(a+1):((a+1)+'~'+(b-1));
      gap.textContent=range+'번은 아직 원고가 없어. 다음 단원을 누르면 '+b+'번으로 이어져.';
      end.append(gap);
    }
    for(const [act,text] of [['cards','카드로 복습하기'],['quiz','문제 풀기']]){
      const b=document.createElement('button');b.className='btn';b.textContent=text;
      b.onclick=()=>info.querySelector('[data-use='+act+']').click();end.append(b);
    }
    document.querySelector('.rd-body')?.append(end);
  }
  if(savePosition&&(places.last!==sv.id||places[sv.id]?.i!==R.i))studyRecords.set('p/'+sv.id,R.i);
  places.last=sv.id;
  places[sv.id]={i:R.i};
  try{localStorage.setItem(placeKey,JSON.stringify(places))}catch{}
}
const originalPaint=paintLesson;
paintLesson=function(){originalPaint();if(UI.study?.reader){rememberPage();enableBack()}};
finishReading=function(sv){const id=nextUnit(sv.id);if(id)showUnit(id,true)};
const originalPrev=rdPrev;
rdPrev=function(){
  const sv=UI.study,R=sv.reader,prev=unitIds[unitIds.indexOf(sv.id)-1];
  if(prev&&R.i===0){showUnit(prev,false,true);return}
  originalPrev();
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
  if(first||last)Object.assign(sv.reader,{i:last?readChunks(sv).length-1:0,whole:false,toc:false,revealed:false,typed:''});
  const m=document.getElementById('main');m.className='view-study';
  m.innerHTML=studyView();
  m.querySelectorAll('.study-top').forEach(n=>n.remove());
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
        go.onclick=()=>{Object.assign(sv.reader,{i:n.page,toc:false,whole:false,revealed:false,typed:''});paintLesson();scrollToReader()};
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
  const back=document.createElement('button');back.className='linkbtn ex-ask';back.textContent='설명으로';
  back.onclick=()=>{scrollToReader()};box.append(back);
  notes();window.scrollTo(0,0);
}

function jumpToScene(){
  const jump=location.hash.slice(1),key=jump==='paper'?'length':jump;
  if(!/^[a-z][a-z0-9-]*$/.test(key))return false;
  const photo='src img/'+key+'.jpg';
  const id=unitIds.find(id=>id===key||examplesByUnit[id]?.includes(key)||
    Object.values(inlineScenes[id]||{}).includes(key)||studyPages[id].includes(photo));
  if(!id)return false;
  const chunks=readChunks({id,lesson:{md:placeExamples(studyPages[id])}});
  const i=id===key?0:chunks.findIndex(c=>c.type==='scene'?c.key===key:c.body?.includes(photo));
  if(i<0)return false;
  if(previews.has(id))Object.assign(previews.get(id).reader,{i,toc:false,whole:false,typed:'',revealed:false});
  studyRecords.set('p/'+id,i);places[id]={i};showUnit(id);
  history.replaceState(null,'',location.pathname+location.search);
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
