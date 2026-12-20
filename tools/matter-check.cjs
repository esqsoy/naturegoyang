// 9번에서 그림이 그려졌는지와 그 그림에서 답을 읽을 수 있는지를 구별한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const page=await browser.newPage({viewport:{width,height:844},isMobile:width<980,hasTouch:width<980});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'study.html?lang=both#c-matter');
   await page.waitForSelector('.see-stage');
   const result=await page.evaluate(async()=>{
    const sv=UI.study,cs=readChunks(sv);
    const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
    const verify=(test,msg)=>{if(!test)throw Error(sv.reader.i+' '+msg)};
    const set=(input,value)=>{input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))};
    const nextFrame=()=>new Promise(r=>requestAnimationFrame(r));
    const graphValues={},bad=new Set(),images=[];
    let count=0,checks=0;
    for(let stage=0;stage<q('.see').stages.size;stage++){
     q('.see').stages.move(stage);verify(q('.see-note .parallel-question')&&q('.see-prompt .parallel-question'),'도입 병기');
    }
    const switcher=q('.see-tune input');
    for(const k of [1,0,1]){
     set(switcher,k);
     const groups=qa('.see-figure g').filter(n=>n.querySelector('circle')).map(n=>n.textContent).sort();
     verify(groups.join(',')===(k?'HH,HH,OHH,OHH,OO':'OHH,OHH,OHH,OHH'),'물 분자의 묶음 '+groups);
    }
    for(const [i,c] of cs.entries()){
     sv.reader.i=i;sv.reader.revealed=false;paintLesson();
     if(c.type==='check'){
      checks++;
      verify(q('.cb-q .parallel-en')&&!q('.cb-a'),'점검 먼저');
      sv.reader.revealed=true;paintLesson();verify(q('.cb-a .parallel-en'),'풀이 병기');
     }
     for(const n of qa('.rd-body .md p,figure.graph figcaption,.rd-body .md li:not(.mis),.md .mis-x,.md .mis-o')){
      if(!n.closest('.see,.recap > .eyebrow,[data-pair-index],.parallel-pair')&&/[가-힣]/.test(n.textContent))throw Error(i+' 병기 누락 '+n.textContent.slice(0,40));
     }
     for(const n of qa('.rd-body .parallel-pair,.rd-body .katex,.g-sl')){
      if(n.clientWidth)verify(n.scrollWidth<=n.clientWidth+2,'가로 넘침 '+n.textContent.slice(0,32));
     }
     for(const photo of qa('figure.g-photo img')){
      photo.loading='eager';await photo.decode();
      verify(photo.naturalWidth>0&&photo.alt&&photo.closest('figure').querySelector('.g-credit a'),'사진과 출처');
      images.push(photo.getAttribute('src'));
     }
     for(const g of qa('.rd-body figure.graph[data-g]')){
      count++;
      const input=g.querySelector('input'),name=input?.dataset.gv,orig=input?.value;
      const steps=input?Math.round((input.max-input.min)/input.step):0;
      if(input)graphValues[name]=steps+1;
      for(let j=0;j<=steps;j++){
       const x=input?+input.min+j*input.step:0;
       if(input)set(input,x);
       const svg=g.querySelector('svg');
       verify(svg&&!/NaN|Infinity|undefined/.test(svg.outerHTML),'그래프 '+x);
       const txt=svg.textContent.replaceAll('−','-');
       if(name==='w')verify(txt.includes('남은 양 '+(100-x)+' g')&&txt.includes('물 '+(97-x)+' g')&&txt.includes('소금 3 g'),'남은 양 '+x);
       if(name==='m')verify(txt.includes('얼음 약 '+Math.round(x/.917*10)/10+' cm³'),'얼음의 부피 '+x);
       if(name==='E'){
        const y=x<.42?-20+20*x/.42:x<3.76?0:x<7.94?(x-3.76)*100/4.18:x<30.54?100:100+(x-30.54)*20/.368;
        verify(txt.includes('· '+Math.round(y*10)/10+' °C'),'가열 '+x+' '+y);
       }
       if(name==='T'){
        const max=15.22+.477*x+.0181*x*x;
        verify(txt.includes('결정 '+Math.max(0,Math.round(80-max))+' g'),'결정 '+x);
       }
       if(name==='s')verify(txt.includes('남은 용액 '+Math.round((100+17.45*x/40)*10)/10+' °C'),'끓는점 '+x);
       if(name==='g'||name==='k'){
        if(name==='g')await nextFrame();
        const band=svg.querySelector('.g-fill').getBoundingClientRect();
        const symbols=[...svg.querySelectorAll('text')].filter(n=>{
         const r=n.getBoundingClientRect(),mid=r.left+r.width/2;
         return mid>=band.left&&mid<=band.right&&/^[A-Z][a-z]?$/.test(n.textContent);
        }).map(n=>n.textContent).join(' ');
        const expected=name==='g'?['H Li Na K Rb Cs Fr','Be Mg Ca Sr Ba Ra','Sc Y','Ti Zr Hf Rf','V Nb Ta Db','Cr Mo W Sg','Mn Tc Re Bh','Fe Ru Os Hs','Co Rh Ir Mt','Ni Pd Pt Ds','Cu Ag Au Rg','Zn Cd Hg Cn','B Al Ga In Tl Nh','C Si Ge Sn Pb Fl','N P As Sb Bi Mc','O S Se Te Po Lv','F Cl Br I At Ts','He Ne Ar Kr Xe Rn Og']:['H Li Na K','Be Mg Ca','B Al','C Si','N P','O S','F Cl','He Ne Ar'];
        verify(symbols===expected[x-1],'선택한 열 '+x+' '+symbols);
        const box=g.getBoundingClientRect();
        verify(band.left>=box.left-1&&band.right<=box.right+1,'선택 영역이 화면 밖 '+x);
       }
       if(!j||j===steps||j===Math.floor(steps/2)){
        const box=svg.getBoundingClientRect(),labels=[...svg.querySelectorAll('text')].filter(n=>n.getClientRects().length&&n.textContent).map(n=>[n.textContent,n.getBoundingClientRect()]);
        for(const [k,[s,a]] of labels.entries()){
         if(a.left<box.left-1||a.right>box.right+1||a.top<box.top-1||a.bottom>box.bottom+1)bad.add(i+' 범위 '+s);
         for(const [u,b] of labels.slice(k+1)){
          if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)bad.add(i+' 겹침 '+s+'/'+u);
         }
        }
       }
      }
      if(input)set(input,orig);
     }
    }
    return {pages:cs.length,checks,count,graphValues,photos:new Set(images).size,bad:[...bad]};
   });
   console.log(width,JSON.stringify(result));
   assert.deepEqual(result,{pages:57,checks:15,count:9,graphValues:{w:98,k:8,g:18,m:10,E:310,T:61,s:21},photos:4,bad:[]});
   assert.deepEqual(errors,[]);await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
