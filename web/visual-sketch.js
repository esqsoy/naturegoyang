// 그리는 동안에만 메모리에 둔다. 입력 좌표·그림은 기록이나 질문에 보내지 않는다.
(()=>{
  window.ngVisual.sketch=function(){
    const panel=document.createElement('div');
    panel.className='see-sketch';
    panel.innerHTML='<p>그림을 먼저 떠올려 보자. 손으로 그려 봐도 좋다.</p><canvas width="1020" height="618" aria-label="그림을 떠올려 손가락이나 마우스로 그리는 빈 종이"></canvas><div class="see-pen"><button type="button">한 획 취소</button><button type="button">지우기</button><button type="button" class="see-compare">그림과 비교</button></div>';
    const canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d');
    const [undo,clear,compare]=panel.querySelectorAll('button');
    const strokes=[];
    let pointer=null;
    ctx.scale(3,3);ctx.strokeStyle='#175d54';ctx.lineWidth=2.4;ctx.lineJoin='round';ctx.lineCap='round';
    function render(){
      ctx.clearRect(0,0,340,206);
      for(const points of strokes){
        ctx.beginPath();
        ctx.moveTo(...points[0]);
        for(const point of points)ctx.lineTo(...point);
        if(points.length===1)ctx.lineTo(points[0][0]+.01,points[0][1]);
        ctx.stroke();
      }
      undo.disabled=clear.disabled=!strokes.length;
      compare.textContent=strokes.length?'그림과 비교':'그림 보기';
    }
    function draw(ev){
      if(ev.pointerId!==pointer)return;
      const bounds=canvas.getBoundingClientRect();
      strokes.at(-1).push([(ev.clientX-bounds.x)*340/bounds.width,(ev.clientY-bounds.y)*206/bounds.height]);render();
    }
    canvas.onpointerdown=ev=>{
      if(ev.button!==0||pointer!==null)return;
      canvas.setPointerCapture(ev.pointerId);
      pointer=ev.pointerId;strokes.push([]);draw(ev);
    };
    canvas.onpointermove=draw;
    canvas.onlostpointercapture=ev=>{if(ev.pointerId===pointer)pointer=null};
    undo.onclick=()=>{pointer=null;strokes.pop();render()};
    clear.onclick=()=>{pointer=null;strokes.length=0;render()};
    render();
    return {panel,compare,hasInk:()=>!!strokes.length};
  };
})();
