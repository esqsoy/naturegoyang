const advance=require('./read-step.cjs');
// 다음이나 스페이스로 순서대로 읽은 내용과 원고를 비교한다. 마지막 그림에서 앞뒤로도 움직인다.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:55956/';
assert(['localhost','127.0.0.1'].includes(new URL(base).hostname)&&base.endsWith('/'));
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  for(const width of [320,390,768,1150]){
   const p=await b.newPage({viewport:{width,height:810},isMobile:width<980,hasTouch:width<980});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base+'study.html?lang=ko#f-algebra');
   const q=s=>p.locator(s),step=()=>q('.see-stage-name').innerText();
   assert.equal(await step(),'처음');
   await advance(p);assert.equal(await step(),'꺼내기');
   await q('.rd-more').click();await q('[data-lang=both]').click();
   assert.equal(await q('.see-lead .parallel-pair:visible').count(),3);
   await advance(p);await p.reload();
   assert.equal(await step(),'남은 수');
   await advance(p);assert.equal(await step(),'전체');
   await advance(p);assert.equal(await p.evaluate(()=>UI.study.reader.i),1);
   await q('.rd-prev').click();assert.equal(await step(),'전체');
   await q('.rd-prev').click();assert.equal(await step(),'남은 수');
   await q('.see').focus();await p.keyboard.press('ArrowRight');
   assert.equal(await step(),'전체');
   for(let i=0;i<16&&await p.evaluate(()=>UI.study.reader.i===0);i++)await p.keyboard.press('ArrowRight');
   assert.equal(await p.evaluate(()=>UI.study.reader.i),1);
   const summary=await p.evaluate(()=>{
    const q=s=>document.querySelector(s),clean=s=>s.replace(/\s+/g,'');
    let frames=0,stories=0,paragraphs=0;
    function verify(condition,message){if(!condition)throw Error(message)}
    const seen=new Set();
    const ids=new Set([...ngVisual.scenes.keys()].map(k=>k.split('/')[0]));
    for(const id of ids){
     showUnit(id,true);
     const sv=UI.study,R=sv.reader,chunks=readChunks(sv);
     for(const [j,c] of chunks.entries()){
      const intro=c.sec==='핵심 질문';
      const key=intro?id:id+'/'+c.body?.trim().match(/^#### (.+)/)?.[1];
      const scene=ngVisual.scenes.get(key);
      if(!scene)continue;
      verify(!seen.has(key),key+' 같은 그림이 두 쪽에 중복됨');seen.add(key);
      R.i=j;paintLesson();stories++;
      const panel=q('.see');
      const mode=m=>q('.parallel-mode [data-lang='+m+']')?.click();
      mode('ko');
      const lead=panel.querySelector('.see-lead');
      const raw=document.createElement('div');
      raw.innerHTML=md(c.body);
      // 두 언어의 설명을 링크 밖으로 옮기면 ‘새 창’ 표지의 위치만 바뀐다.
      const text=el=>{
       if(!el.querySelector('.g-lk-go'))return clean(el.textContent);
       const copy=el.cloneNode(true);
       for(const go of copy.querySelectorAll('.g-lk-go')){
        verify(go.closest('a[target="_blank"]')&&clean(go.textContent)==='새창↗',key+' 새 창');
        go.remove();
       }
       return clean(copy.textContent);
      };
      const children=el=>[...el.children].filter(n=>!n.matches('h3,h4,.fnotes'));
      const expected=intro?text(raw):children(raw).map(text).join('');
      let found='',en=[];
      for(let i=0;i<scene.steps.length;i++){
       frames++;
       const at=key+'/'+i;
       verify(!q('.see-cover,.see-sketch')&&q('.see-figure svg')?.getBoundingClientRect().height>0&&q('.see-note')?.offsetHeight,at+' 그림과 해설');
       verify(!q('.see-actions,.see-step')&&q('.see-stage-name').innerText===scene.steps[i]&&q('.see-count').innerText.trim()==='· '+(i+1)+' / '+scene.steps.length,at+' 단계');
       verify(['다음','더 읽기'].includes(q('.rd-next').textContent)&&!q('.see-go'),at+' 두 갈래');
       if(intro){
        for(const n of lead.querySelector('.md').children){
         if(!n.offsetHeight)continue;
         found+=text(n);
        }
       }else{
        const part=q('.see-passage:not([hidden])');
        verify(part&&+part.dataset.stage===i,at+' 본문');
        const refs=[...part.querySelectorAll('.fn-ref')];
        const names=footer=>refs.filter(n=>!!n.closest('.fnotes')===footer).map(text).join(',');
        verify(names(true)===names(false),at+' 각주 연결');
        for(const n of children(part)){
         verify(n.offsetHeight||!n.textContent.trim(),at+' 가려진 단락 '+n.localName);
         found+=text(n);paragraphs++;
        }
        for(const n of document.querySelectorAll('.see-passage[hidden]'))verify(!n.offsetHeight,at+' 뒤 문장 노출');
       }
       mode('both');
       if(intro)for(const row of lead.querySelectorAll('.parallel-pair')){
        if(row.offsetHeight)en.push(text(row.querySelector('.parallel-en')));
       }
       verify(!q('.katex-error,code.tex,.g-err')&&document.documentElement.scrollWidth<=innerWidth+1,at+' 너비');
       mode('ko');
       if(innerWidth===390||innerWidth===1150){
        // 긴 쪽은 남은 글부터 읽는다. 한 번에 두 단계를 지나쳐도 다음 반복에서 걸린다.
        for(let k=0;R.i===j&&panel.stages.current===i;k++){
         verify(k<40,at+' 스페이스 멈춤');
         const y=scrollY;
         document.body.dispatchEvent(new KeyboardEvent('keydown',{key:' ',code:'Space',bubbles:true,cancelable:true}));
         verify(R.i!==j||panel.stages.current!==i||scrollY>y,at+' 스페이스 진행');
        }
       }else{
        for(let k=0;R.i===j&&panel.stages.current===i;k++){
         verify(k<40,at+' 다음 멈춤');
         const y=scrollY;q('.rd-next').click();
         verify(R.i!==j||panel.stages.current!==i||scrollY>y,at+' 다음 진행');
        }
       }
      }
      verify(found===expected,key+' 원문 '+found.slice(0,42)+' / '+expected.slice(0,42));
      if(intro){
       const want=parallelText[id].map(([line])=>{
        const e=document.createElement('div');e.innerHTML=inl(line);
        for(const x of e.querySelectorAll('.xref.xnum'))x.textContent='Unit '+NODE[x.dataset.id].no;
        return text(e);
       });
       verify(en.join('')===want.join(''),key+' 영어 순서');
      }
      verify(R.i===j+1,key+' 본문을 다시 넘겨야 함');
      q('.rd-prev').click();
      verify(q('.see').stages.current===scene.steps.length-1,key+' 이전 장 복귀');
     }
    }
    return {stories,frames,paragraphs};
   });
   console.log(width,summary);
   assert.equal(summary.stories,144);assert.equal(summary.frames,419);assert.deepEqual(errors,[]);
   await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
