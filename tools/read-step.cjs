// 한 쪽을 넘기는 검사에서도 실제로 표시된 '더 읽기'를 거친다.
module.exports=async function advance(page){
 const next=page.locator('.rd-next');
 for(let i=0;i<50;i++){
  const before=await next.evaluate(async b=>{
   await new Promise(requestAnimationFrame);
   return {more:b.innerText==='더 읽기',y:scrollY,step:b.dataset.move};
  });
  await next.click();
  if(!before.more)return;
  const ok=await next.evaluate((b,v)=>scrollY>v.y&&b.dataset.move===v.step,before);
  if(!ok)throw Error('이어 읽는 도중 위치 또는 버튼이 바뀜');
 }
 throw Error('한 쪽에서 50번을 넘김');
};
