// 같은 축을 유지하면서 점, 구간, 기울기를 하나씩 비교한다.
(()=>{
  const {story,rect,line,txt,circle,path,many}=ngVisual;
  const ink='#19354a',blue='#255c99',rust='#af441c',green='#07675a',axis='#738696',guide='#8398a7';
  const dash='stroke-dasharray="4 4"';
  const trace=(n,f)=>path(many(n+1,k=>(k?'L':'M')+f(k/n).map(v=>v.toFixed(2)).join(' ')),'none',blue,2.6);
  const point=(x,y,c,open=false)=>circle(x,y,5.6,open?'white':c,c,2.2);
  story('f-limit/공이 지나간 두 지점','거리 그래프에서 읽은 빠르기',[
    ['한 점','3초까지 공이 간 거리는?','How far has the ball traveled by 3 seconds?','가로축에서 3초, 세로축에서 18 m를 읽는다.'],
    ['두 점','0.5초 동안 얼마나 더 갔을까?','How far does the ball travel in the next 0.5 seconds?','두 높이의 차이는 6.5 m다.'],
    ['할선','두 점을 이은 직선의 기울기는?','What is the slope of the line through the points?','거리의 차이를 시간의 차이로 나눈다.']
  ],i=>{
    const x=t=>49+224*(t-2.7),y=s=>198-12.5*(s-14);
    const a=x(3),b=x(3.5),u=y(18),v=y(24.5);
    let svg=line(49,21,49,198,axis,1.4)+line(49,198,306,198,axis,1.4)+txt(26,22,'m',15,ink)+txt(27,203,'14',14,axis)+txt(53,219,'2.7',14,axis)+txt(320,203,'s',16,ink)+
      trace(96,k=>{const t=2.7+k*1.05;return [x(t),y(2*t*t)]})+
      line(49,u,a,u,guide,1.4,dash)+line(a,u,a,198,guide,1.4,dash)+txt(28,u+5,'18',16,ink)+txt(a,219,'3',16,ink);
    if(i)svg+=line(49,v,b,v,guide,1.4,dash)+line(b,v,b,198,guide,1.4,dash)+txt(24,v+5,'24.5',16,ink)+txt(b,219,'3.5',16,ink)+
      line(a,u,b,u,green,2.6)+line(b,v,b,u,green,2.6)+txt(b+35,(u+v)/2+5,'6.5 m',16,green)+txt((a+b)/2,u+22,'0.5 s',16,green);
    if(i===2)svg+=line(x(2.77),y(18-.23*13),x(3.72),y(18+.72*13),rust,2.7)+txt(170,253,'6.5 ÷ 0.5 = 13 m/s',20,rust,700);
    svg+=point(a,u,rust)+(i?point(b,v,rust):'');
    return {svg,alt:['공이 간 거리의 그래프에서 3초에 18미터.','3.5초의 높이는 24.5미터다. 두 시각의 간격은 0.5초, 두 높이의 차이는 6.5미터다.','두 점을 이은 직선의 기울기는 초당 13미터다.'][i]};
  },269);
  story('f-limit/한 점에만 손을 대면','점 하나를 옮겨도',[
    ['직선','2에서의 높이는?','What is the height at 2?','직선 위의 점은 (2, 3)이다.'],
    ['빈자리','점을 하나 지우면?','What if we erase that point?','빈 동그라미는 그 점을 뺐다는 뜻이다.'],
    ['새 높이','높이 8에 점을 찍으면?','What if we place the point at height 8?','2가 아닌 곳에서는 같은 직선을 따라간다.']
  ],i=>{
    const x=t=>48+60*t,y=v=>211-22*v;
    const svg=line(48,18,48,211,axis,1.5)+line(48,211,305,211,axis,1.5)+txt(27,15,'y',14)+txt(317,216,'x')+
      many(4,j=>txt(x(j+1),232,j+1,15,ink))+txt(26,y(3)+5,'3',17,blue)+txt(26,y(8)+6,'8',17,rust)+
      line(48,y(3),x(2),y(3),guide,1.5,dash)+line(x(2),y(i===2?8:3),x(2),211,guide,1.5,dash)+
      line(x(0),y(1),x(4),y(5),blue,3)+txt(261,89,'y = x + 1',17,blue)+point(x(2),y(3),blue,i!==0)+
      (i===2?line(48,y(8),x(2)-8,y(8),rust,1.4,dash)+point(x(2),y(8),rust):'')+
      txt(252,42,['f(2) = 3','x ≠ 2','f(2) = 8'][i],18,ink,700);
    return {svg,alt:['직선은 2에서 3을 지난다.','2에서 3인 점만 지웠다.','2에서만 높이가 8이고 둘레의 직선은 높이 3을 향한다.'][i]};
  },247);
  const axes=(X,Y,label)=>line(26,Y,316,Y,axis,1.4)+line(X,48,X,203,axis,1.4)+txt(324,Y+5,'x',15)+txt(X-11,Y+19,'0',14,ink)+txt(170,26,label,19,ink,700);
  story('f-limit/한 수에 가까워지지 않는 세 가지 모습','세 가지 발산',[
    ['뜀','왼쪽과 오른쪽에서 같은 값이 나올까?','Do the two sides agree?','0의 왼쪽에서는 −1, 오른쪽에서는 1이다.'],
    ['무한히 커짐','얼마나 높아질 수 있을까?','How high can the graph go?','0에 가까워지면 그림 위쪽으로 계속 올라간다.'],
    ['진동','한 높이에 머물 수 있을까?','Can the graph settle at one height?','가운데 생략한 부분에서도 진동이 계속된다.']
  ],i=>{
    let svg=axes(170,i===1?193:124,['y = |x| / x','y = 1 / x²','y = sin(1/x)'][i]);
    if(i===0)svg+=line(30,179,170,179,blue,3)+line(170,69,310,69,rust,3)+point(170,179,blue,true)+point(170,69,rust,true)+txt(148,74,'1',16,rust)+txt(192,184,'−1',16,blue);
    if(i===1)for(const sign of [-1,1]){
      svg+=trace(130,k=>{const t=2-1.5*k;return [170+sign*70*t,193-34/(t*t)]});
      const x=170+sign*35;
      svg+=path('M'+(x-5)+' 62l5 -12l5 12Z',blue);
    }
    if(i===2){
      for(const sign of [-1,1])svg+=trace(680,k=>{const t=sign*(2+k*(11*Math.PI-2));return [170+280/t,124-60*Math.sin(t)]});
      svg+=txt(34,54,'1',15,blue)+txt(36,201,'−1',15,blue);
    }
    return {svg,alt:['0 왼쪽은 마이너스 1, 오른쪽은 1인 두 수평선이다.','양쪽 곡선이 0 가까이에서 위로 끝없이 올라간다.','0 양쪽에서 마이너스 1과 1 사이를 갈수록 자주 오간다.'][i]};
  },226);
  story('f-limit/진동이 계속돼도 극한이 있는 경우','두 경계 사이의 진동',[
    ['두 경계','세로로 얼마나 흔들릴 수 있을까?','How far can the curve move vertically?','파란 곡선은 두 초록색 포물선 사이에 있다.'],
    ['한 높이','0에 가까워지면 폭은 어떻게 될까?','What happens to the gap near zero?','가로 거리가 절반이 되면 같은 쪽 경계의 높이는 4분의 1로 줄어든다.']
  ],i=>{
    const X=t=>170+134*t,Y=v=>129-80*v;
    let svg=axes(170,129,'y = x² sin(1/x)');
    for(const sign of [1,-1]){
      svg+=path('M36 '+Y(sign)+'Q170 '+Y(-sign)+' 304 '+Y(sign),'none',green,2.2);
      svg+=trace(520,k=>{const t=sign/(1+95*k*k);return [X(t),Y(t*t*Math.sin(1/t))]});
    }
    if(i)for(const t of [.8,.4]){
      svg+=line(X(t),Y(t*t),X(t),Y(-t*t),rust,3)+point(X(t),Y(t*t),rust)+point(X(t),Y(-t*t),rust);
    }
    svg+=point(X(0),Y(0),blue,true)+txt(56,49,'x²',16,green)+txt(62,211,'−x²',16,green);
    return {svg,alt:i?'가로 거리가 절반이 되면 위아래 두 경계 사이의 폭이 사분의 일로 준다.':'진동하는 곡선의 위와 아래를 두 포물선이 감싼다.'};
  },233);
})();
