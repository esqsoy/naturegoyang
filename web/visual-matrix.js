// 같은 한 칸을 열벡터, 부호 있는 넓이, 고유벡터로 세 번 읽는다.
(()=>{
 const {story,circle,line,arrow,path,txt,many}=ngVisual;
 const blue='#245d95',rust='#a14220',teal='#076451',ink='#283a4a',dash='stroke-dasharray="5 4"';
 const point=([x,y])=>x+' '+y;
 const num=x=>String(+x.toFixed(2)).replace('-','−');
 function cell(id){
  const flip=id==='f-inner',s=41;
  function frame(i,k=flip?5:10){
   const t=flip?1:i===0?0:i===2?1:k/20;
   const h=flip?(i===0?2:i===2?-1:k/10):1+t;
   const x0=flip?100:92,y0=flip?166:181;
   const apply=(x,y)=>[x0+s*((1+t)*x+t*y),y0-s*(t*x+h*y)];
   const o=apply(0,0),a=apply(1,0),b=apply(0,1),c=apply(1,1);
   const det=(1+t)*h-t*t;
   let svg='<svg y="30" width="340" height="187" viewBox="0 30 340 187" overflow="hidden">';
   svg+=many(15,j=>{
    const v=j-7,col=v?'#cdd8db':'#739196',w=v?1:1.6;
    return line(...apply(v,-9),...apply(v,9),col,w)+line(...apply(-9,v),...apply(9,v),col,w);
   });
   svg+=path('M'+[o,a,c,b].map(point).join('L')+'Z',det<0?'#fac59a':'#acddce',ink,1.7,'fill-opacity=".75"');
   if(!flip&&i===2)svg+=line(...a,...b,teal,2.8,dash)+line(...o,...c,ink,2.8,dash);
   svg+=arrow(...o,...a,blue,4)+arrow(...o,...b,rust,3)+circle(...o,3,ink)+'</svg>';
   svg+=txt(170,22,flip?'부호 있는 넓이   '+num(det):'가로 한 칸 → ('+num(1+t)+', '+num(t)+')',16,blue);
   svg+=txt(170,241,flip?'넓이   '+num(Math.abs(det)):'세로 한 칸 → ('+num(t)+', '+num(h)+')',16,flip?ink:rust);
   const value=flip?'k = '+num(h):5*k+'%';
   return {svg,alt:flip?'두 변 (2, 1)과 (1, '+num(h)+')으로 만든 칸의 부호 있는 넓이는 '+num(det)+'이다.':'두 화살표 끝이 ('+num(1+t)+', '+num(t)+')와 ('+num(t)+', '+num(h)+')에 있다.',
    control:i===1?{label:flip?'둘째 열의 아래 수':'처음 격자에서 마지막 격자까지',min:flip?-10:0,max:20,value:k,text:value}:null};
  }
  if(flip)story(id+'/넓이가 사라졌다가 되살아나는 순간','한 칸이 뒤집히면',[
   ['처음','파란 밑변에서 주황색 변까지 짧은 쪽으로 돌면 어느 방향일까?','Which way is the shorter turn from the blue base to the orange side?','반시계 방향이다. 두 열이 (2, 1)과 (1, 2)인 변환을 거친 한 칸이다. 부호 있는 넓이는 양수다.'],
   ['한 줄로','둘째 열의 아래 수를 바꿔 보자. 모든 칸이 한 줄에 겹칠 때는?','Vary the lower entry of the second column. When does the grid collapse onto a line?','둘째 화살표가 첫째의 절반이면 원래 다른 줄에 있던 점들도 한 직선에 놓인다. 넓이를 계산하면 2k − 1이 0이 되는 자리다.'],
   ['반대편','부호가 바뀌면 실제 넓이도 음수가 될까?','When the sign flips, can the actual area be negative?','시계 방향으로 돌아야 주황색 변에 닿는다. 방향을 담은 수는 −3이다. 넓이는 처음과 똑같이 3이다.']
  ],frame,257);
  else story(id+'/두 방향을 따로 늘리는 기저','모눈 한 칸의 행선지',[
   ['두 화살표','가로와 세로로 한 칸씩 가는 화살표는 어떤 점에서 출발할까?','Where do the two unit arrows start?','원점에서 출발한다. 두 화살표를 한 번씩 따라가면 색칠한 칸의 맞은편 꼭짓점 (1, 1)에 닿는다.'],
   ['격자 옮기기','한 칸이 기울 때 이웃한 칸은 어떻게 달라질까?','How do neighboring squares change as one square tilts?','눈금을 끝까지 옮기면 두 화살표의 끝은 (2, 1)과 (1, 2)에 닿는다. 중간은 두 끝점까지 조금씩 옮긴 모습이다. 모든 칸에 같은 규칙이 적용된다.'],
   ['두 대각선','색칠한 칸의 두 대각선은 처음과 방향이 달라졌을까?','Do the diagonals of the shaded cell still point along their original directions?','두 대각선의 방향은 그대로다. 원점에서 출발한 대각선은 (3, 3)에 닿는다. 다른 대각선은 자리만 옮겨졌다.']
  ],frame,257);
 }
 cell('f-linmap');cell('f-inner');

 story('f-eigen/기울어진 두 축을 따라 읽으면','원이 타원이 될 때',[
  ['반지름 1','두 대각선 방향에서 원점까지의 거리는 얼마일까?','How far is the circle from the origin along either diagonal?','길이가 1인 화살표들의 끝이 이루는 원이다. 파란 방향과 주황색 방향은 서로 수직이다.'],
  ['한 방향만','파란 방향으로만 늘리면 원은 어떻게 달라질까?','What happens if we stretch only along the blue direction?','파란 방향의 성분에만 수를 곱한다. 가운데 옅은 점선은 원래 원이다. 세 배까지 늘리면 처음 행렬을 적용한 결과가 된다.'],
  ['옮긴 원','어느 방향에서 원이 가장 멀리 늘어났을까?','In which direction did the circle stretch the most?','파란 방향의 반지름은 3, 주황색 방향의 반지름은 1이다. 두 방향을 새 좌표축으로 쓰면 각각 3과 1을 곱하는 것으로 충분하다.']
 ],(i,k=20)=>{
  const r=i===0?1:i===1?k/10:3,s=42/Math.SQRT2;
  const p=(x,y)=>[170+s*(x+y),121+s*(y-x)];
  const svg=line(40,121,300,121,'#a8b6bd',1.2)+line(170,9,170,232,'#a8b6bd',1.2)
   +circle(170,121,42,'none',ink,1.7,dash)
   +'<ellipse cx="170" cy="121" rx="'+42*r+'" ry="42" transform="rotate(-45 170 121)" fill="#80d3ba" fill-opacity=".35" stroke="'+teal+'" stroke-width="2.3"/>'
   +line(...p(-r,0),...p(r,0),blue,3.2)+line(...p(0,-1),...p(0,1),rust,3.2)
   +many(12,j=>circle(...p(r*Math.cos(Math.PI*j/6),Math.sin(Math.PI*j/6)),3,teal))
   +circle(170,121,4,ink)+txt(76,32,'↗  '+num(r)+'배',17,blue)+txt(263,207,'↘  1배',17,rust);
  return {svg,alt:'오른쪽 위 방향의 반지름은 '+num(r)+', 오른쪽 아래 방향의 반지름은 1이다.',
   control:i===1?{label:'오르막 방향으로 늘린 비율',min:10,max:30,value:k,text:num(r)+'배'}:null};
 },246);
})();
