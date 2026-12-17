// Keep the study pane alive while practising. Closing returns to the same experiment.
const studyTools=(()=>{
 const records=studyRecords;
 const dlg=document.createElement('dialog');
 dlg.id='tools-pane';
 dlg.innerHTML='<header><h2 id="pane-name"></h2><button class="btn" type="button">닫기</button></header><div class="pane-body"></div>';
 dlg.setAttribute('aria-labelledby','pane-name');document.body.append(dlg);
 const body=dlg.querySelector('.pane-body');
 const unit=()=>UI.study.id;
 const btn=(label,act,cls='btn')=>'<button type="button" class="'+cls+'" data-use="'+act+'">'+label+'</button>';
 const on=(act,fn)=>{const b=dlg.querySelector('[data-use="'+act+'"]');if(b)b.onclick=fn};
 let view='',dueRound=false;
 const open=(title,html,kind)=>{
   view=kind;dlg.querySelector('h2').textContent=title;
   body.innerHTML=html;
   if(!dlg.open)dlg.showModal();
   body.scrollTop=0;
 };
 dlg.querySelector('header button').onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>{
   UI.view='study';UI.study.step='lesson';UI.cs=null;view='';nav();
 });
 function nav(){
   const n=NODE[unit()],u=n.id;
   courseButton.textContent='전체 과정 · '+n.no+'번';
   document.querySelector('#main .stepper')?.remove();
   info.innerHTML='<nav class="study-modes" aria-label="학습 도구">'+
      btn('읽기','read')+btn('암기 카드','cards')+btn('확인 문제','quiz')+btn('교재','books')+'</nav>';
   info.querySelector('[data-use=read]').onclick=()=>scrollToReader();
   info.querySelector('[data-use=cards]').onclick=()=>cards(false);
   info.querySelector('[data-use=quiz]').onclick=()=>quizHome();
   info.querySelector('[data-use=books]').onclick=()=>books();
   const count=dueCards().length;
   recordButton.textContent=count?'복습 '+count:'내 기록';
 }
 function go(u,page){
   if(dlg.open)dlg.close();
   if(page!=null){
     const prev=previews.get(u);
     if(prev)Object.assign(prev.reader,{i:page,whole:false,toc:false,typed:'',revealed:false});
     places[u]={i:page};records.set('p/'+u,page);
   }
   showUnit(u);
 }
 function catalog(term=''){
   open('전체 과정','<div class="pane-lead">전체 '+TOTAL+'단원 중 '+unitIds.length+'단원을 읽을 수 있어. 아래쪽 버튼으로 그림, 풀이, 다음 단원을 차례로 볼 수 있어.</div>'+
     '<input type="search" class="find-unit" aria-label="단원 찾기" placeholder="번호, 단원 이름, 질문으로 찾기">'+
     '<div class="catalog"></div>','catalog');
   const input=body.querySelector('input'),list=body.querySelector('.catalog');
   function fill(){
     const q=input.value.trim().toLowerCase().replace(/\s/g,'');
     list.replaceChildren();let tier=0;
     for(const u of PATH){
       const n=NODE[u],live=Object.hasOwn(studyPages,u);
       if(q&&!((/^\d+$/.test(q))?n.no===Number(q):(n.t+n.q+DOM[n.d].name+n.sym).toLowerCase().replace(/\s/g,'').includes(q)))continue;
       if(n.tier!==tier){tier=n.tier;const h=document.createElement('h3');h.textContent=TIERS[tier].label;list.append(h)}
       const b=document.createElement('button');b.disabled=!live;
       if(unit()===u)b.setAttribute('aria-current','page');
       const at=places[u]?.i;
       b.innerHTML='<span style="--tone:var('+DOM[n.d].c+')">'+n.no+'</span><b>'+esc(n.t)+'</b><small>'+
       (!live?'집필 예정':unit()===u?'읽는 중':at!=null?(at+1)+'쪽':DOM[n.d].name)+'</small>';
       b.onclick=()=>go(u);list.append(b);
     }
     if(!tier)list.textContent='조건에 맞는 단원이 없어.';
   }
   input.value=term;input.oninput=fill;fill();
   if(!term)list.querySelector('[aria-current]')?.scrollIntoView({block:'center'});
 }
 document.addEventListener('click',e=>{
   const link=e.target.closest('[data-act="sel"]');if(!link)return;
   e.stopImmediatePropagation();e.preventDefault();
   const id=link.dataset.id;
   // 참고한 단원은 지금의 쪽과 메모, 복습 위치를 바꾸지 않고 읽는다.
   if(link.closest('.rd-body')&&!dlg.open){
     const n=NODE[id],src=studyPages[id];
     const passage=src?src.split(/^## 요약[ ]*$/m).at(-1).trim():primers[id];
     if(n&&passage){
       const intro=src?'단원 요약':'집필 중 · 필요한 개념';
       open(n.t,'<div class="journey-ref"><p class="journey-label">'+intro+'</p><div class="md">'+
         md(passage)+'</div>'+btn('읽던 곳으로','resume','btn primary')+'</div>','reference');
       body.querySelectorAll('[data-act="sel"]').forEach(b=>b.replaceWith(b.textContent));
       on('resume',()=>dlg.close());fitMath();return;
     }
   }
   if(view==='reference'&&dlg.open)return;
   if(!Object.hasOwn(studyPages,id)){catalog(String(NODE[id]?.no||''));return}
   go(id);
 },true);
 const baseRender=render;
 render=function(){
   if(view==='cards'&&dlg.open){drawCards();return}
   if(UI.study)showUnit(unit());else baseRender();
 };
 const keyForCards=()=>dueRound?'ng.review.queue':'ng.cards.queue.'+unit();
 function sessionRead(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
 function sessionWrite(k,data){
   try{if(data==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(data))}
   catch{toast('이 기기에서 연습 상태를 저장할 수 없어.')}
 }
 function cards(due){
   dueRound=due;
   const u=unit();
   UI.cs=null;
   const key=keyForCards(),cached=sessionRead(key);
   if(cached?.queue?.length){
     cached.queue=cached.queue.filter(it=>cardOf(it.u,it.id)&&(due?cached.recall[it.u+'/'+it.id]||cached.copy&&cached.queue[0]===it||cst(it.u)[it.id]?.[2]<=dnum():!cst(u)[it.id]));
     if(cached.queue.length)UI.cs=cached;
   }
   if(!UI.cs){
     if(!due)startLearnSession(u);
     else UI.cs={mode:'review',state:'ready',queue:dueCards().filter(it=>cardOf(it.u,it.id)).slice(0,80),graded:{},recall:{},counts:{1:0,2:0,3:0},done:0,total:Math.min(80,dueCards().length)};
   }
   drawCards();
 }
 const after=afterCard;
 afterCard=function(cs,u){
   after(cs,u);
   for(const [id,v] of Object.entries(cst(u)))records.set('c/'+u+'/'+id,...v);
 };
 function drawCards(){
   const cs=UI.cs,u=unit(),all=liveItems(u),done=all.filter(c=>cst(u)[c.id]).length;
   const remaining=cs.queue.length;
   sessionWrite(keyForCards(),remaining?cs:null);
   let h='<p class="pane-lead">'+(dueRound?'오늘 복습 · 남은 카드 '+remaining+'장':esc(NODE[u].t)+' · '+done+' / '+all.length+'장 떠올림')+'</p>';
   if(remaining)h+=cardBox(cs);
   else h+='<h3>이번 카드 연습을 마쳤어.</h3><p>다음 복습일은 카드마다 다르게 정해져. 내 기록에서 확인할 수 있어.</p>'+btn('내 기록','hist')+btn('확인 문제','quiz','btn primary');
   h+='<details class="stack"><summary>이 단원의 카드 '+all.length+'장 찾아보기</summary><div></div></details>';
   open(dueRound?'오늘 복습':'암기 카드',h,'cards');
   body.querySelector('[data-act=card-edit]')?.remove();
   const stack=body.querySelector('.stack');
   stack.ontoggle=()=>{if(stack.open&&!stack.querySelector('details'))stack.firstElementChild.nextElementSibling.innerHTML=all.map(c=>'<details><summary>'+inl(c.q)+'</summary><div class="md">'+md(c.a)+'</div></details>').join('')};
   on('hist',historyView);on('quiz',quizHome);
 }
 // Reuse the card forms and the original copy, recall and review algorithms.
 dlg.addEventListener('keydown',e=>{
   if(view!=='cards'||e.isComposing||e.target.matches('input,textarea,select'))return;
   if(UI.cs?.revealed&&/^[123]$/.test(e.key)){e.preventDefault();gradeCard(+e.key)}
 });
 function qKey(){return 'ng.quiz.round.'+unit()}
 const qHistory=(u,id)=>records.get('q/'+u+'/'+id);
 function quizHome(){
   const u=unit(),bank=QUIZ_BANK[u],sv=UI.study;
   const checks=readChunks(sv).map((c,i)=>[c,i]).filter(([c])=>c.type==='check');
   const wrong=(bank||[]).filter(q=>qHistory(u,q.id)===0);
   const saved=sessionRead(qKey());
   let h='<div class="pane-lead">'+esc(NODE[u].t)+'</div>';
   if(bank?.length){
     const total=bank.filter(q=>qHistory(u,q.id)===1).length;
     h+='<h3>확인 문제 '+bank.length+'개 중 '+total+'개 정답</h3><p>정의와 적용, 계산, 설명을 섞어 여덟 문제씩 풀어. 서술형은 채점 기준을 보고 직접 확인해.</p>';
     h+=btn(saved?'이어서 풀기':'여덟 문제 풀기','start','btn primary');
     if(wrong.length&&!saved)h+=btn('틀린 문제 '+wrong.length+'개 다시 풀기','wrong');
   }else h+='<p>이 단원은 본문 점검으로 연습할 수 있어. 별도 확인 문제는 아직 준비 중이야.</p>';
   if(checks.length)h+='<h3>본문에서 다시 풀기</h3>'+checks.map(([c,i])=>btn((i+1)+'쪽 · '+inl(c.q),'at'+i,'review-row')).join('');
   open('확인 문제',h,'quiz');
   for(const [,i] of checks)on('at'+i,()=>go(u,i));
   function begin(items){
     const q={items,i:0,scores:[]};
     sessionWrite(qKey(),q);question(q);
   }
   on('start',()=>{
     if(saved)return question(saved);
     const r=ensure(u);
     r.qu=bank.filter(x=>qHistory(u,x.id)===1).map(x=>x.id);
     r.miss=wrong.map(x=>x.obj);
     begin(drawQuiz(u,bank));
   });
   on('wrong',()=>begin(wrong.map(x=>({...x,bid:x.id}))));
 }
 function question(q){
   const u=unit(),it=q.items[q.i],id=it.bid,graded=q.scores.length>q.i;
   let h='<p class="pane-lead">'+(q.i+1)+' / '+q.items.length+' · '+esc(it.level||'확인')+'</p><div class="md qstem">'+md(it.q)+'</div>';
   const field=it.type==='short'?'textarea':'input';
   if(!graded&&!q.compare){
     if(it.type==='mcq')h+=it.choices.map((t,i)=>btn(MARKS[i]+' '+inl(t),'pick'+i,'review-row')).join('');
     else h+='<form class="answer-form"><label>'+(it.type==='short'?'내 설명':((it.tol===0?'정확한 값 쓰기 · 숫자 또는 분수':'숫자 또는 분수로 답하기')+(it.unit?' ('+esc(it.unit)+')':'')))+
       (field==='textarea'?'<textarea required rows="4"></textarea>':'<input required autocomplete="off">')+'</label><button class="btn primary">'+(it.type==='short'?'기준과 비교':'정답 확인')+'</button></form>';
   }else{
     const expect=it.type==='mcq'?it.choices[it.answer]:it.type==='num'?fmtNum(it.answer)+' '+(it.unit||''):it.model;
     h+='<p class="written">내 답 · '+esc(String(q.typed))+'</p><h3>'+(graded?(q.scores[q.i]?'맞았어':'다시 볼 문제'):'채점 기준')+'</h3>';
     if(it.rubric)h+='<ul>'+it.rubric.map(r=>'<li>'+inl(r)+'</li>').join('')+'</ul>';
     h+='<div class="md rationale">'+md(expect)+(it.why?md(it.why):'')+'</div>';
     h+=graded?btn(q.i+1===q.items.length?'결과 보기':'다음 문제','next','btn primary'):
       btn('빠진 내용이 있어','no')+btn('모두 설명했어','yes','btn primary');
   }
   open('확인 문제',h,'quiz');
   function mark(ok){
     records.set('q/'+u+'/'+id,Number(ok));
     q.scores.push(Number(ok));sessionWrite(qKey(),q);question(q);
   }
   if(it.type==='mcq')it.choices.forEach((t,i)=>on('pick'+i,()=>{q.typed=deTex(t);mark(i===it.answer)}));
   const form=body.querySelector('form');
   if(form)form.onsubmit=e=>{
     e.preventDefault();const input=form.querySelector(field);q.typed=input.value.trim();
     if(!q.typed)return input.focus();
     if(it.type==='short'){q.compare=true;sessionWrite(qKey(),q);question(q);return}
     const correct=gradeNumber(q.typed,it);
     if(correct===null){input.setCustomValidity('숫자나 분수를 적어 줘.');input.reportValidity();input.oninput=()=>input.setCustomValidity('');return}
     mark(correct);
   };
   on('yes',()=>mark(true));on('no',()=>mark(false));
   on('next',()=>{
     q.i++;q.compare=false;q.typed='';
     if(q.i<q.items.length){sessionWrite(qKey(),q);question(q);return}
     sessionWrite(qKey(),null);
     const count=q.scores.reduce((a,b)=>a+b,0);
     open('연습 결과','<h3>'+q.i+'문제 중 '+count+'개 정답</h3><p>서술형은 직접 대조한 결과야. 단원 숙달 여부와는 별도로 기록돼.</p>'+btn('문제 목록','more')+btn('읽던 곳으로','back','btn primary'),'quiz');
     on('back',()=>dlg.close());on('more',quizHome);
   });
 }
 function books(){
   const u=unit(),items=probList(u),key=readChunks(UI.study)[UI.study.reader.i]?.key;
   const groups=new Map();
   for(const p of items){
     const label=BOOKS[p.b].t+' · '+p.label;
     if(!groups.has(label))groups.set(label,[]);
     groups.get(label).push(p);
   }
   let h='<p class="pane-lead">'+esc(NODE[u].t)+'</p>'+btn('소장 PDF 열기','pdf','btn primary');
   h+='<p>책은 이 기기에서만 열어. 다른 판본은 절 제목으로 찾아봐.</p>';
   if(items.length)h+='<h3>교재 연습 <span id="book-count"></span></h3><p>책에서 혼자 푼 문제에 표시해. 다시 누르면 표시가 풀려. 숙달 판정과는 별도로 기록돼.</p>';
   else h+='<p>이 단원에는 배정한 교재 문제가 없어.</p>';
   for(const [label,group] of groups){
     h+='<details class="stack"><summary>'+esc(label)+' · '+group.length+'문제</summary>';
     for(const g of [true,false]){
       const set=group.filter(p=>!!p.g===g);if(!set.length)continue;
       h+='<p>'+(g?'숙달 문제':'섞어 풀 문제')+'</p>'+set.map(p=>'<button type="button" class="book-mark" aria-pressed="'+!!records.get('b/'+u+'/'+p.k)+'" data-problem="'+esc(p.k)+'">'+esc(probNum(p))+'</button>').join('');
     }
     h+='</details>';
   }
   open('교재',h,'book');
   on('pdf',()=>openStudyBooks(key));
   function count(){if(items.length)body.querySelector('#book-count').textContent=items.filter(p=>records.get('b/'+u+'/'+p.k)).length+' / '+items.length}
   count();
   body.querySelectorAll('[data-problem]').forEach(b=>b.onclick=()=>{
     const marked=b.getAttribute('aria-pressed')!=='true';
     records.set('b/'+u+'/'+b.dataset.problem,Number(marked));b.setAttribute('aria-pressed',marked);count();
   });
 }
 function historyView(){
   const total=unitIds.reduce((sum,u)=>sum+Object.keys(cst(u)).length,0);
   const due=dueCards().length;
   const day=nextCardDay();
   const notes=unitIds.flatMap(u=>(sessionRead('ng.study.notes.1.'+u)||[]).map(n=>({...n,u}))).sort((a,b)=>b.ts-a.ts);
   const latest=records.last();
   let h='<h3>복습할 카드 '+due+'장</h3><p>지금까지 떠올린 카드 '+total+'장'+(day?.t?' · 다음 복습 '+(dnum(day.t)-dnum())+'일 뒤':'')+'</p>';
   if(due||sessionRead('ng.review.queue'))h+=btn('오늘 복습','review','btn primary');
   h+='<h3>이어 읽기</h3>';
   const recent=latest||unit();
   h+=btn(esc(NODE[recent].t)+' · '+((records.get('p/'+recent)??places[recent]?.i??0)+1)+'쪽','last','review-row');
   h+=btn('이 단원 처음부터','reset');
   if(window.localShelf)h+='<p>개인 자료실에서 읽은 기록은 이 브라우저에 저장돼. 기기 동기화는 비공개 웹앱에서 쓸 수 있어.</p>';
   else h+='<h3>다른 기기에서 이어하기</h3><p data-sync-status role="status">'+esc(records.status)+'</p><p>연결하면 같은 계정에서 읽은 위치, 카드 복습 일정, 문제별 정오와 교재 체크 표시를 공유해. 같은 항목은 나중에 바꾼 값을 써. 메모와 입력한 답, PDF는 이 기기에만 남아.</p>'+btn(records.enabled?'이 기기 동기화 끄기':'기기 연결','sync');
   if(records.enabled)h+=btn('지금 동기화','refresh');
   h+='<h3>이 기기의 메모 '+notes.length+'개</h3>'+notes.map((n,i)=>btn('<small>'+esc(n.where)+'</small><br>'+esc(n.text),'note'+i,'review-row')).join('');
   open('내 기록',h,'history');
   on('reset',()=>{journey.reset(unit());go(unit(),0)});on('last',()=>go(recent,records.get('p/'+recent)));
   on('review',()=>cards(true));
   for(const k of ['sync','refresh'])on(k,async()=>{
     if(k==='refresh')await records.sync();else await records.connect(!records.enabled);
     if(view==='history'&&dlg.open)historyView();
   });
   notes.forEach((n,i)=>on('note'+i,()=>go(n.u,n.page)));
 }
 return {nav,catalog,history:historyView};
})();
