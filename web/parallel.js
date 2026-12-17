// 두 언어로 읽어도 현재 쪽과 그림, 본문 해설은 한 벌만 둔다.
const parallelReader=(()=>{
  const key='ng.parallel.1';
  // Keep the page's footnote numbers in both languages, including the notes themselves.
  const inline=s=>inl(s).replace(/\[\^(\d+)\]/g,'<sup class="fn-ref">$1</sup>');
  const notes={
    'f-algebra':['The green packet holds 100 pencils. Two loose pencils lie beside it.','700 counts only the pencils we took out. Look inside the boxes.','Two are left in each box. Seven pairs make 14 pencils.','7 × (100 + 2) = 7 × 100 + 7 × 2. Multiply both 100 and 2 by the number of boxes.'],
    'f-algebra/수직선과 실수':['Each equal step to the right adds 1.','Half a step from 0 toward 1 takes us to 1/2.','From 2, take seven steps of 0.1 to the right to reach 2.7.'],
    'f-algebra/자연수, 정수, 유리수, 무리수':['The number 2 is a natural number, an integer, a rational number and a real number.','We start counting at 1. Some books include 0 among the natural numbers.','Irrational numbers lie here. The areas tell us nothing about how many numbers each set contains.']
  };
  const asks={
    'f-algebra/수직선과 실수':['From 0, take one step to the right. Where are you?','Mark the point halfway between 0 and 1.','Divide the interval from 2 to 3 into ten equal parts. Where is 2.7?'],
    'f-algebra/자연수, 정수, 유리수, 무리수':['Find every box that contains the natural number 2.','Do we include 0 among the natural numbers?','Which real numbers lie outside the set of rational numbers?'],
    'f-ratio':['Take the distance you walk in 5 minutes as one unit.','How far will you get if you walk for another 5 minutes at the same speed?','What shape do two tiles make when you place them side by side?','How many more tiles do you need to double the height as well?'],
    'f-func':['What do you get when you square 3?','Is 3 the only number whose square is 9?','What if you can choose only positive numbers?'],
    'f-sci':['How many steps take us from an atom to our galaxy?','How many steps take us from the diameter of an atom to 1 m?','How many more steps take us from 1 m to the diameter of the galaxy?'],
    'f-trig':['A 2 m ramp rises at 30°. Is it also 2 m high?','What if the 4 m ramp starts at the same point?','Measure straight down from each endpoint to the floor. What do you find?','What stays the same when we divide the height by the length of the ramp?'],
    'f-vector':['You walk 3 km east from school. Where are you now?','What if you walk 3 km west from here?','What if you walk north for 3 km after walking east for 3 km?','How far is it from school to your destination in a straight line?'],
    'c-matter':['Do these two clear liquids have the same composition?','What remains when all the water evaporates?','What happens to the molecules when water turns into vapor?','If both water molecules break down, what happens to the atoms?'],
    'f-logic':['Which case breaks the rule?','The game was canceled. Can we conclude that it rained?','If the game went ahead and the rule was followed, what do we know about the weather?'],
    'f-proof':['If we pair up the dots, how many are left over in each group?','Pair up the two remaining dots in the middle.','Does the argument still work for negative odd numbers?'],
    'b-life':['Which is alive, a fire or a seed that can sprout?','Is the growth of a flame enough to tell us that fire is alive?','What do you see in this enlarged view of the inside of a seed?'],
    'f-set':['Which real numbers have a square of 4?','Why do both arrows end at the same point?','What if we restrict both inputs and outputs to nonnegative numbers?','Zero squared is zero. Is there a unique answer in reverse?'],
    'f-induct':['How many squares are there in a staircase with four rows?','Rotate a copy half a turn and fit it against the original. How many squares are there now?','Add another row and fit the two staircases together again.','Will the same method work for any number of rows?'],
    'f-limit':['Starting at the 3-second mark, how far does the ball travel in 0.1 seconds?','What is the average speed over just 0.01 seconds starting at the same instant?','Now look at the average over 0.001 seconds.','Why does the result approach 12 as we shorten the interval h?'],
    'e-sphere':['What changed when Mount Pinatubo erupted?','Where did the ash go when it rained?','What happened to the gas that rose high into the atmosphere?','Where does the sunlight go when it hits the sulfuric acid droplets?'],
    'f-deriv':['How far did the car travel between 1 second and 2 seconds?','What is the slope of the line through the two points?','Keep the start at 1 second and move the end back to 1.5 seconds.','What happens as the end of the interval approaches 1 second?'],
    'f-chain':['How far did the balloon rise in one minute?','Suppose the temperature drops by 6.5 °C for every kilometer of altitude gained.','How much does the temperature change as the balloon rises three divisions?'],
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
    const english=node.classList.contains('see-note')?notes[id]?.[i]:asks[id]?.[i]??ngVisual.scenes.get(id)?.prompts?.[i];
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
    const body=document.querySelector('.rd-body');
    if(!body||body.querySelector('.parallel-mode'))return;
    const intro=c.sec==='핵심 질문'&&c.type==='text'&&parallelText[sv.id];
    const segments=[];
    if(intro){
      const copy=body.querySelector(':scope > .md');
      if(!copy)return;
      segments.push({pairs:intro,node:copy,original:copy});
    }else if(c.sec==='원리'&&parallelBody[sv.id]){
      // Translate only paragraphs already on screen, so answers stay hidden until revealed.
      const norm=n=>n.textContent.replace(/\s+/g,'');
      const candidates=new Map(Array.from(body.querySelectorAll('.md p,figure.graph figcaption')).filter(n=>!n.closest('.see')).map(n=>[norm(n),n]));
      parallelBody[sv.id].forEach((pairs,index)=>{
        const tmp=el('div','');
        tmp.innerHTML=inline(pairs.map(p=>p[1]).join(' '));
        const node=candidates.get(norm(tmp));
        if(node)segments.push({pairs,index,node,original:node});
      });
    }
    if(!segments.length)return;
    const group=el('div','parallel-mode');
    group.setAttribute('role','group');
    group.setAttribute('aria-label','본문 읽는 방법');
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
        const panel=body.querySelector('.see');
        panel?.stages.translate();
      };
      group.append(b);return b;
    });
    function render(){
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.lang===mode));
      for(const segment of segments){
        const {pairs,index,node,original}=segment;
        if(mode==='ko'){
          if(node!==original)node.replaceWith(original);
          segment.node=original;
          continue;
        }
        const copy=el(original.matches('figcaption')?'figcaption':'div',intro?'md parallel-copy':'parallel-segment');
        if(!intro)copy.dataset.pairIndex=index;
        const lines=pairs.map(([english,korean])=>{
          const row=el('div','parallel-pair');
          const en=el('p','parallel-en'),ko=el('p','parallel-ko');
          en.lang='en';en.innerHTML=inline(english.replace(/(\d) (°C|cm|mm|kJ|g)\b/g,'$1\u00a0$2'));
          for(const ref of en.querySelectorAll('.xref.xnum'))ref.textContent='Unit '+NODE[ref.dataset.id].no;
          ko.lang='ko';ko.innerHTML=inline(korean);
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
        copy.append(...lines);
        node.replaceWith(copy);
        segment.node=copy;
      }
      fitMath();
    }
    body.prepend(group);render();
  }
  return {mount,prompt};
})();
