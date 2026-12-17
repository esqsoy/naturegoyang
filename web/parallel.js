// 두 언어로 읽어도 현재 쪽과 그림, 본문 해설은 한 벌만 둔다.
const parallelReader=(()=>{
  const key='ng.parallel.1';
  const asks={
    'f-algebra':['Each of seven boxes holds 102 pencils. Look inside one box.','Take one bundle out of each box. How many pencils are left in all?','Two pencils remain in each box. Count all the yellow pencils.','Do the pencils we took out and the ones left inside add up to the original total?'],
    'f-measure':['The note says “length 5.” Which rod would you make?','Your friend says 5 cm. Where does the rod end on the millimeter scale?','How do the readings 5.0 cm and 5.00 cm differ?'],
    'f-method':['We dropped the sugar cubes in at the same time. What do you see in each cup?','What if we stirred only the warm water?','What should we hold constant to test the effect of temperature?'],
    'p-rotation':['Look down at a skater spinning with arms extended. How far are the hands from the axis of rotation?','How far does the skater turn in the same time with arms pulled in? Compare the orange arcs.','Rotational kinetic energy rose from 6 J to 15 J. Who did the work?'],
    'f-techn':['Slice the green region into thin vertical strips. What is the height of each strip?','Slice the other region horizontally. How far is it from the left edge to the curve?','Subtract the orange area from the area of the rectangle. How much is left?'],
    'p-heat':['We add ice at 0 °C to one cup and water at 0 °C to the other. Will they reach the same final temperature?','If the temperature of the melting ice stays constant, does that mean it absorbs no heat?','What happens if we replace some of the ice on the left with water at the same temperature?'],
    'f-improp':['How much heat does the water lose in the first minute?','Does tripling the time triple the heat lost?','Will the bar ever extend past the 1 kJ mark?'],
    'f-ode':['At first, the tea cools at 6 °C per minute. Will it really reach room temperature in 10 minutes?','What if we use the estimated temperature after 5 minutes to recalculate the cooling rate?','Will the orange line approach the green curve if we update the rate more often?'],
    'p-fluid':['A block of iron is fully submerged. Does the seawater it displaces weigh as much as the block?','We shape the same iron into a wide, flat-bottomed ship. How has the volume that water cannot enter changed?','The ship floats at rest. What mass of seawater would fill the space below the waterline occupied by the ship?']
  };
  function prompt(node,id,i,ko){
    const english=asks[id]?.[i];
    if(mode==='ko'||!english){node.textContent=ko;return}
    const en=el('span','parallel-question',english);en.lang='en';
    node.replaceChildren(en);
    if(mode==='both')node.append(document.createTextNode(ko));
    else{
      const b=el('button','parallel-reveal','한국어로 보기');
      b.type='button';b.onclick=()=>b.replaceWith(document.createTextNode(ko));node.append(b);
    }
  }
  const modes={ko:'한국어',both:'영어 + 한국어',en:'영어 먼저'};
  let mode=new URLSearchParams(location.search).get('lang');
  if(!Object.hasOwn(modes,mode)){
    try{mode=localStorage.getItem(key)}catch{}
    if(!Object.hasOwn(modes,mode))mode='ko';
  }
  const el=(tag,cls,text)=>{
    const n=document.createElement(tag);n.className=cls;
    if(text)n.textContent=text;
    return n;
  };
  function mount(sv,c){
    const pairs=parallelText[sv.id];
    if(!pairs||c.sec!=='핵심 질문'||c.type!=='text')return;
    const copy=document.querySelector('.rd-body > .md');
    if(!copy||copy.parentNode.querySelector('.parallel-mode'))return;
    const original=Array.from(copy.childNodes);
    const group=el('div','parallel-mode');
    group.setAttribute('role','group');
    group.setAttribute('aria-label','첫 질문 읽는 방법');
    const buttons=Object.entries(modes).map(([name,text])=>{
      const b=el('button','',text);
      b.type='button';b.dataset.lang=name;
      b.onclick=()=>{
        if(mode===name)return;
        mode=name;
        const url=new URL(location.href);
        if(url.searchParams.has('lang')){
          url.searchParams.delete('lang');
          history.replaceState(null,'',url);
        }
        try{localStorage.setItem(key,name)}catch{}
        render();
        const panel=copy.parentNode.querySelector('.see');
        panel?.stages.translate();
      };
      group.append(b);return b;
    });
    function render(){
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.lang===mode));
      copy.classList.toggle('parallel-copy',mode!=='ko');
      if(mode==='ko')copy.replaceChildren(...original);
      else{
        const lines=pairs.map(([english,korean])=>{
          const row=el('div','parallel-pair');
          const en=el('p','parallel-en'),ko=el('p','parallel-ko');
          en.lang='en';en.innerHTML=inl(english.replace(/(\d) (°C|cm|mm|kJ|g)\b/g,'$1\u00a0$2'));
          ko.lang='ko';ko.innerHTML=inl(korean);
          row.append(en);
          if(mode==='both')row.append(ko);
          else{
            const d=el('details','parallel-hint');
            d.append(el('summary','','한국어로 보기'),ko);
            d.ontoggle=()=>{if(d.open)fitMath()};
            row.append(d);
          }
          return row;
        });
        copy.replaceChildren(...lines);
      }
      fitMath();
    }
    copy.before(group);render();
  }
  return {mount,prompt};
})();
