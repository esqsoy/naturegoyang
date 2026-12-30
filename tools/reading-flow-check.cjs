// node tools/reading-flow-check.cjs <독립 웹앱 주소>
// 1~17번 첫 통독. 정답을 열 때 이미 본 발문은 빼고 해설만 센다.
// 접힌 자료는 열지 않는다. 실습에서는 현재 상태의 영문과 뒤따르는 한국어가 한 쌍이다.
const {chromium}=require('playwright');
const base=process.argv[2]||'http://127.0.0.1:55956/';
function read(){
  const a={states:0,pages:0,steps:0,pairs:0,miss:0,too:0,examples:[]};
  const seen=new Set(),pages=new Set();
  for(let j=0;j<5000;j++){
    const id=UI.study.id,i=UI.study.reader.i,body=document.querySelector('.rd-body');
    const stage=()=>body.querySelector('.see')?.stages.current;
    const btn=document.querySelector('.rd-next'),kind=btn.dataset.move,frame=stage();
    const key=[id,i,kind,frame].join('/');
    if(seen.has(key))throw Error('같은 위치에서 반복 '+key);
    seen.add(key);
    pages.add(id+'/'+i);
    a.states++;
    const pairs=[];
    for(const el of body.querySelectorAll('.parallel-pair,.see-note,.see-prompt')){
      if(el.closest('details:not([open])')||!el.getBoundingClientRect().height)continue;
      if(kind==='checked'&&el.closest('.cb-q'))continue;
      if(['arrived','recalled'].includes(kind)&&!el.closest('.journey-answer'))continue;
      const ko=el.matches('[data-scene] .parallel-pair')&&el.nextElementSibling;
      if(!ko&&!el.querySelector('.parallel-ko,.parallel-question'))continue;
      pairs.push({el,ko,fits:false,shown:false});
    }
    let steps=0;
    const last=id==='f-deriv'&&kind==='arrived';
    for(;;){
      const edge=Math.min(innerHeight,document.querySelector('.rd-navbar').getBoundingClientRect().top);
      const top=Math.max(0,document.querySelector('.topbar')?.getBoundingClientRect().bottom||0);
      for(const pair of pairs){
        const r=pair.el.getBoundingClientRect();
        const bottom=pair.ko?Math.max(r.bottom,pair.ko.getBoundingClientRect().bottom):r.bottom;
        if(bottom-r.top<=edge-top)pair.fits=true;
        if(r.top>=top-1&&bottom<=edge+1)pair.shown=true;
      }
      if(last&&!readingStep.view().more)break;
      const y=scrollY;
      btn.click();
      if(!body.isConnected||btn.dataset.move!==kind||stage()!==frame)break;
      if(scrollY<=y||++steps>90)throw Error('넘기기 멈춤 '+key);
    }
    a.pairs+=pairs.length;
    a.steps+=steps;
    for(const pair of pairs){
      if(pair.shown)continue;
      if(pair.fits)a.miss++;
      else a.too++;
      if(a.examples.length<4)a.examples.push([key,pair.el.textContent.slice(0,58)]);
    }
    if(last){a.pages=pages.size;return a}
  }
  throw Error('17번 끝에 도달하지 못함');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const width of [375,320,768,1150]){
      const page=await browser.newPage({viewport:{width,height:width<500?720:844},isMobile:width<980,hasTouch:width<980});
      await page.goto(new URL('study.html?lang=both#f-algebra',base).href);
      await page.locator('.see').waitFor();
      await page.evaluate(()=>document.fonts.ready);
      const a=await page.evaluate(read);
      console.log(width,JSON.stringify(a));
      if(a.pages<1221||a.states<1649||a.pairs<6500||a.miss||a.too)process.exitCode=1;
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
