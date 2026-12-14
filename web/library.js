(()=>{
const books = {
  epp:{name:'에프 이산수학 5판',size:18258520},
  camp:{name:'캠벨 생명과학 12판',size:519343757},
  thomas:{name:'토마스 미적분학 13판',size:41262928},
  ser:{name:'서웨이 대학물리학 9판', size:124008984},
  chem:{name:'맥머리 일반화학 8판', size:124451354},
  phys:{name:'핼리데이 일반물리학 11판', size:41884523}
};
const refs = [
  ['camp',629,'평균과 표준오차 읽기','averages'],
  ['camp',339,'카이제곱 검정','averages'],
  ['camp',790,'회귀직선으로 예측하기','averages'],
  ['thomas',385,'7.1 역함수의 기울기','growth'],
  ['thomas',390,'7.2 적분으로 정의한 자연로그','growth'],
  ['thomas',399,'7.3 자연지수함수의 미분·적분','growth'],
  ['thomas',403,'7.3 극한으로 만나는 e','growth'],
  ['thomas',409,'7.4 지수적 증가와 감소','cooling'],
  ['thomas',414,'7.4 뉴턴의 냉각 법칙','cooling'],
  ['thomas',418,'7.5 부정형과 로피탈 법칙','zoom'],
  ['thomas',423,'7.5 코시의 평균값 정리','zoom'],
  ['thomas',427,'7.6 역삼각함수의 각 범위','angle'],
  ['thomas',431,'7.6 역삼각함수의 미분','angle'],
  ['thomas',434,'7.6 역삼각함수로 적분하기','angle'],
  ['thomas',439,'7.7 쌍곡선 함수','hyperbola'],
  ['thomas',443,'7.7 역쌍곡선 함수의 미분','hyperbola'],
  ['thomas',448,'7.8 증가 속도 비교','hyperbola'],
  ['thomas',450,'7.8 작은 오와 큰 오','hyperbola'],
  ['thomas',729,'12.4 벡터곱','space'],
  ['thomas',735,'12.5 공간의 직선과 평면','space'],
  ['thomas',743,'12.6 원기둥면과 이차곡면','slices'],
  ['thomas',328,'6.1 단면으로 부피 구하기','cone'],
  ['thomas',339,'6.2 원통 껍질로 부피 구하기','cone'],
  ['epp',597,'9.2 선택을 차례로 세기','count'],
  ['epp',641,'9.5 순서를 무시하면','count'],
  ['epp',658,'9.6 중복을 허용하면','count'],
  ['epp',666,'9.7 파스칼의 공식과 이항정리','count'],
  ['camp',153,'그림 7.7 겉넓이와 부피의 관계','cube'],
  ['camp',54,'그림 1.25 조건을 통제한 실험','sugar'],
  ['thomas',19,'1.1 측정값을 점으로 그리기','time'],
  ['ser',62,'2.1 평균 속도와 평균 속력','time'],
  ['ser',41,'1.1 길이를 재는 기준','length'],
  ['ser',47,'1.4 단위 환산','units'],
  ['ser',61,'2.1 변위와 이동 거리','motion'],
  ['ser',62,'2.1 평균 속도와 평균 속력','research'],
  ['ser',48,'1.4 단위를 바꾸기 전의 예상','units'],
  ['chem',44,'1.4 길이와 측정','length'],
  ['chem',56,'1.11 단위 환산','units'],
  ['phys',41,'2-1 위치와 변위','motion'],
  ['phys',43,'2-1 평균 속도와 평균 속력','research'],
  ['chem',47,'1.6 부피와 측정','cube'],
  ['chem',49,'1.7 밀도와 측정'],
  ['chem',64,'1.28 · 1.30 눈금 읽기']
];
const questions = {
  averages:'그림에서 평균 양쪽의 짧은 선은 무엇의 퍼짐을 나타낼까?',
  zoom:'같은 간격으로 나눈 두 높이의 비가 왜 1만큼 다를까?',
  angle:'높이가 같아도 돌린 각을 하나로 정할 수 없는 까닭은?',
  hyperbola:'두 수를 맞바꾸면 점의 어느 좌표가 달라질까?',
  growth:'기울기를 그 점의 높이로 나누면 어떤 수가 남을까?',
  cooling:'차의 온도와 실온의 차이가 절반이 되는 데 얼마나 걸릴까?',
  space:'벡터곱의 길이를 그대로 두고 방향만 뒤집으려면 어떻게 할까?',
  slices:'두 그릇의 단면을 구별하려면 어느 높이에서 자르면 될까?',
  cone:'같은 컵을 가로로 자를 때와 껍질처럼 감을 때 무엇을 곱해야 할까?',
  count:'방향을 따질 때 세었던 두 경우가 언제 하나의 경우가 될까?',
  time:'점과 점 사이를 어떻게 이을지는 무엇을 근거로 정할까?',
  sugar:'캠벨의 실험에서 각설탕의 크기처럼 바꾼 조건은 무엇일까?',
  length:'친구가 같은 길이의 선을 그리려면 무엇을 알려 줘야 할까?',
  units:'원하는 단위만 남기려면 환산 인자를 어느 쪽으로 곱해야 할까?',
  motion:'구슬이 돌아선 위치를 몰라도 변위를 구할 수 있을까?',
  research:'세 사진에 촬영 시각을 더하면 평균 속도와 평균 속력 중 어느 쪽이 정해질까?',
  cube:'한 변이 1 cm인 블록 하나의 부피를 mL로 쓰면 얼마일까?'
};
const dialog=document.createElement('dialog');
dialog.id='library';
dialog.setAttribute('aria-labelledby','lib-heading');
dialog.innerHTML=`
<div class="bar"><h2 id="lib-heading">소장 교재</h2><button data-action="close">수업으로</button></div>
<div class="choices">
  <b>이 수업과 함께 읽기</b><p class="prompt"></p><div class="here"></div>
  <p class="note">읽을 절을 누르고 해당 판의 PDF를 골라 줘. 쪽수는 파일의 첫 장부터 세었어.</p>
  <div class="other"></div>
  <details><summary>다른 책이나 판본 열기</summary>
    <p class="note">가지고 있는 PDF를 첫 장부터 열고 원하는 쪽으로 이동할 수 있어.</p>
    <button data-action="select">PDF 직접 선택</button>
  </details>
  <p class="note">책은 이 기기에서만 읽어. 수업으로 돌아가도 같은 탭에서는 선택한 책을 다시 열 수 있어. 새로고침하거나 탭을 닫으면 다시 골라야 해.</p>
  <button data-action="clear" hidden>선택한 책 모두 해제</button>
</div>
<div class="status" role="status"></div>
<div class="sheet" hidden><canvas role="img"></canvas></div>
<form class="actions" hidden>
  <button type="button" data-action="list">목록</button>
  <button type="button" data-action="prev">이전</button>
  <label><input inputmode="numeric" type="number" min="1" required aria-label="PDF 쪽 번호"> / <span></span></label>
  <button type="submit">이동</button>
  <button type="button" data-action="next">다음</button>
  <button type="button" data-action="zoom">확대</button>
</form>
<input hidden type="file" accept="application/pdf,.pdf">`;
document.body.append(dialog);
const $=query=>dialog.querySelector(query), action=k=>$('[data-action="'+k+'"]');
const heading=$('h2'), choices=$('.choices'), sheet=$('.sheet'), form=$('form'), canvas=$('canvas');
const pick=$('[type=file]'), number=$('[type=number]'), status=$('.status');
const files=new Map();
if(window.localShelf){
  for(const [id,size] of Object.entries(window.localShelf)){
    if(books[id]?.size!==size)continue;
    files.set(id,{size,slice:(a,b)=>({arrayBuffer:async()=>{
      const res=await fetch('books/'+id,{signal:AbortSignal.timeout(15000),headers:{Range:'bytes='+a+'-'+(b-1),'X-Study-Key':window.localKey}});
      if(res.status!==206)throw Error();
      return res.arrayBuffer();
    }})});
  }
  $('.choices > .note:last-of-type').textContent='이 컴퓨터에 내려받은 책은 바로 열려. 클라우드에만 있는 책은 내려받은 뒤 새로고침해 줘.';
}
let focusRef, wanted, pdf, task, render, active, pos=1, zoom=1, sequence=0;
function message(t='',error=false){
  status.classList.toggle('error',error);
  status.textContent=t;
}
function stop(){
  sequence++;
  render?.cancel();
  render=null;
  task?.destroy().catch(()=>{});
  task=pdf=active=null;
  canvas.style.visibility='hidden';
  canvas.width=canvas.height=1;
}
function menu(){
  stop();
  message();
  heading.textContent='소장 교재';
  $('.prompt').textContent=questions[focusRef[3]]||'다른 판본이나 목록에 없는 책은 아래에서 직접 선택할 수 있어.';
  sheet.hidden=form.hidden=true;
  choices.hidden=false;
  choices.scrollTop=0;
  action('clear').hidden=!files.size;
  const here=$('.here'),other=$('.other');
  here.replaceChildren();other.replaceChildren();
  const options=[...refs,...Object.keys(books).map(k=>[k,1,'첫 장부터 열기'])];
  if(files.has('extra'))options.push(['extra',1,'직접 선택한 책']);
  for(const ref of options){
    const [id,page,title]=ref;
    const btn=document.createElement('button');
    btn.className='ref';
    const caption=document.createElement('small'),label=document.createElement('b');
    caption.textContent=(books[id]?.name||'개인 PDF')+' · PDF '+page+'쪽';
    label.textContent=title+(files.has(id)?' · 열기':window.localShelf?.[id]===0?' · 다운로드 필요':' · 선택');
    btn.append(caption,label);
    btn.onclick=()=>{if(files.has(id))openFile(ref);else select(ref)};
    (ref[3]===focusRef[3]||(!ref[3]&&focusRef[3]==='other')?here:other).append(btn);
  }
}
function select(ref){
  wanted=ref;
  pick.value='';
  pick.click();
}
pick.onchange=()=>{
  const f=pick.files[0];
  if(!f||!wanted)return;
  const id=wanted[0];
  if(books[id]&&f.size!==books[id].size){
    message('등록된 '+books[id].name+' 파일과 달라. 다른 판본이라면 ‘다른 책이나 판본 열기’를 써 줘.',true);
    choices.scrollTop=0;
    return;
  }
  files.set(id,f);
  openFile(wanted);
};
async function openFile(ref){
  stop();
  const token=sequence;
  const [id,page]=ref, file=files.get(id);
  active=id;
  zoom=1;
  heading.textContent=books[id]?.name||'개인 PDF';
  choices.hidden=true;
  sheet.hidden=form.hidden=false;
  form.querySelectorAll('button,input').forEach(e=>e.disabled=true);
  action('list').disabled=false;
  number.value=page;
  $('form span').textContent='…';
  message('책을 여는 중…');
  try{
    const lib=await import('./pdfjs/pdf.min.mjs');
    if(token!==sequence)return;
    lib.GlobalWorkerOptions.workerSrc=new URL('./pdfjs/pdf.worker.min.mjs',location.href).href;
    const range=new lib.PDFDataRangeTransport(file.size,new Uint8Array(),true);
    range.requestDataRange=async(start,end)=>{
      try{
        const bytes=new Uint8Array(await file.slice(start,end).arrayBuffer());
        if(token===sequence)range.onDataRange(start,bytes);
      }catch{if(token===sequence)fail(id)}
    };
    task=lib.getDocument({range,disableStream:true,disableAutoFetch:true,isEvalSupported:false,
      wasmUrl:new URL('./pdfjs/wasm/',location.href).href,
      standardFontDataUrl:new URL('./pdfjs/standard_fonts/',location.href).href});
    task.onPassword=()=>{if(token===sequence)fail(id,'비밀번호가 없는 PDF를 골라 줘.')};
    const doc=await task.promise;
    if(token!==sequence)return;
    pdf=doc;
    if(id==='camp'&&window.ngCampbellEdition&&doc.fingerprints[0]===window.ngCampbellEdition){
      // Three exercise pages in this edition have unreadable black background
      // strips. Suppress only these decorative rasters during local rendering.
      const factory=doc.canvasFactory,create=factory.create.bind(factory);
      factory.create=(...size)=>{
        const item=create(...size),ctx=item.context,paint=ctx.drawImage;
        ctx.drawImage=function(source,...args){
          if(pdf===doc&&[339,629,790].includes(pos)&&[652,653].includes(source.width)&&[130,137].includes(source.height))return;
          return paint.call(this,source,...args);
        };
        return item;
      };
    }
    number.max=doc.numPages;
    $('form span').textContent=doc.numPages;
    form.querySelectorAll('button,input').forEach(e=>e.disabled=false);
    await show(page);
  }catch{if(token===sequence)fail(id)}
}
function fail(id,t='책을 읽지 못했어. 파일 앱에서 다운로드를 마친 뒤 다시 골라 줘.'){
  files.delete(id);
  menu();
  message(t,true);
}
let run=0;
async function show(n){
  if(!pdf||!Number.isInteger(n)||n<1||n>pdf.numPages)return;
  const turn=++run,token=sequence;
  render?.cancel();
  pos=n;
  number.value=pos;
  action('prev').disabled=n===1;
  action('next').disabled=n===pdf.numPages;
  action('zoom').textContent=zoom===1?'확대':'맞춤';
  message('PDF '+n+'쪽을 여는 중…');
  canvas.style.visibility='hidden';
  try{
    const page=await pdf.getPage(n);
    if(turn!==run||token!==sequence)return;
    const v=page.getViewport({scale:1});
    const width=sheet.clientWidth*zoom;
    const scale=Math.min(width*Math.min(2,devicePixelRatio)/v.width,2600/Math.max(v.width,v.height));
    const viewport=page.getViewport({scale});
    canvas.width=Math.ceil(viewport.width);
    canvas.height=Math.ceil(viewport.height);
    canvas.style.width=width+'px';
    canvas.setAttribute('aria-label',heading.textContent+' PDF '+n+'쪽');
    render=page.render({canvasContext:canvas.getContext('2d'),viewport});
    await render.promise;
    if(turn!==run||token!==sequence)return;
    canvas.style.visibility='visible';
    sheet.scrollTo(0,0);
    const ref=refs.find(r=>r[0]===active&&r[1]===n);
    const bg=active==='camp'&&[339,629,790].includes(n)&&window.ngCampbellEdition&&pdf.fingerprints[0]===window.ngCampbellEdition;
    message((bg?'배경 띠 숨김 · ':'')+(ref?ref[2]+' · ':'')+'PDF '+n+'쪽');
    page.cleanup();
  }catch{if(turn===run&&token===sequence)fail(active)}
}
form.onsubmit=e=>{e.preventDefault();show(number.valueAsNumber)};
action('prev').onclick=()=>show(pos-1);
action('next').onclick=()=>show(pos+1);
action('zoom').onclick=()=>{zoom=zoom===1?2:1;show(pos)};
action('list').onclick=menu;
action('select').onclick=()=>select(['extra',1,'개인 PDF']);
action('clear').onclick=()=>{files.clear();pick.value='';menu()};
action('close').onclick=()=>dialog.close();
dialog.onclose=stop;
let timer;
window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(dialog.open&&pdf)show(pos)},160)});
function attachBook(article,key){
  const ref=refs.find(r=>r[3]===key);
  if(!ref)return;
  const b=document.createElement('button');
  b.className='shelf';
  b.innerHTML='<small>소장 교재</small><span>'+books[ref[0]].name.split(' ')[0]+' '+ref[2]+'</span>';
  b.onclick=()=>{focusRef=ref;dialog.showModal();menu();action('close').focus()};
  article.querySelector('h1,h3').after(b);
}
window.openStudyBooks=key=>{
  focusRef=refs.find(r=>r[3]===key)||['',1,'','other'];dialog.showModal();menu();action('close').focus();
};
for(const article of document.querySelectorAll('main article'))attachBook(article,article.id);
document.addEventListener('study-example',e=>attachBook(e.detail.node,e.detail.key));
})();
