// 연습 앱의 빈 기록으로 읽기 장을 하나씩 연다. 교재 문제 장은 개수만 센다.
// node tools/play-reader-check.cjs <연습 앱 폴더> <로컬 katex.min.js>
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

function inspect({id,md}){
  UI.view='study';
  const sv=UI.study={id,mode:'learn',step:'lesson',lesson:{md:placeExamples(md),state:'done'},chat:[],fixes:[]};
  const reader=ensureReader(sv);
  reader.free=true;
  const chunks=readChunks(sv),main=document.getElementById('main');
  main.className='view-study';
  main.innerHTML=studyView();
  const out={id,n:chunks.length,book:0,math:0,wide:0,sliders:0,err:[]};
  for(const [i,c] of chunks.entries()){
    if(c.type==='book'){out.book++;continue;}
    reader.i=i;
    paintLesson();
    const body=document.querySelector('.rd-body');
    if(!body)throw Error(id+' '+(i+1));
    if(document.documentElement.scrollWidth>innerWidth)out.err.push([i+1,'page']);
    for(const k of body.querySelectorAll('.katex-error,code.tex,.g-err'))out.err.push([i+1,'render',k.innerText.slice(0,45)]);
    for(const k of body.querySelectorAll('.katex')){
      out.math++;
      // 줄 수식은 k-wide 표시가 없어도 자체 스크롤 영역에 가려질 수 있다.
      if(k.classList.contains('k-wide')||(k.clientWidth>0&&k.scrollWidth>k.clientWidth+2))out.wide++;
      if(k.clientHeight&&k.scrollHeight>k.clientHeight+1&&['scroll','auto'].includes(getComputedStyle(k).overflowY))out.err.push([i+1,'vertical']);
    }
    for(const k of body.querySelectorAll('.g-sl')){
      out.sliders++;
      if(k.getBoundingClientRect().right>k.parentElement.getBoundingClientRect().right+1||k.scrollWidth>k.clientWidth+1)out.err.push([i+1,'slider']);
    }
    const goal={slices:3,cooling:3,angle:2,hyperbola:3}[c.key];
    if(goal){
      out[c.key]=i+1;
      if(objOfChunk(chunks)(chunks[i+1])!==goal)out.err.push([i+1,c.key]);
    }
  }
  const expected={'f-space':['slices'],'f-expo':['cooling'],'f-hyper':['angle','hyperbola']}[id]||[];
  for(const key of expected)if(!out[key])out.err.push(['missing',key]);
  return out;
}

(async()=>{
  const file=resolve(process.argv[2],'play-app.html'),math=resolve(process.argv[3]);
  const seed=JSON.parse(readFileSync(file,'utf8').match(/const SEED = (.*), INIT =/)[1]);
  const lessons=Object.keys(seed).filter(key=>key.startsWith('lessons/')&&key.endsWith('--v3'));
  if(!lessons.length)throw Error('연습 앱에 설명이 없어.');
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const width of [320,390,1150]){
      const page=await browser.newPage({viewport:{width,height:850},isMobile:width<600,hasTouch:true});
      page.on('pageerror',e=>{console.error(e.message);process.exitCode=1});
      await page.route(/^https?:/,r=>r.request().url().endsWith('/katex.min.js')?r.fulfill({path:math}):r.abort());
      await page.goto(pathToFileURL(file).href);
      await page.evaluate(async()=>{await READY;if(!window.katex)throw Error('수식 도구를 열지 못했어.')});
      if(seed['cards/f-hyper']){
        // Check endpoints with deliberately wrong answers as well as the correct key.
        await page.evaluate(cards=>{
          if(!sameKey("L'Hopital's rule","L’Hôpital’s rule"))throw Error('로피탈 법칙 키보드 입력');
          for(const id of ['c03','c04','c05','c06']){
            const c=cards.find(item=>item.id===id);
            if(!c||!cardKeyOk(c.t,c))throw Error(id+' 올바른 범위');
            if(c.t.match(/<=?/g)?.length!==2)throw Error(id+' 두 경계의 부등호가 필요해');
            for(const mask of [1,2,3]){
              let i=0;
              const wrong=c.t.replace(/<=?/g,op=>(mask&(1<<i++))?(op==='<'?'<=':'<'):op);
              if(cardKeyOk(wrong,c))throw Error(id+' 경계 오답을 받아들였어');
            }
          }
        },seed['cards/f-hyper'].items);
      }
      for(const key of lessons){
        const info=await page.evaluate(inspect,{id:key.slice(8,-4),md:seed[key].md});
        console.log(width,JSON.stringify(info));
        if(info.err.length)process.exitCode=1;
      }
      await page.close();
    }
  }finally{await browser.close()}
})();
