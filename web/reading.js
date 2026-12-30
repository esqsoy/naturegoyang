// 본문을 다시 그리지 않고 지금 쓰는 선택기와 학습 도구를 한 곳에 모은다.
const readingUI=(()=>{
  const wide=matchMedia('(min-width:981px)');
  const showBar=()=>document.body.classList.remove('reading-keys');
  for(const name of ['pointermove','pointerdown','focusin','keydown'])
    document.addEventListener(name,showBar,{capture:true,passive:true});

  window.addEventListener('hashchange',showBar);

  function sheet(id,title){
    const dialog=document.createElement('dialog');
    dialog.id=id;dialog.className='reading-sheet';
    dialog.setAttribute('aria-labelledby',id+'-title');
    dialog.innerHTML='<header><h2 id="'+id+'-title">'+title+'</h2><button type="button" autofocus>닫기</button></header>';
    dialog.querySelector('button').onclick=()=>dialog.close();
    dialog.onclick=e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    };
    return dialog;
  }
  function button(cls,label,name){
    const b=document.createElement('button');
    b.type='button';b.className=cls;b.textContent=label;b.setAttribute('aria-label',name);
    return b;
  }
  function notes(box){
    const dialog=sheet('reading-notes','질문과 메모');
    box.after(dialog);
    function restore(){
      if(!dialog.open&&dialog.contains(box))dialog.before(box);
    }
    dialog.onclose=restore;
    dialog.addEventListener('keydown',e=>{
      if(e.target.id==='chat-input'&&e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&!e.shiftKey){
        e.preventDefault();e.target.form.requestSubmit();
      }
    });
  }
  function mount(sv,chunks){
    const root=document.getElementById('reader');
    if(!root||root.querySelector('.reading-sheet'))return;
    const R=sv.reader,n=NODE[sv.id],page=chunks[R.i],first=!R.toc&&R.i===0;
    const body=root.querySelector('.rd-body'),top=root.querySelector('.rd-top');
    const nav=document.querySelector('.rd-nav');
    const head=sv.heading;
    const lang=body.querySelector('.parallel-mode'),count=top.querySelector('.rd-count');
    const toc=top.querySelector('[data-act=rd-toc]'),ask=top.querySelector('.ex-ask');
    const title=document.createElement('span');
    title.textContent=n.no+'　'+(R.toc?'단원 목차 · '+n.t:n.t);
    // 단원 첫 쪽에서만 큰 제목과 질문을 함께 보여 준다. 절 제목도 시작할 때 한 번 읽는다.
    if(first)title.textContent='과학고양　·　'+n.no+'번';
    top.replaceChildren(title,count);
    if(first)top.after(head);
    else head.remove();
    if(!first){title.setAttribute('role','heading');title.setAttribute('aria-level','1')}
    if(!R.toc&&page.sub&&chunks[R.i-1]?.sub===page.sub&&body.querySelector('h4,.see'))
      body.querySelector(':scope > .rd-sub')?.remove();
    root.querySelector('.rd-bar').hidden=!R.toc;

    const more=button('rd-more','⋯','읽기 설정과 학습 도구');
    const panel=sheet('reading-options','읽기 설정');
    more.setAttribute('aria-haspopup','dialog');more.setAttribute('aria-controls',panel.id);
    // 포인터로 열었다면 창을 닫고 스페이스로 계속 읽는다. 키보드로 열면 초점을 돌려준다.
    more.onclick=e=>{
      if(e.detail)more.blur();
      panel.showModal();panel.scrollTop=0;
    };
    if(lang)panel.append(lang);
    toc.textContent=R.toc?'본문으로':'단원 목차';
    const where=document.createElement('span');
    where.textContent=n.t+'　'+count.textContent;
    toc.append(where);
    panel.append(toc,info,courseButton,recordButton);
    body.append(panel);
    // 먼저 설정을 닫아야 다른 창을 닫았을 때 읽던 자리로 돌아온다.
    panel.addEventListener('click',e=>{
      const action=e.target.closest('button');
      if(!action||!panel.open||action.closest('header'))return;
      if(action.hasAttribute('data-lang'))return;
      panel.close();
      if(action===toc)window.scrollTo(0,0);
    },true);
    panel.addEventListener('click',e=>{
      if(panel.open&&e.target.closest('[data-lang]')){panel.close();readingStep.schedule()}
    });
    ask.className='rd-ask';ask.textContent='질문';
    ask.setAttribute('aria-label','질문과 메모');
    ask.onclick=e=>{
      if(e.detail)ask.blur();
      const box=document.querySelector('.study-side');
      if(!wide.matches){
        const dlg=document.getElementById('reading-notes');
        dlg.append(box);dlg.showModal();dlg.scrollTop=0;
      }
      box.querySelector('textarea').focus();
    };
    nav.prepend(more,ask);
  }
  return {mount,notes};
})();
