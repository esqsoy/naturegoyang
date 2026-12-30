// 실제 스페이스 키로 수직선에서 첫 점검 풀이까지 이어 읽는다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:54835/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const p=await browser.newPage({viewport:{width,height:width===320?680:844},hasTouch:width<980,isMobile:width<980});
   p.setDefaultTimeout(5000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const open=async anchor=>{
    await p.goto(base+'study.html?lang=both#'+anchor);
    await p.waitForSelector('.see-stage');
    await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(120);
   };
   const read=()=>p.evaluate(()=>{
    const q=s=>document.querySelector(s),b=q('.rd-body'),button=q('.rd-next');
    const top=Math.max(0,q('.topbar')?.getBoundingClientRect().bottom||0);
    const bottom=Math.min(innerHeight,q('.rd-navbar').getBoundingClientRect().top);
    return {first:scrollY+top,last:scrollY+bottom,at:[UI.study.reader.i,button.dataset.move,q('.see-meta strong')?.innerText||''].join('/'),
     rest:Math.round(b.getBoundingClientRect().bottom-bottom),
     y:scrollY,content:b.innerText,menu:!!q('.see-actions')?.offsetHeight};
   });
   await open('number-line');
   const seen=new Set(),pages=new Set();let text='',n=0,scrolls=0;
   for(;n<90;n++){
    const a=await read();
    if(!a.at.startsWith('6/')){
     if(a.at.includes('/figure/')||a.at.includes('/passage/')){
      assert(!a.menu&&!a.content.includes('[object '),a.at);seen.add(a.at.split('/')[2].split(' ·')[0]);
     }
     pages.add(+a.at.split('/')[0]);text+=a.content;
    }else break;
    await p.keyboard.press('Space');await p.waitForTimeout(30);
    const b=await read();
    if(a.rest>0&&a.y!==b.y)assert.equal(b.at,a.at,'하단에 가린 글을 남겨 둔 채 진행');
    if(b.at===a.at){
     assert(b.y>a.y,a.at+' 멈춤');
     // 끝까지 내려갔어도 두 화면 사이에 한 번도 보이지 않은 줄이 있을 수 있다.
     assert(b.first<=a.last+1,a.at+' 화면 사이에서 건너뛴 높이(px) '+(b.first-a.last));
     scrolls++;
    }else assert(a.rest<=0,a.at+' 아래 글 건너뜀 '+a.rest);
   }
   assert(n<90&&scrolls>0);
   assert.deepEqual([...seen],['기준','절반','열 등분','자연수','정수','유리수','한 변이 1','돌리기','수직선 위의 점']);
   assert.deepEqual([...pages],[2,3,4,5]);
   assert(text.includes('0.5센티미터')&&text.includes('1센티미터의 절반')&&!text.includes('반 센티미터'));
   await open('natural-numbers');
   assert((await read()).at.includes('자연수'));
   assert.equal(await p.locator('.see-figure svg g[transform]').count(),2);
   await p.locator('.rd-ask').click();
   const note=p.locator('#chat-input');await note.fill('연필');await note.press('Space');
   assert.equal(await note.inputValue(),'연필 ');
   if(width<=980)await p.locator('#reading-notes header button').click();
   assert((await read()).at.includes('자연수'));
   await p.locator('.rd-next').click();assert((await read()).at.includes('정수'));
   await p.locator('.rd-prev').click();assert((await read()).at.includes('자연수'));
   await p.locator('.rd-next').click();await p.locator('.rd-next').click();
   await p.locator('.rd-next').click();
   assert((await read()).at.includes('한 변이 1'));
   await p.locator('.rd-next').click();assert((await read()).at.includes('돌리기'));
   await p.locator('.rd-next').click();assert((await read()).at.includes('수직선 위의 점'));
   await p.locator('.rd-next').click();
   const answer=p.locator('#chk-typed');await answer.fill('생각');await answer.press('Space');
   assert.equal(await answer.inputValue(),'생각 ');assert.equal(await p.locator('.cb-a').count(),0);
   assert.deepEqual(errors,[]);console.log(width,{presses:n,scrolls});await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
