// 그림을 넘겨도 본문의 쪽 번호와 학습 기록은 바뀌지 않는다.
(()=>{
  const {scenes}=window.ngVisual;
  const positions=new Map();
  const make=(tag,cls,text)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text)el.textContent=text;
    return el;
  };
  function mount(id,c){
    const body=document.querySelector('.reader .rd-body'),copy=body?.querySelector('.md');
    if(!copy||c.type!=='text'||body.querySelector('.see'))return;
    const intro=c.sec==='핵심 질문';
    const heading=c.body.trim().match(/^#### (.+)/)?.[1];
    const key=intro?id:id+'/'+heading;
    const scene=scenes.get(key);
    if(!scene)return;
    const state=positions.get(key)||{i:0,hidden:false};
    positions.set(key,state);
    const panel=make('section','see'),actions=make('div','see-actions');
    panel.dataset.visual=key;
    panel.setAttribute('aria-label',scene.title);
    const button=(cls,label,act)=>{
      const b=make('button',cls,label);b.type='button';b.onclick=act;return b;
    };
    const meta=make('div','see-meta'),title=make('strong','',scene.title);
    const cover=button('see-cover','그림 가리기',()=>{state.hidden=!state.hidden;draw()});
    meta.append(title,cover);
    const papers=new Map(),pair=make('div','see-pair');
    const prompt=make('p','see-prompt'),figure=make('div','see-figure'),note=make('p','see-note');
    const question=make('div','see-live');
    question.setAttribute('aria-live','polite');question.setAttribute('aria-atomic','true');
    pair.append(figure);
    const tune=make('label','see-tune'),range=make('input',''),caption=make('span','');
    range.type='range';
    tune.append(caption,range);
    range.oninput=()=>{
      (state.settings??={})[state.i]=+range.value;
      draw();
    };
    question.append(prompt,pair,tune,note);
    const steps=scene.steps.map((name,i)=>{
      const btn=button('see-step',name,()=>move(i));
      btn.setAttribute('aria-label',(i+1)+'단계 '+name);
      actions.append(btn);return btn;
    });
    panel.append(meta,actions,question);
    const go=button('see-go','',()=>move((state.i+1)%steps.length));
    const bottom=make('div','see-bottom'),count=make('span','see-count');
    bottom.append(count,go);panel.append(bottom);
    if(intro){
      copy.before(panel);
    }else{
      const h=copy.querySelector('h4');
      if(h)h.after(panel);else copy.prepend(panel);
    }
    function move(i){
      if(i<0||i>=steps.length)return;
      const old=state.i;
      state.i=i;draw(old);panel.stages.onmove?.(i);
      const r=panel.getBoundingClientRect(),y=actions.getBoundingClientRect().top;
      if(r.top<54||r.bottom>innerHeight-54){
        window.scrollBy({top:Math.max(r.top-62,Math.min(y-62,r.bottom-innerHeight+66)),behavior:'instant'});
      }
    }
    panel.addEventListener('keydown',ev=>{
      if(ev.target===range||ev.key!=='ArrowRight'&&ev.key!=='ArrowLeft')return;
      ev.preventDefault();ev.stopPropagation();
      move(state.i+(ev.key==='ArrowRight'?1:-1));
      steps[state.i].focus({preventScroll:true});
    });
    function draw(old){
      const i=state.i,f=scene.frame(i,state.settings?.[i]),hidden=state.hidden;
      tune.hidden=hidden||!f.control;
      if(!tune.hidden){
        const {label,value,min,max,step=1,text}=f.control;
        Object.assign(range,{min,max,step,value});
        range.setAttribute('aria-label',label);
        range.setAttribute('aria-valuetext',text);
        caption.textContent=label+' · '+text;
      }
      steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      count.textContent=(i+1)+' / '+steps.length;
      cover.textContent=hidden?'그림 보기':'그림 가리기';
      cover.setAttribute('aria-expanded',String(!hidden));
      parallelReader.prompt(prompt,key,i,f.ask);
      note.hidden=hidden;note.textContent=hidden?'':f.note;
      go.textContent=i===steps.length-1?'처음부터 보기':(scene.next?.[i]||'다음 그림');
      figure.style.aspectRatio='340 / '+(scene.height||206);
      figure.replaceChildren();figure.hidden=hidden;
      pair.replaceChildren(figure);
      if(hidden&&!papers.has(i)){
        const sheet=ngVisual.sketch();
        sheet.compare.onclick=()=>{state.hidden=false;draw();cover.focus({preventScroll:true})};
        papers.set(i,sheet);
      }
      const paper=papers.get(i);
      if(hidden||paper?.hasInk()){
        pair.prepend(paper.panel);
        paper.panel.classList.toggle('comparing',!hidden);
        paper.panel.querySelector('p').textContent=hidden?'머릿속에 그려 보자. 직접 그린 그림은 다른 쪽으로 넘어가면 사라진다.':'내 그림과 비교해 보자. 어떤 관계가 같은가?';
      }
      if(!hidden){
        figure.innerHTML='<svg viewBox="0 0 340 '+(scene.height||206)+'" role="img" xmlns="http://www.w3.org/2000/svg">'+f.svg+'</svg>';
        figure.firstChild.setAttribute('aria-label',f.alt);
        if(old!==undefined&&old!==i&&!matchMedia('(prefers-reduced-motion: reduce)').matches)scene.animate?.(figure,old,i);
      }
      panel.dataset.caption=scene.title+' · '+steps[i]+' · '+f.ask+(hidden?' (그림 가림)':' '+f.note);
    }
    panel.stages={
      size:steps.length,move,
      translate(){parallelReader.prompt(prompt,key,state.i,scene.frame(state.i,state.settings?.[state.i]).ask)},
      restore(i){if(i!==state.i){state.i=i;draw()}}
    };
    draw();
  }
  window.ngVisual.mount=mount;
})();
