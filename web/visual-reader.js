// 그림을 넘겨도 본문의 쪽 번호와 학습 기록은 바뀌지 않는다.
(()=>{
  const {scenes}=window.ngVisual;
  const positions=new Map();
  // 첫 질문은 한영 문장 쌍의 순서, 본문은 제목 아래 문단·식·그림의 순서다.
  // 각 수는 다음 그림과 함께 읽기 시작할 첫 문장의 위치다. 같은 수면 그림만 한 번 더 본다.
  const openings={
    'f-algebra':[2,5,5], 'f-measure':[3,4], 'f-method':[2,3],
    'f-ratio':[1,1,2], 'f-func':[1,2], 'f-sci':[3,3], 'f-trig':[2,3,3],
    'f-vector':[1,2,3], 'c-matter':[1,2,3], 'f-logic':[1,2],
    'f-proof':[1,2], 'b-life':[1,2], 'f-set':[1,2,3], 'f-induct':[1,2,3],
    'f-limit':[1,2,3], 'e-sphere':[1,2,3], 'f-deriv':[1,2,3],
    'f-chain':[1,2], 'f-curve':[1,3], 'f-optim':[1,2], 'f-rate':[2,3],
    'f-vdiff':[1,2], 'p-motion':[2,3], 'p-force':[2,4], 'p-energy':[1,2],
    'c-particle':[1,2], 'f-count':[2,3], 'f-infer':[1,2], 'e-rock':[1,2],
    'f-intapp':[1,2], 'c-acid':[1,2], 'f-space':[2,4], 'c-redox':[1,1],
    'e-surface':[2,2], 'f-expo':[1,3], 'e-history':[1,1], 'f-hyper':[2,3],
    'p-rotation':[1,2], 'f-techn':[5,7], 'p-heat':[1,2], 'f-improp':[3,4],
    'f-ode':[3,4], 'p-fluid':[1,2], 'c-gas':[1,2], 'f-polar':[2,3],
    'p-thermo':[2,3], 'c-thermochem':[1,2], 'f-conic':[2,3],
    'c-shape':[1,2], 'b-molecule':[1,1], 'f-vfunc':[2,3], 'p-gravity':[1,1],
    'e-atmos':[1,2], 'c-solution':[1,2], 'b-cell':[1,2], 'e-ocean':[1,2],
    'b-membrane':[1,1], 'b-enzyme':[1,2], 'b-respiration':[1,2],
    'b-division':[1,2], 'b-mendel':[1,2], 'b-dna':[1,2], 'b-body':[1,1],
    'f-series':[1,4], 'c-kinetics':[1,2], 'b-evolution':[1,1],
    'f-complex':[2,3], 'c-equilibrium':[1,1], 'b-immune':[1,1],
    'f-taylor':[2,4], 'c-organic':[1,2], 'b-regulation':[1,1],
    'f-odetwo':[3,5], 'p-osc':[1,1], 'c-buffer':[1,2], 'b-micro':[1,1],
    'f-linalg':[2,3], 'c-gibbs':[2,4], 'f-linmap':[2,3],
    'f-inner':[2,4], 'f-eigen':[3,4]
  };
  const sections={
    'f-algebra/엄밀 · 근의 공식 유도':[1,3,4,6,9,12],
    'f-induct/홀수를 더하면 어떤 모양이 될까?':[0,0,1,2,3],
    'f-limit/친구가 오차를 정한다면':[1,2,3,4],
    'f-limit/먼저 정하는 것과 나중에 정하는 것':[1,2],
    'f-deriv/두 값이 늘 같을 수도 있을까':[1,2],
    'f-deriv/두 점을 가까이 옮기고 곡선 확대하기':[1,2],
    'f-deriv/한 점의 미분계수에서 도함수로':[1],
    'f-deriv/양쪽 기울기가 다르면':[1],
    'f-deriv/직사각형의 두 띠와 모서리':[2,3],
    'f-deriv/사인의 기울기를 높이로 옮기면':[1],
    'f-deriv/단위로 읽는 변화율':[1],
    'f-deriv/공이 올라갔다 내려오는 동안의 속도':[2,3],
    'f-deriv/예제 4. 한계비용':[1],
    'e-sphere/물 한 방울이 지나는 곳':[0,1],
    'e-sphere/지구를 지름 1 m로 줄여 보면':[1],
    'e-sphere/대륙과 바다 밑의 지각 비교하기':[1],
    'e-sphere/지진파와 평균 밀도가 알려 주는 지구 내부':[3],
    'e-sphere/더 뜨거운 내핵이 고체인 까닭':[1],
    'e-sphere/지구가 받는 햇빛의 양':[0,1],
    'e-sphere/땅속 몇 m까지 계절을 느낄 수 있을까':[0],
    'f-algebra/대각선을 수직선에 옮기면':[1,1],
    'f-ratio/가로 눈금에 어떤 수를 적을까?':[1],
    'f-set/반대쪽 가지를 남겨도 될까?':[0],
    'f-limit/공이 지나간 두 지점':[1,2],
    'f-limit/한 점에만 손을 대면':[1,2],
    'f-limit/한 수에 가까워지지 않는 세 가지 모습':[2,3],
    'f-limit/진동이 계속돼도 극한이 있는 경우':[2],
    'f-induct/마지막 줄과 계단 전체':[1,2],
    'f-induct/처음 세 항만 보고 다음 항을 알 수 있을까?':[1],
    'f-induct/가운데 항이 사라지는 합':[2,3],
    'f-induct/책 네 권을 꽂는 순서':[1,2],
    'f-set/연못 속 붕어 한 마리와 붕어 전체':[1,2],
    'f-set/예제 1. 두 명단에 다 있는 번호':[1,2,3],
    'f-set/왼쪽 끝이 0에 가까워지면':[1,2],
    'f-set/세 자리로 부분집합을 고르면':[1,2],
    'b-life/예제 1. 딱정벌레의 색이 달라졌을까?':[3,4],
    'b-life/예제 2. 연못에 그은 세 개의 선':[1,2],
    'f-algebra/수직선과 실수':[4,5],
    'f-algebra/자연수, 정수, 유리수, 무리수':[2,4],
    'f-algebra/유리수를 소수로 나타내면':[1],
    'f-algebra/순환소수를 분수로 고치기':[1,2],
    'f-algebra/교환 법칙과 결합 법칙':[1,4],
    'f-algebra/분배 법칙':[2,3],
    'f-algebra/뺄셈과 나눗셈':[4],
    'f-algebra/음수를 곱하면':[1],
    'f-algebra/거듭제곱과 지수 법칙':[0,0],
    'f-algebra/0과 음수 지수':[0,2],
    'f-algebra/거듭제곱근':[5],
    'f-algebra/분수 지수':[2],
    'f-algebra/과학적 표기법':[1],
    'f-algebra/과학적 표기법으로 셈하기':[2],
    'f-algebra/예제 1. 과학적 표기법으로 분자 수 세기':[2],
    'f-algebra/등식의 성질과 이항':[1],
    'f-method/아이스크림 판매량과 물놀이 사고':[2],
    'f-linmap/두 방향을 따로 늘리는 기저':[1,2],
    'f-inner/넓이가 사라졌다가 되살아나는 순간':[1,2],
    'f-eigen/기울어진 두 축을 따라 읽으면':[1,2],
    'p-osc/감쇠의 크기와 공명 곡선':[1,2],
    'e-surface/모래톱과 깎인 둑':[0,1],
    'e-surface/두 시기에 본 물길':[0,1]
  };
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
    const state=positions.get(key)||{i:0};
    positions.set(key,state);
    const panel=make('section','see');
    panel.dataset.visual=key;
    panel.setAttribute('aria-label',scene.title);
    panel.tabIndex=0;
    const meta=make('div','see-meta'),title=make('strong','',scene.title);
    meta.append(title);
    const prompt=make('p','see-prompt'),figure=make('div','see-figure'),note=make('p','see-note');
    const question=make('div','see-live');
    question.setAttribute('aria-live','polite');question.setAttribute('aria-atomic','true');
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
    question.append(prompt,figure,tune,note);
    const steps=scene.steps,name=make('span','see-stage-name'),counter=make('span','see-count');
    title.className='see-stage';
    title.setAttribute('aria-live','polite');
    title.replaceChildren(name,counter);
    panel.append(meta,question);
    const lead=make('div','see-lead'),parts=[];
    if(intro){
      copy.before(panel);
      lead.append(copy);question.prepend(lead);
    }else{
      const h=copy.querySelector('h4');
      if(h)h.after(panel);else copy.prepend(panel);
      // 한 번만 묶는다. 원문과 번역을 바꿔도 조절 중인 그래프와 답은 같은 자리에 남는다.
      const nodes=[];
      for(let n=panel.nextElementSibling;n;n=n.nextElementSibling)nodes.push(n);
      const cuts=[0,...(sections[key]||[])];
      for(const [j,start] of cuts.entries()){
        const group=make('div','see-passage');
        group.dataset.stage=j;
        group.append(...nodes.slice(start,cuts[j+1]));
        parts.push(group);
      }
      // 인용 번호를 읽는 단계에서 각주도 읽을 수 있게 한다.
      const footnotes=nodes.find(n=>n.matches('.fnotes'));
      if(footnotes){
        const list=[...footnotes.children];
        for(const part of parts){
          const numbers=new Set([...part.querySelectorAll('.fn-ref')].filter(n=>!n.closest('.fnotes')).map(n=>n.textContent));
          const notes=list.filter(n=>numbers.has(n.querySelector('.fn-ref')?.textContent));
          if(notes.length){
            const footer=make('div','fnotes');
            footer.append(...notes);part.append(footer);
          }
        }
        if(!footnotes.childElementCount)footnotes.remove();
      }
      // 부탁이나 전제는 그림을 읽기 전에, 계산과 해설은 그림 다음에 둔다.
      const trailing=[];
      parts.forEach((part,j)=>{
        if(scene.leadStages?.includes(j))question.insertBefore(part,prompt);
        else trailing.push(part);
      });
      panel.after(...trailing);
    }
    function passage(){
      const i=state.i;
      if(intro){
        const current=lead.firstElementChild;
        const cuts=openings[id];
        if(!cuts)lead.hidden=i!==0;
        else{
          if(!current.classList.contains('parallel-copy')&&!current.dataset.paired){
            current.dataset.paired='1';
            current.replaceChildren(...parallelText[id].map(([,ko])=>{
              const e=make('p','');e.innerHTML=inl(ko);return e;
            }));
          }
          const start=cuts[i-1]??0,end=cuts[i]??current.children.length;
          [...current.children].forEach((n,j)=>n.hidden=j<start||j>=end);
          lead.hidden=start===end;
        }
      }else{
        parts.forEach((n,j)=>n.hidden=i!==j);
      }
      fitMath();
    }
    function move(i){
      if(i<0||i>=steps.length)return;
      const old=state.i;
      state.i=i;draw(old);panel.stages.onmove?.(i);
      // 바뀐 그림이 한 화면에 들어가면 그대로 둔다. 넘치면 제목부터 보인다.
      const r=panel.getBoundingClientRect();
      const top=Math.max(0,document.querySelector('.topbar')?.getBoundingClientRect().bottom||0)+12;
      const bottom=Math.min(innerHeight,document.querySelector('.rd-navbar')?.getBoundingClientRect().top??innerHeight)-12;
      if(r.top<top||r.bottom>bottom)window.scrollBy({top:r.top-top,behavior:'instant'});
    }
    panel.addEventListener('keydown',ev=>{
      if(ev.target===range||ev.key!=='ArrowRight'&&ev.key!=='ArrowLeft')return;
      ev.preventDefault();ev.stopPropagation();
      const next=state.i+(ev.key==='ArrowRight'?1:-1);
      if(next<0||next>=steps.length){
        document.querySelector(next<0?'.rd-prev':'.rd-next')?.click();
        return;
      }
      move(next);
      panel.focus({preventScroll:true});
    });
    function draw(old){
      const i=state.i,f=scene.frame(i,state.settings?.[i]);
      tune.hidden=!f.control;
      if(!tune.hidden){
        const {label,value,min,max,step=1,text}=f.control;
        Object.assign(range,{min,max,step,value});
        range.setAttribute('aria-label',label);
        range.setAttribute('aria-valuetext',text);
        caption.textContent=label+' · '+text;
      }
      // 조작 중에는 포인터를 잡은 요소와 펼친 번역을 그대로 둔다.
      if(state.i===prior&&old===undefined&&figure.firstChild&&grip.parentNode&&f.control?.track){
        paint(f);return;
      }
      prior=i;
      name.textContent=steps[i];
      counter.textContent=' · '+(i+1)+' / '+steps.length;
      title.setAttribute('aria-label',(i+1)+'단계 '+steps[i]);
      passage();
      parallelReader.prompt(prompt,key,i,f.ask);
      parallelReader.prompt(note,key,i,f.note);
      figure.style.aspectRatio='340 / '+(scene.height||206);
      figure.replaceChildren();
      paint(f);
      if(old!==undefined&&old!==i&&!matchMedia('(prefers-reduced-motion: reduce)').matches)scene.animate?.(figure,old,i);
      panel.dataset.caption=scene.title+' · '+scene.steps[i]+' · '+f.ask+' '+f.note;
    }
    panel.stages={
      size:steps.length,move,get current(){return state.i},refresh(){draw()},
      translate(){
        passage();
        const f=scene.frame(state.i,state.settings?.[state.i]);
        parallelReader.prompt(prompt,key,state.i,f.ask);
        parallelReader.prompt(note,key,state.i,f.note);
      },
      restore(i){if(i!==state.i){state.i=i;draw()}}
    };
    draw();
  }
  window.ngVisual.mount=mount;
})();
