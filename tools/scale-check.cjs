// 그래프에 실제로 그려진 x 한 단위와 y 한 단위의 길이를 비교한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(url).hostname)&&url.endsWith('/'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto(url+'study.html');
  const results=await page.evaluate(()=>{
   const errors=[];let charts=0,states=0;
   for(const [id,md] of Object.entries(studyPages)){
    for(const [j,match] of [...md.matchAll(/^```graph\n([\s\S]*?)^```/gm)].entries()){
     const G=gParse(match[1]);
     if(!G.equal)continue;
     charts++;
     const values=Object.fromEntries(G.sliders.map(s=>[s.name,s.v]));
     const span=(r,E)=>{
      const [a,b]=E?E.map(f=>f({...values})):r;
      return b-a;
     };
     const compare=()=>{
      const div=document.createElement('div');
      div.innerHTML=gSVG(G,values);
      const box=div.querySelector('clipPath rect');
      const dx=+box.getAttribute('width')/span(G.x,G.xE);
      const dy=+box.getAttribute('height')/span(G.y,G.yE);
      if(!(dx>0&&dy>0&&Math.abs(dx/dy-1)<1e-6))errors.push([id,j+1,dx,dy]);
      states++;
     };
     const start=errors.length;
     compare();
     for(const s of G.sliders){
      for(const v of [s.lo,s.hi]){
       if(errors.length>start)break;
       values[s.name]=v;compare();
      }
      values[s.name]=s.v;
     }
    }
   }
   return {charts,states,errors};
  });
  console.log(JSON.stringify(results));assert(results.charts>=107);assert.deepEqual(results.errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
