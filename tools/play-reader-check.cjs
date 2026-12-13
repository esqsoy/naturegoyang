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
      if(k.classList.contains('k-wide'))out.wide++;
      if(k.clientHeight&&k.scrollHeight>k.clientHeight+1&&['scroll','auto'].includes(getComputedStyle(k).overflowY))out.err.push([i+1,'vertical']);
    }
    for(const k of body.querySelectorAll('.g-sl')){
      out.sliders++;
      if(k.getBoundingClientRect().right>k.parentElement.getBoundingClientRect().right+1||k.scrollWidth>k.clientWidth+1)out.err.push([i+1,'slider']);
    }
    if(c.key==='slices'||c.key==='cooling'){
      out[c.key]=i+1;
      if(objOfChunk(chunks)(chunks[i+1])!==3)out.err.push([i+1,c.key]);
    }
  }
  const expected={'f-space':'slices','f-expo':'cooling'}[id];
  if(expected&&!out[expected])out.err.push(['missing',expected]);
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
      for(const key of lessons){
        const info=await page.evaluate(inspect,{id:key.slice(8,-4),md:seed[key].md});
        console.log(width,JSON.stringify(info));
        if(info.err.length)process.exitCode=1;
      }
      await page.close();
    }
  }finally{await browser.close()}
})();
