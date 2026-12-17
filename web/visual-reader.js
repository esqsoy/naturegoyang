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
    // 같은 눈금을 그림 안에서 끌거나 아래의 표준 입력으로 조절한다.
    // 잡은 자리가 중심에서 조금 벗어나도 처음 값이 튀지 않도록 이동량만 읽는다.
    const grip=make('span','see-grip');
    grip.setAttribute('aria-hidden','true');
    let track=null,drag=null,prior=-1;
    grip.onpointerdown=ev=>{
      if(!track||drag||ev.button!==0)return;
      const [a,b,c,d]=track;
      const scale=figure.getBoundingClientRect().width/340;
      const dx=(c-a)*scale,dy=(d-b)*scale;
      drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,v:+range.value,dx,dy};
      grip.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    };
    grip.onpointermove=ev=>{
      if(ev.pointerId!==drag?.id)return;
      const {x,y,v,dx,dy}=drag;
      const part=((ev.clientX-x)*dx+(ev.clientY-y)*dy)/(dx*dx+dy*dy);
      const raw=v+part*(range.max-range.min),before=range.value;
      range.value=+range.min+Math.round((raw-range.min)/range.step)*range.step;
      if(range.value!==before)range.oninput();
    };
    grip.onlostpointercapture=grip.onpointercancel=grip.onpointerup=ev=>{
      if(ev.pointerId===drag?.id)drag=null;
    };
    function paint(f){
      const h=scene.height||206;
      const svg=figure.firstChild||document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 340 '+h);
      svg.setAttribute('role','img');svg.setAttribute('aria-label',f.alt);
      if(!svg.firstChild||!scene.slide?.(svg,f.control?.value))svg.innerHTML=f.svg;
      if(!svg.parentNode)figure.append(svg);
      track=f.control?.track;
      if(track){
        const [x,y,X,Y]=track,{value,min,max}=f.control,t=(value-min)/(max-min);
        grip.style.left=(x+t*(X-x))*100/340+'%';
        grip.style.top=(y+t*(Y-y))*100/h+'%';
        if(!grip.parentNode)figure.append(grip);
      }else grip.remove();
    }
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
      // 조작 중에는 포인터를 잡은 요소와 펼친 번역을 그대로 둔다.
      if(!hidden&&state.i===prior&&old===undefined&&!figure.hidden&&figure.firstChild&&grip.parentNode&&f.control?.track){
        paint(f);return;
      }
      prior=i;
      steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      count.textContent=(i+1)+' / '+steps.length;
      cover.textContent=hidden?'그림 보기':'그림 가리기';
      cover.setAttribute('aria-expanded',String(!hidden));
      parallelReader.prompt(prompt,key,i,f.ask);
      note.hidden=hidden;
      if(hidden)note.textContent='';
      else parallelReader.prompt(note,key,i,f.note);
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
        paint(f);
        if(old!==undefined&&old!==i&&!matchMedia('(prefers-reduced-motion: reduce)').matches)scene.animate?.(figure,old,i);
      }
      panel.dataset.caption=scene.title+' · '+steps[i]+' · '+f.ask+(hidden?' (그림 가림)':' '+f.note);
    }
    panel.stages={
      size:steps.length,move,
      translate(){
        const f=scene.frame(state.i,state.settings?.[state.i]);
        parallelReader.prompt(prompt,key,state.i,f.ask);
        if(!note.hidden)parallelReader.prompt(note,key,state.i,f.note);
      },
      restore(i){if(i!==state.i){state.i=i;draw()}}
    };
    draw();
  }
  window.ngVisual.mount=mount;
})();
