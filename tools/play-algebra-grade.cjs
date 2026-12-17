// node tools/play-algebra-grade.cjs <빈 기록 연습 앱 폴더> <수식 도구 파일>
// 확인 문제와 복습 양쪽의 수치 입력 폼을 통해 정답과 근소한 오답을 제출한다.
const {chromium}=require('playwright'),fs=require('fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{let b=await chromium.launch({channel:'chrome'});
 try{
 for(const width of [390,1150]){
 const p=await b.newPage({viewport:{width,height:850},isMobile:width<980,hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route(/^https?:/,r=>r.request().url().endsWith('/katex.min.js')?r.fulfill({path:path.resolve(process.argv[3])}):r.abort());
 await p.goto(pathToFileURL(path.resolve(process.argv[2],'play-app.html')).href);
 const result=await p.evaluate(async items=>{
  await READY;
  const unit='f-algebra',reports=[];
  if(items.length!==8)throw Error('1번 수치 문제 수를 확인해 줘.');
  for(const ns of ['q','rv'])for(const [i,q] of items.entries()){
   for(const [attempt,expected] of [[String(q.answer),1],[['0.000179','37001','0.126','9.01','2.51','2.001','6.01','7.01'][i],0]]){
    const it={...normItem(q,3),id:unit};
    const round={items:[it],i:0,res:[]};
    if(ns==='q')UI.study={id:unit,quiz:round};
    else UI.review=round;
    const div=document.createElement('div');div.innerHTML=answerArea(it,{},ns);
    document.body.appendChild(div);const form=div.querySelector('form');
    form.elements.num.value=attempt;form.requestSubmit();div.remove();
    if(round.res[0]?.score!==expected)reports.push([ns,i,attempt,round.res[0]?.score]);
   }
  }
  return reports
 }, JSON.parse(fs.readFileSync('content/f-algebra/quiz.json')).filter(x=>x.type==='num'));
 assert.deepEqual(result,[]);assert.deepEqual(errors,[]);
 console.log(width,'확인과 복습 32건 통과');await p.close();
 }
 }finally{await b.close()}})()
